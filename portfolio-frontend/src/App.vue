<script setup lang="ts">
import HeroSection from './components/HeroSection.vue'
import ProjectsSection from './components/ProjectsSection.vue'
import ChatSection from './components/ChatSection.vue'
import ContactSection from './components/ContactSection.vue'
import { links } from './links'
</script>

<template>
  <div class="site-shell">
    <a class="skip-link" href="#main">跳到正文</a>

    <header class="site-header">
      <a class="site-identity" href="#top" aria-label="马驰 · 返回顶部">
        马驰 <span>Mac Ma</span>
      </a>

      <nav class="site-nav" aria-label="主导航">
        <a href="#projects">Projects</a>
        <a href="#chat">Ask</a>
        <a :href="links.github" target="_blank" rel="noopener noreferrer">
          GitHub<span class="sr-only">（新窗口打开）</span>
        </a>
      </nav>
    </header>

    <main id="main" class="site-main">
      <HeroSection />
      <ProjectsSection />
      <ChatSection />
    </main>

    <ContactSection />
  </div>
</template>
