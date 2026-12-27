<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { CONTACT_EMAIL, links } from '../links'

const copied = ref(false)
let resetTimer: ReturnType<typeof setTimeout> | undefined

const title = computed(() =>
  copied.value ? `已复制 ${CONTACT_EMAIL}` : `点击复制邮箱：${CONTACT_EMAIL}`,
)

function fallbackCopy(text: string): boolean {
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

async function handleCopy() {
  let ok = false
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
      ok = true
    } catch {
      ok = fallbackCopy(CONTACT_EMAIL)
    }
  } else {
    ok = fallbackCopy(CONTACT_EMAIL)
  }

  if (!ok) {
    window.location.href = links.email
    return
  }

  copied.value = true
  if (resetTimer) clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    copied.value = false
  }, 2400)
}

onBeforeUnmount(() => {
  if (resetTimer) clearTimeout(resetTimer)
})
</script>

<template>
  <a
    :href="links.email"
    class="email-link"
    :class="{ copied }"
    :title="title"
    @click.prevent="handleCopy"
  >
    {{ copied ? `已复制 ${CONTACT_EMAIL}` : 'Email' }}
  </a>
  <span class="sr-only" aria-live="polite">
    {{ copied ? `已复制邮箱 ${CONTACT_EMAIL}` : '' }}
  </span>
</template>
