<script setup lang="ts">
defineProps<{ title: string; titleColor: string }>();
</script>

<template>
  <section class="mt-8">
    <h2 class="text-h5 font-weight-bold mb-3" :class="`text-${titleColor}`">{{ title }}</h2>
    <div class="d-flex flex-column ga-3"><slot /></div>
  </section>
</template>
