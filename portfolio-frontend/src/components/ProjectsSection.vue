<script setup lang="ts">
import { links, traceForkDescription } from '../links'

interface ProjectLink {
  label: string
  href: string
}

interface Project {
  name: string
  description: string
  stack: string[]
  links: ProjectLink[]
}

// Edit project copy here. The first link of each project is also used for its title.
const projects: Project[] = [
  {
    name: 'EnterpriseRAG',
    description: '带权限控制、混合检索与可插拔重排的企业知识库助手，回答可验证、可追溯。',
    stack: ['Java 21', 'Spring AI', 'PGVector', 'BM25', 'Vue 3'],
    links: [
      { label: 'Live', href: links.enterpriseRagLive },
      { label: 'GitHub', href: links.enterpriseRagRepo },
    ],
  },
]

// TraceFork is listed only once its URL is configured (VITE_TRACEFORK_URL or TRACEFORK_FALLBACK_URL in links.ts).
if (links.traceFork) {
  projects.push({
    name: 'TraceFork',
    description: traceForkDescription,
    stack: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Vue 3', 'MCP'],
    links: [
      { label: 'Live', href: links.traceFork },
      ...(links.traceForkRepo ? [{ label: 'GitHub', href: links.traceForkRepo }] : []),
    ],
  })
}
</script>

<template>
  <section id="projects" class="section" aria-labelledby="projects-title">
    <h2 id="projects-title" class="section-label">Projects <span lang="zh-CN">项目</span></h2>

    <ul class="project-list">
      <li v-for="project in projects" :key="project.name" class="project">
        <div class="project-body">
          <h3 class="project-name">
            <a :href="project.links[0].href" target="_blank" rel="noopener noreferrer">
              {{ project.name }}<span class="sr-only">（新窗口打开）</span>
            </a>
          </h3>
          <p class="project-desc">{{ project.description }}</p>
          <ul v-if="project.stack.length" class="project-stack" aria-label="技术栈">
            <li v-for="tech in project.stack" :key="tech">{{ tech }}</li>
          </ul>
        </div>

        <ul class="project-links" :aria-label="`${project.name} 链接`">
          <li v-for="link in project.links" :key="link.label">
            <a :href="link.href" target="_blank" rel="noopener noreferrer">
              {{ link.label }} <span aria-hidden="true">↗</span>
              <span class="sr-only">（新窗口打开）</span>
            </a>
          </li>
        </ul>
      </li>
    </ul>

    <a class="more-link" :href="links.github" target="_blank" rel="noopener noreferrer">
      More on GitHub <span aria-hidden="true">→</span>
    </a>
  </section>
</template>
