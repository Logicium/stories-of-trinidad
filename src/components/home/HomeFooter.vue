<script setup lang="ts">
import { content } from '@/data/site'
</script>

<template>
  <footer class="foot">
    <div class="container foot-inner">
      <div class="foot-brand">
        <!-- Brand brick: shown only where it can sit at its 500px minimum with clear space -->
        <img
          class="foot-brick"
          src="/trinidad-brick-cream.svg"
          alt="Trinidad"
          width="500"
          height="211"
        />
        <div class="foot-wordmark">
          <span class="wm-line eyebrow">{{ content.footer.wordmarkLine }}</span>
          <span class="wm-mark">{{ content.footer.wordmarkName }}</span>
        </div>
      </div>
      <p class="foot-note">
        {{ content.footer.noteLead }}<br />
        {{ content.footer.noteTrail }}
      </p>

      <p class="foot-attrib">
        {{ content.footer.attributionLead }} <em>{{ content.footer.attributionWork }}</em>
        {{ content.footer.attributionTrail }}
        <a :href="content.footer.attributionLinkUrl" target="_blank" rel="noopener">
          {{ content.footer.attributionLinkLabel }}</a>.
      </p>

      <p class="foot-credit eyebrow">{{ content.footer.credit }}</p>
    </div>
  </footer>
</template>

<style scoped>
.foot { background: var(--surface-ink); color: var(--paper); padding: var(--sp-8) 0 var(--sp-6); }
.foot-inner { text-align: center; }
.foot-brand { margin-bottom: 1.5rem; }
/* Brick rules: at least 500px wide, never scaled down, and the cartouche's
   height (~100px at this size) kept clear on every side. */
.foot-brick { display: none; width: 500px; height: auto; margin: 0 auto 4.5rem; }
@media (min-width: 720px) {
  .foot-brick { display: block; }
  .foot-wordmark { display: none; }
}
.foot-brand .wm-line { color: rgba(245,238,226,0.5); display: block; margin-bottom: 0.4rem; }
.foot-brand .wm-mark {
  font-family: var(--font-display);
  font-style: normal;
  font-weight: 400;
  font-size: clamp(2.5rem, 7vw, 4rem);
  color: var(--paper);
}
.foot-note { color: rgba(245,238,226,0.65); line-height: 1.8; max-width: 28rem; margin: 0 auto 2rem; }
.foot-attrib {
  color: rgba(245, 238, 226, 0.42);
  font-size: 0.78rem;
  line-height: 1.7;
  max-width: 34rem;
  margin: 0 auto 2.5rem;
  padding-top: 1.75rem;
  border-top: 1px solid var(--line-on-dark);
}
.foot-attrib em { font-family: var(--font-display); font-style: normal; color: rgba(245, 238, 226, 0.6); }
.foot-attrib a {
  color: rgba(245, 238, 226, 0.7);
  border-bottom: 1px solid var(--line-on-dark);
  transition: color var(--t-fast), border-color var(--t-fast);
}
.foot-attrib a:hover { color: var(--brass-2); border-color: var(--brass-2); }
.foot-credit { color: rgba(245,238,226,0.4); letter-spacing: 0.3em; }
</style>
