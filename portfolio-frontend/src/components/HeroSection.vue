<script setup lang="ts">
import EmailLink from './EmailLink.vue'
import { links } from '../links'
</script>

<template>
  <section id="top" class="hero" aria-labelledby="hero-title">
    <p class="kicker reveal">Java + AI Engineer</p>

    <h1 id="hero-title" class="hero-title reveal reveal-2">
      I build useful AI systems.
    </h1>

    <p class="hero-lead reveal reveal-3">
      我是马驰。用 Java、RAG 与 Agent，把 AI 做成可靠、可上线的产品。
    </p>

    <div class="hero-actions reveal reveal-4">
      <a class="button" href="#chat">问问我的 AI <span aria-hidden="true">→</span></a>
      <ul class="inline-links" aria-label="联系方式">
        <li>
          <a :href="links.github" target="_blank" rel="noopener noreferrer">
            GitHub<span class="sr-only">（新窗口打开）</span>
          </a>
        </li>
        <li><EmailLink /></li>
        <li>
          <a :href="links.blog" target="_blank" rel="noopener noreferrer">
            Blog<span class="sr-only">（新窗口打开）</span>
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>
