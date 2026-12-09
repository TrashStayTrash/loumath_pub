<template>
  <span class="memory-card-back" aria-hidden="true"></span>
</template>

<style scoped>
.memory-card-back { position: absolute; inset: 0; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border-radius: 20px; border: 4px solid rgb(var(--v-theme-ink)); backface-visibility: hidden; background: url("../../src-tauri/icons/loumath_icon.svg") center / contain no-repeat, rgb(var(--v-theme-primary)); box-shadow: 0 6px 0 rgb(var(--v-theme-ink)); }
</style>
