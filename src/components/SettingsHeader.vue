<script setup lang="ts">
import { readText } from "../helpers/readText";
</script>

<template>
  <v-app-bar flat color="surface" height="88" class="px-2 px-sm-6">
    <div class="d-flex align-center ga-3">
      <v-sheet color="primary" rounded="lg" class="logo-tile d-flex align-center justify-center text-h5 font-weight-bold">L</v-sheet>
      <span class="brand text-h5 text-sm-h4 font-weight-bold">
        <span class="text-nombres">Lou</span><span class="text-lettres">Math</span>
      </span>
    </div>
    <v-spacer />
    <v-btn id="settings-credits" variant="outlined" color="primary" size="x-large" rounded="lg" class="mr-2 d-none d-sm-inline-flex" to="/credits">{{ readText("app.credits") }}</v-btn>
    <v-btn id="settings-back" variant="tonal" color="primary" size="x-large" rounded="lg" to="/">{{ readText("settingsPage.backToGames") }}</v-btn>
  </v-app-bar>
</template>

<style scoped>
.logo-tile { width: 52px; height: 52px; }
.brand { font-family: "Fredoka Variable", sans-serif; }
</style>
