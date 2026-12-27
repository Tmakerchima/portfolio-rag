<script setup lang="ts">
import EmailLink from './EmailLink.vue'
import { links } from '../links'
</script>

<template>
  <footer id="contact" class="site-footer">
    <p>© 2026 马驰 · Mac Ma</p>
    <ul class="inline-links" aria-label="页脚链接">
      <li><EmailLink /></li>
      <li><a :href="links.blog" target="_blank" rel="noopener noreferrer">Blog</a></li>
      <li><a :href="links.github" target="_blank" rel="noopener noreferrer">GitHub</a></li>
      <li><a href="#top">Top ↑</a></li>
    </ul>
  </footer>
</template>
