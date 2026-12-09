<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import HeureClock from "./HeureClock.vue";
import HeureHandStepper from "./HeureHandStepper.vue";
import { formatTime, HOURS_ON_CLOCK, MINUTES_PER_HOUR, toClockMinutes } from "./heureTime";

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const hour = ref(HOURS_ON_CLOCK);
const minutes = ref(0);
const showTryAgain = ref(false);

const minuteStep = computed(() => Number(props.exercise.statement.minuteStep));
const showMinuteHand = computed(() => minuteStep.value < MINUTES_PER_HOUR);
const showDigital = computed(() => Boolean(props.exercise.statement.showDigital));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const question = computed(() => {
  const { statement } = props.exercise;
  if (statement.kind === "later") {
    return readText("heure.laterQuestion", {
      start: formatTime(Number(statement.startHour), Number(statement.startMinutes)),
      delay: Number(statement.delay),
    });
  }
  return readText("heure.setQuestion", { time: formatTime(Number(statement.targetHour), Number(statement.targetMinutes)) });
});
const digitalTime = computed(() => (showDigital.value ? formatTime(hour.value, minutes.value) : ""));

function startExercise(): void {
  hour.value = Number(props.exercise.statement.startHour);
  minutes.value = Number(props.exercise.statement.startMinutes);
  showTryAgain.value = false;
}

function moveHour(direction: number): void {
  hour.value = ((hour.value - 1 + direction + HOURS_ON_CLOCK) % HOURS_ON_CLOCK) + 1;
}

function moveMinutes(direction: number): void {
  minutes.value = (minutes.value + direction * minuteStep.value + MINUTES_PER_HOUR) % MINUTES_PER_HOUR;
}

function verify(): void {
  const given = toClockMinutes(hour.value, minutes.value);
  const isRight = String(given) === props.exercise.rightAnswer;
  showTryAgain.value = !isRight && props.correctionMode === "at_verify";
  emit("answer", { givenAnswer: String(given), isRight });
}

watch(() => props.exercise, startExercise, { immediate: true });
</script>

<template>
  <div id="heure-game" class="heure-game">
    <h2 id="heure-question" class="heure-question text-ink">{{ question }}</h2>
    <div class="heure-board">
      <HeureClock :hour="hour" :minutes="minutes" />
      <div class="heure-controls">
        <HeureHandStepper id-prefix="heure-hour" :label="readText('heure.hourHand')" :value-text="showMinuteHand ? '' : digitalTime" @less="moveHour(-1)" @more="moveHour(1)" />
        <HeureHandStepper v-if="showMinuteHand" id-prefix="heure-minute" :label="readText('heure.minuteHand')" :value-text="digitalTime" @less="moveMinutes(-1)" @more="moveMinutes(1)" />
        <p id="heure-feedback" class="heure-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
        <v-btn id="heure-verify" color="primary" size="x-large" rounded="xl" @click="verify">{{ readText(verifyTextKey) }}</v-btn>
      </div>
    </div>
  </div>
</template>

<style scoped>
.heure-game { display: flex; flex-direction: column; align-items: center; gap: 20px; width: 100%; }
.heure-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.heure-board { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 32px; width: 100%; max-width: 1100px; }
.heure-board > :first-child { flex: 1 1 280px; }
.heure-controls { display: flex; flex-direction: column; align-items: center; gap: 16px; flex: 1 1 320px; }
.heure-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .heure-question { font-size: 1.5rem; }
}
</style>
