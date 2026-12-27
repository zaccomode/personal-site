import { beforeEach, expect, it } from "vitest";
import { resetAccessKeyCache, verifyAccessJwt } from "#lib/server/access.ts";

const algorithm = {
  name: "RSASSA-PKCS1-v1_5",
  modulusLength: 2048,
  publicExponent: new Uint8Array([1, 0, 1]),
  hash: "SHA-256",
};
const makeKeys = () => crypto.subtle.generateKey(algorithm, true, ["sign", "verify"]);
const [team, stranger] = await Promise.all([makeKeys(), makeKeys()]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", team.publicKey)), kid: "key-1" };

const now = Date.UTC(2026, 11, 27);
const config = {
  teamDomain: "team.example",
  aud: "app",
  now,
  fetchKeys: async () => ({ keys: [jwk] }),
};
const claims = {
  aud: ["app"],
  iss: "https://team.example",
  exp: now / 1000 + 60,
  email: "owner@example.com",
};

const encode = (data: Uint8Array | object) =>
  Buffer.from(data instanceof Uint8Array ? data : JSON.stringify(data)).toString("base64url");

async function sign(payload: object, key = team.privateKey, header: object = {}) {
  const body = `${encode({ alg: "RS256", kid: "key-1", ...header })}.${encode(payload)}`;
  const signature = await crypto.subtle.sign(algorithm.name, key, new TextEncoder().encode(body));
  return `${body}.${encode(new Uint8Array(signature))}`;
}

beforeEach(resetAccessKeyCache);

it("accepts the owner's token", async () => {
  expect(await verifyAccessJwt(await sign(claims), config)).toEqual({ email: "owner@example.com" });
});

it.each([
  ["another application", { ...claims, aud: ["other"] }],
  ["another team", { ...claims, iss: "https://other.example" }],
  ["an expired session", { ...claims, exp: now / 1000 - 1 }],
  ["a token with no expiry", { ...claims, exp: undefined }],
])("refuses %s", async (_, payload) => {
  expect(await verifyAccessJwt(await sign(payload), config)).toBeNull();
});

it("refuses a token signed by someone else, or not signed", async () => {
  expect(await verifyAccessJwt(await sign(claims, stranger.privateKey), config)).toBeNull();
  expect(
    await verifyAccessJwt(await sign(claims, team.privateKey, { alg: "none" }), config),
  ).toBeNull();
  expect(await verifyAccessJwt("nonsense", config)).toBeNull();
});

it("refuses everyone until sign-in is set up", async () => {
  expect(await verifyAccessJwt(await sign(claims), { ...config, aud: "" })).toBeNull();
});
