<script setup lang="ts">
import { readText } from "../helpers/readText";

defineProps<{ firstName: string }>();
const emit = defineEmits<{ change: [] }>();
</script>

<template>
  <div id="student-chip" class="student-chip d-flex align-center bg-white rounded-pill pa-2 pl-5 ga-3">
    <v-icon color="primary" icon="mdi-account-circle-outline" size="32" />
    <span id="student-chip-greeting" class="greeting text-ink">{{ readText("home.studentGreeting", { name: firstName }) }}</span>
    <v-btn id="student-chip-change" color="primary" variant="tonal" size="large" rounded="pill" @click="emit('change')">
      {{ readText("home.studentChange") }}
    </v-btn>
  </div>
</template>

<style scoped>
.greeting {
  font-family: "Fredoka Variable", sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
}
</style>
