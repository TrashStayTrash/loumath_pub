<script setup lang="ts"></script>

<template>
  <v-app>
    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<style>
:root {
  --font-size-screen-headline: clamp(1.75rem, 6vw, 2.5rem);
  --font-size-card-label: clamp(1.5rem, 5vw, 2rem);
  --font-size-subject-title: clamp(2rem, 7vw, 3rem);
  --max-width-form-content: 720px;
}
html {
  font-family: "Nunito Variable", sans-serif;
}
</style>
