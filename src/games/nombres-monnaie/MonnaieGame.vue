<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { TextKey } from "../../locales/fr";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import MonnaiePiece from "./MonnaiePiece.vue";
import { formatMoney } from "./monnaieMoney";

interface PlacedPiece { id: number; value: number }

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const placed = ref<PlacedPiece[]>([]);
const selectedValue = ref<number | null>(null);
const draggedValue = ref<number | null>(null);
const showTryAgain = ref(false);
let nextPieceId = 0;

const isChange = computed(() => props.exercise.statement.kind === "change");
const target = computed(() => Number(props.exercise.rightAnswer));
const tray = computed(() => props.exercise.statement.tray as number[]);
const showTotal = computed(() => Boolean(props.exercise.statement.showTotal));
const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const total = computed(() => placed.value.reduce((sum, piece) => sum + piece.value, 0));
const itemIndex = computed(() => Number(props.exercise.statement.itemIndex));
const question = computed(() => {
  const price = formatMoney(Number(props.exercise.statement.price));
  if (isChange.value) {
    return readText("monnaie.changeQuestion", {
      item: readText(`monnaie.item.${itemIndex.value}` as TextKey),
      price,
      paid: formatMoney(Number(props.exercise.statement.paid)),
    });
  }
  return readText("monnaie.payQuestion", { item: readText(`monnaie.itemInSentence.${itemIndex.value}` as TextKey), price });
});
const totalText = computed(() => {
  if (!showTotal.value) return "";
  return readText(isChange.value ? "monnaie.totalChange" : "monnaie.totalPay", { total: formatMoney(total.value) });
});

function emitAnswer(isRight: boolean): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: String(total.value), isRight });
  if (!isRight && !showVerify.value) placed.value = [];
}

function addPiece(value: number): void {
  placed.value = [...placed.value, { id: nextPieceId++, value }];
  if (showVerify.value) return;
  if (total.value === target.value) emitAnswer(true);
  else if (total.value > target.value) emitAnswer(false);
  else showTryAgain.value = false;
}

function removePiece(id: number): void {
  placed.value = placed.value.filter((piece) => piece.id !== id);
}

function tapPiece(value: number): void {
  selectedValue.value = selectedValue.value === value ? null : value;
}

function tapZone(): void {
  if (selectedValue.value !== null) addPiece(selectedValue.value);
}

function dropOnZone(): void {
  if (draggedValue.value !== null) addPiece(draggedValue.value);
  draggedValue.value = null;
}

function verify(): void {
  emitAnswer(total.value === target.value);
}

watch(() => props.exercise, () => {
  placed.value = [];
  selectedValue.value = null;
  draggedValue.value = null;
  showTryAgain.value = false;
});
</script>

<template>
  <div id="monnaie-game" class="monnaie-game">
    <h2 id="monnaie-question" class="monnaie-question text-ink">{{ question }}</h2>
    <p id="monnaie-total" class="monnaie-total text-ink-soft">{{ totalText }}</p>
    <div
      id="monnaie-zone"
      class="monnaie-zone"
      role="button"
      tabindex="0"
      :aria-label="readText('monnaie.zoneLabel')"
      @click="tapZone"
      @keydown.enter="tapZone"
      @dragover.prevent
      @drop.prevent="dropOnZone"
    >
      <p v-if="placed.length === 0" class="monnaie-zone-empty text-primary">
        {{ readText("monnaie.zoneEmpty") }}
        <span class="monnaie-zone-hint text-ink-soft">{{ readText("monnaie.zoneTapHint") }}</span>
      </p>
      <MonnaiePiece
        v-for="piece in placed"
        :key="piece.id"
        :value="piece.value"
        :selected="false"
        :compact="true"
        :placed="true"
        @click.stop="removePiece(piece.id)"
      />
    </div>
    <div id="monnaie-tray" class="monnaie-tray" role="group" :aria-label="readText('monnaie.trayLabel')">
      <MonnaiePiece
        v-for="value in tray"
        :id="`monnaie-piece-${value}`"
        :key="value"
        :value="value"
        :selected="selectedValue === value"
        :compact="false"
        :placed="false"
        draggable="true"
        @click="tapPiece(value)"
        @dragstart="draggedValue = value"
        @dragend="draggedValue = null"
      />
    </div>
    <p id="monnaie-feedback" class="monnaie-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn
      v-if="showVerify"
      id="monnaie-verify"
      color="primary"
      size="x-large"
      rounded="xl"
      :disabled="placed.length === 0"
      @click="verify"
    >
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.monnaie-game { display: flex; flex-direction: column; align-items: center; gap: 20px; width: 100%; }
.monnaie-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.monnaie-total { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
.monnaie-zone { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; width: 100%; max-width: 1000px; min-height: 200px; padding: 20px; border-radius: 32px; border: 4px dashed rgb(var(--v-theme-secondary)); background: rgba(var(--v-theme-secondary), 0.06); cursor: pointer; }
.monnaie-zone-empty { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 1.5rem; font-weight: 800; text-align: center; }
.monnaie-zone-hint { font-size: 1rem; font-weight: 600; }
.monnaie-tray { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 20px; width: 100%; max-width: 1000px; }
.monnaie-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .monnaie-question { font-size: 1.5rem; }
  .monnaie-zone { min-height: 140px; padding: 12px; gap: 8px; }
  .monnaie-tray { gap: 12px; }
}
</style>
