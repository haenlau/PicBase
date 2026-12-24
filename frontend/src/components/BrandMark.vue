<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="brand-mark"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="`${uid}-bg`" x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#2298FF" />
        <stop offset="52%" stop-color="#0F7CFF" />
        <stop offset="100%" stop-color="#0052D9" />
      </linearGradient>
      <radialGradient :id="`${uid}-glow`" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(12 8) rotate(45) scale(34)">
        <stop offset="0%" stop-color="#7AE5FF" stop-opacity="0.48" />
        <stop offset="100%" stop-color="#0F7CFF" stop-opacity="0" />
      </radialGradient>
      <linearGradient :id="`${uid}-rim`" x1="24" y1="0" x2="24" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.42" />
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.06" />
      </linearGradient>
      <linearGradient :id="`${uid}-card`" x1="24" y1="14" x2="24" y2="39" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="100%" stop-color="#E6F2FF" />
      </linearGradient>
      <linearGradient :id="`${uid}-peak-a`" x1="16" y1="22" x2="24" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#1E8BFF" />
        <stop offset="100%" stop-color="#065AD8" />
      </linearGradient>
      <linearGradient :id="`${uid}-peak-b`" x1="28" y1="26" x2="36" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38C6FF" />
        <stop offset="100%" stop-color="#0F7CFF" />
      </linearGradient>
      <clipPath :id="`${uid}-clip`">
        <rect x="9.5" y="14.5" width="29" height="24" rx="5.5" />
      </clipPath>
    </defs>

    <rect width="48" height="48" rx="13" :fill="`url(#${uid}-bg)`" />
    <rect width="48" height="48" rx="13" :fill="`url(#${uid}-glow)`" />
    <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="12.25" :stroke="`url(#${uid}-rim)`" stroke-width="1.5" />

    <rect x="13.5" y="9.5" width="21" height="6.5" rx="3.25" fill="#FFFFFF" fill-opacity="0.38" />
    <rect x="9.5" y="14.5" width="29" height="24" rx="5.5" :fill="`url(#${uid}-card)`" />

    <g :clip-path="`url(#${uid}-clip)`">
      <rect x="9.5" y="14.5" width="29" height="24" fill="#F4F9FF" fill-opacity="0.35" />
      <circle cx="31" cy="21" r="2.6" fill="#00A6FF" />
      <path d="M21 38.5L29.5 27.2C30.3 26.15 31.85 26.18 32.6 27.28L40 38.5H21Z" :fill="`url(#${uid}-peak-b)`" />
      <path d="M8.5 38.5L18.4 24.3C19.2 23.15 20.9 23.18 21.66 24.36L30.8 38.5H8.5Z" :fill="`url(#${uid}-peak-a)`" />
    </g>
  </svg>
</template>

<script setup>
import { getCurrentInstance } from 'vue'

defineProps({
  size: {
    type: [Number, String],
    default: 32
  }
})

const uid = `pb-${getCurrentInstance()?.uid ?? Math.random().toString(36).slice(2, 8)}`
</script>

<style scoped>
.brand-mark {
  display: block;
  flex-shrink: 0;
  border-radius: 27%;
  filter: drop-shadow(0 3px 8px rgba(15, 124, 255, 0.28));
}
</style>
