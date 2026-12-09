<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import DizainesUnitesPieces, { type PieceKind } from "./DizainesUnitesPieces.vue";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];
const MAXIMUM_PIECES_PER_KIND = 9;
const PLACE_VALUES: Record<PieceKind, number> = { hundred: 100, ten: 10, unit: 1 };

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const counts = ref<Record<PieceKind, number>>({ hundred: 0, ten: 0, unit: 0 });
const showTryAgain = ref(false);

const target = computed(() => props.exercise.statement.target as number);
const words = computed(() => props.exercise.statement.words as string | null);
const isTotalHidden = computed(() => props.exercise.statement.isTotalHidden === true);
const hasHundreds = computed(() => props.exercise.statement.hasHundreds === true);
const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const total = computed(() => totalOf(counts.value));
const hasPieces = computed(() => total.value > 0);
const totalTextKey = computed(() => (isTotalHidden.value ? "dizainesUnites.totalHidden" : "dizainesUnites.total"));

function totalOf(pieces: Record<PieceKind, number>): number {
  return (Object.keys(PLACE_VALUES) as PieceKind[]).reduce((sum, kind) => sum + pieces[kind] * PLACE_VALUES[kind], 0);
}

function addPiece(kind: PieceKind): void {
  if (isFull(kind)) return;
  const next = { ...counts.value, [kind]: counts.value[kind] + 1 };
  const nextTotal = totalOf(next);
  if (!showVerify.value && nextTotal > target.value) {
    // The piece is refused; the engine only needs the failed attempt.
    emit("answer", { givenAnswer: String(nextTotal), isRight: false });
    showTryAgain.value = true;
    return;
  }
  counts.value = next;
  showTryAgain.value = false;
  if (!showVerify.value && nextTotal === target.value) emit("answer", { givenAnswer: String(nextTotal), isRight: true });
}

function isFull(kind: PieceKind): boolean {
  return counts.value[kind] >= MAXIMUM_PIECES_PER_KIND;
}

function removePiece(kind: PieceKind): void {
  counts.value = { ...counts.value, [kind]: Math.max(0, counts.value[kind] - 1) };
}

function verify(): void {
  const isRight = total.value === target.value;
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: String(total.value), isRight });
}

watch(() => props.exercise, () => {
  counts.value = { hundred: 0, ten: 0, unit: 0 };
  showTryAgain.value = false;
});
</script>

<template>
  <div id="dizaines-unites-game" class="dizaines-unites-game">
    <div class="dizaines-unites-heading">
      <h2 id="dizaines-unites-question" class="dizaines-unites-question text-ink">
        {{ readText(words === null ? "dizainesUnites.question" : "dizainesUnites.questionWords") }}
      </h2>
      <span
        id="dizaines-unites-target"
        class="dizaines-unites-target"
        :aria-label="readText('dizainesUnites.targetLabel', { number: words ?? target })"
      >
        {{ words ?? target }}
      </span>
    </div>
    <div id="dizaines-unites-zone" class="dizaines-unites-zone" role="group" :aria-label="readText('dizainesUnites.zoneLabel')">
      <DizainesUnitesPieces :hundreds="counts.hundred" :tens="counts.ten" :units="counts.unit" @remove="removePiece" />
    </div>
    <p id="dizaines-unites-total" class="dizaines-unites-total text-ink">
      {{ readText(totalTextKey, { hundreds: counts.hundred, tens: counts.ten, units: counts.unit, total }) }}
    </p>
    <div id="dizaines-unites-buttons" class="dizaines-unites-buttons">
      <v-btn v-if="hasHundreds" id="dizaines-unites-add-hundred" size="x-large" rounded="xl" variant="tonal" color="nombres" :disabled="isFull('hundred')" @click="addPiece('hundred')">
        {{ readText("dizainesUnites.addHundred") }}
      </v-btn>
      <v-btn id="dizaines-unites-add-ten" size="x-large" rounded="xl" variant="tonal" color="nombres" :disabled="isFull('ten')" @click="addPiece('ten')">
        {{ readText("dizainesUnites.addTen") }}
      </v-btn>
      <v-btn id="dizaines-unites-add-unit" size="x-large" rounded="xl" variant="tonal" color="nombres" :disabled="isFull('unit')" @click="addPiece('unit')">
        {{ readText("dizainesUnites.addUnit") }}
      </v-btn>
    </div>
    <p id="dizaines-unites-feedback" class="dizaines-unites-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn
      v-if="showVerify"
      id="dizaines-unites-verify"
      color="primary"
      size="x-large"
      rounded="xl"
      :disabled="!hasPieces"
      @click="verify"
    >
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.dizaines-unites-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.dizaines-unites-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px; }
.dizaines-unites-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.dizaines-unites-target { padding: 4px 24px; font-size: 3rem; font-weight: 900; border-radius: 28px; background: rgba(var(--v-theme-primary), 0.12); color: rgb(var(--v-theme-primary)); }
.dizaines-unites-zone { display: flex; align-items: flex-end; justify-content: center; width: 100%; max-width: 1400px; min-height: 280px; padding: 24px; border-radius: 32px; border: 4px dashed rgba(var(--v-theme-primary), 0.5); background: rgba(var(--v-theme-primary), 0.05); }
.dizaines-unites-total { font-size: 1.5rem; font-weight: 800; text-align: center; }
.dizaines-unites-buttons { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; }
.dizaines-unites-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .dizaines-unites-question { font-size: 1.5rem; }
  .dizaines-unites-target { font-size: 2rem; }
  .dizaines-unites-zone { min-height: 200px; padding: 12px; }
  .dizaines-unites-total { font-size: 1.125rem; }
}
</style>
