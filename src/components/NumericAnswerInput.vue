<script setup lang="ts">
import { computed, ref } from "vue";

const props = defineProps<{
  idPrefix: string;
  maximum: number;
  label: string;
  submitLabel: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{ submit: [value: number] }>();

const typed = ref("");
const maximumLength = computed(() => String(props.maximum).length);
const canSubmit = computed(() => typed.value !== "" && Number(typed.value) <= props.maximum && !props.disabled);

function keepDigits(value: string): void {
  typed.value = value.replace(/\D/g, "").slice(0, maximumLength.value);
}

function submit(): void {
  if (!canSubmit.value) {
    return;
  }
  emit("submit", Number(typed.value));
  typed.value = "";
}
</script>

<template>
  <form :id="`${idPrefix}-numeric-answer`" class="numeric-answer" @submit.prevent="submit">
    <v-text-field
      :id="`${idPrefix}-numeric-field`"
      :model-value="typed"
      :label="label"
      :disabled="disabled"
      inputmode="numeric"
      pattern="[0-9]*"
      autocomplete="off"
      variant="outlined"
      class="numeric-field"
      hide-details
      autofocus
      @update:model-value="keepDigits(String($event ?? ''))"
    />
    <v-btn
      :id="`${idPrefix}-numeric-submit`"
      type="submit"
      color="primary"
      size="x-large"
      rounded="xl"
      :disabled="!canSubmit"
    >
      {{ submitLabel }}
    </v-btn>
  </form>
</template>

<style scoped>
.numeric-answer {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  justify-content: center;
}

.numeric-field {
  max-width: 220px;
  min-width: 140px;
  font-size: 2rem;
}

.numeric-field :deep(input) {
  text-align: center;
  font-size: 2rem;
}
</style>
