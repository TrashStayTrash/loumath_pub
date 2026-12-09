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
/* App icon as a soft grey, transparent watermark behind every screen. */
.v-application__wrap {
  isolation: isolate;
}
.v-application__wrap::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: url("../src-tauri/icons/loumath_icon.svg") center / min(85vmin, 900px) no-repeat;
  filter: saturate(0.75);
  opacity: 0.2;
}
/* Hover and keyboard focus of the buttons and cards we draw ourselves (Vuetify buttons use the theme opacities). */
button:not(.v-btn),
.v-card[role="button"] {
  transition: transform 0.12s, box-shadow 0.12s, filter 0.12s;
}
@media (hover: hover) {
  button:not(.v-btn):not(:disabled):hover,
  .v-card[role="button"]:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 18px rgba(var(--v-theme-primary), 0.4);
    filter: saturate(1.25) brightness(0.95);
  }
}
button:not(.v-btn):focus-visible,
.v-card[role="button"]:focus-visible {
  outline: 4px solid rgb(var(--v-theme-primary));
  outline-offset: 3px;
}
@media (prefers-reduced-motion: reduce) {
  button:not(.v-btn), .v-card[role="button"] { transition: none; }
  button:not(.v-btn):not(:disabled):hover, .v-card[role="button"]:hover { transform: none; }
}
</style>
