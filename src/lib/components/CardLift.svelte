<script lang="ts">
  import type { Snippet } from "svelte";

  let { children }: { children: Snippet } = $props();
</script>

<!--
  The old site's card motion: a 2px rise on hover and a 2px dip on press, both
  on a spring, with a quick shadow. The outer element stays still, so a card
  can't rise away from the pointer. The shadow sits outside the card's smooth
  corners, which would clip it.
-->
<div class="target">
  <div class="lift">{@render children()}</div>
</div>

<style>
  .target {
    height: 100%;
  }

  .lift {
    height: 100%;
    border-radius: var(--card-radius);
    /* A spring with stiffness 500 and damping 25, over 400ms. */
    transition:
      translate 400ms
        linear(
          0,
          0.084,
          0.277,
          0.505,
          0.721,
          0.895,
          1.016,
          1.088,
          1.117,
          1.117,
          1.099,
          1.073,
          1.045,
          1.022,
          1.004,
          0.993,
          0.987,
          0.986,
          0.987,
          0.99,
          1
        ),
      box-shadow var(--card-duration) ease-in-out;
  }

  .target:has(:global(a:focus-visible)) .lift {
    translate: 0 -2px;
    box-shadow: var(--card-shadow);
  }

  @media (hover: hover) {
    .target:hover .lift {
      translate: 0 -2px;
      box-shadow: var(--card-shadow);
    }
  }

  .target:active .lift {
    translate: 0 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .target .lift {
      translate: none !important;
      transition: none;
    }
  }
</style>
