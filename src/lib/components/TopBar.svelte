<script lang="ts">
  import { Check, ChevronLeft, Share } from "@lucide/svelte";
  import { IconButton } from "oganesson-svelte";

  let { back, backLabel, title }: { back: string; backLabel: string; title: string } = $props();

  let copied = $state(false);

  /** Opens the device's share sheet, or copies the link where there isn't one. */
  async function share() {
    const url = location.origin + location.pathname;
    if (navigator.share) {
      // Closing the share sheet rejects the promise, which isn't a problem.
      await navigator.share({ title, url }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(url);
    copied = true;
    setTimeout(() => (copied = false), 2000);
  }
</script>

<nav class="layer" aria-label="Page">
  <IconButton icon={ChevronLeft} label={backLabel} href={back} />
  <IconButton
    icon={copied ? Check : Share}
    label={copied ? "Link copied" : "Share"}
    onclick={share}
  />
  <span class="status" role="status">{copied ? "Link copied" : ""}</span>
</nav>

<style>
  nav {
    display: flex;
    justify-content: space-between;
  }

  .status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
