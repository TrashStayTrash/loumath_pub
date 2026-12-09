<script setup lang="ts">
import { useRouter } from "vue-router";
import { quitApp } from "../api/appControl";
import { readText } from "../helpers/readText";

defineProps<{ id: string; ariaLabel?: string }>();
const router = useRouter();

function openSettings(): void {
  router.push("/parametres");
}

function quit(): void {
  quitApp().catch(() => undefined);
}
</script>

<template>
  <v-menu location="bottom end">
    <template #activator="{ props: menuProps }">
      <v-btn :id="id" v-bind="menuProps" icon="mdi-cog-outline" variant="tonal" color="primary" size="large" :aria-label="ariaLabel ?? readText('menu.label')" />
    </template>
    <v-list :id="`${id}-menu`" class="menu-list pa-2" rounded="xl" min-width="220">
      <v-list-item :id="`${id}-open`" class="menu-item" prepend-icon="mdi-cog-outline" :title="readText('menu.settings')" @click="openSettings" />
      <v-list-item :id="`${id}-quit`" class="menu-item" prepend-icon="mdi-exit-to-app" :title="readText('menu.quit')" @click="quit" />
    </v-list>
  </v-menu>
</template>

<style scoped>
.menu-item { min-height: 56px; font-size: 1.25rem; font-weight: 700; }
</style>
