<script setup lang="ts">
defineProps<{ active: boolean }>();
</script>

<template>
  <div id="shake-area" :class="{ 'shake-area--active': active }">
    <slot />
  </div>
</template>

<style scoped>
.shake-area--active { animation: shake 0.5s ease-in-out; }

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-10px); }
  40% { transform: translateX(10px); }
  60% { transform: translateX(-6px); }
  80% { transform: translateX(6px); }
}

@media (prefers-reduced-motion: reduce) {
  .shake-area--active { animation: none; }
}
</style>
