# isaacshea.com

My personal site: projects, writing, and a signed-in area at `/admin` for editing both. It's built with [SvelteKit](https://svelte.dev/docs/kit) and my design system, [Oganesson](https://www.npmjs.com/package/oganesson-svelte), and runs on a Cloudflare Worker.

- **Writing and projects** live in a D1 database. Pages are rendered from it on each request, so an edit is live as soon as it's saved.
- **Images** go to my CDN (`cdn.isaacshea.com`), with photo metadata removed first.
- **Sign-in** is Cloudflare Access. The Worker checks the Access token itself as well.
- **Search** gets server-rendered pages, a sitemap, an RSS feed and structured data. `/admin`, and every address other than `www.isaacshea.com`, is kept out of search results.

## Working on it

```bash
npm install
npm run dev                    # creates the local database if needed
npm run content:import:local   # fills it with the projects and posts in content/
```

`/admin` needs no sign-in on `localhost`. Image uploads need `CDN_TOKEN`, and go to the real CDN.

`npm run check`, `lint`, `format:check`, `test` and `build` are what CI runs.

## Where things are

| Path                   | What it is                                   |
| ---------------------- | -------------------------------------------- |
| `src/routes/(site)`    | The public pages                             |
| `src/routes/admin`     | The signed-in area                           |
| `src/hooks.server.ts`  | Sign-in, redirects and security headers      |
| `src/lib/server`       | The database, Access and CDN code            |
| `cloudflare.config.ts` | The Worker's settings                        |
| `migrations`           | The database's structure                     |
| `content`              | The old site's projects and the Medium posts |

`content` is only for the first import. After that, the database is the real copy: importing again adds anything missing and never overwrites an edit.

## Going live

The old site is a Cloudflare Pages project, which keeps serving `www.isaacshea.com` until the last step.

1. Sign in: `npx cf auth login`.
2. Create a D1 database named `personal-site` and put its ID in `database.json`.
3. Run `npm run deploy`. The site is now at the Worker's `workers.dev` address, with no content.
4. At [media.isaacshea.com/admin](https://media.isaacshea.com/admin), create a token that can upload to a bucket named `personal-site`.
5. Import the content, giving the script that token as `CDN_TOKEN`: `npm run content:import`.
6. Store the same token for the signed-in area: `npx cf workers secrets update CDN_TOKEN --worker personal-site --type secret_text --text "$CDN_TOKEN"`.
7. In Cloudflare Zero Trust, add a self-hosted Access application for `www.isaacshea.com/admin` that allows only me. Put its audience tag in `ACCESS_AUD` in `cloudflare.config.ts`.
8. Remove both domains from the Pages project, uncomment `domains` in `cloudflare.config.ts` and set `workersDev` to `false`, then deploy again.
9. Submit `https://www.isaacshea.com/sitemap.xml` in Google Search Console.
