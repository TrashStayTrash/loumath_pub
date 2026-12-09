<script setup lang="ts">
import { computed } from "vue";
import { readText } from "../../helpers/readText";
import { HOURS_ON_CLOCK, MINUTES_PER_HOUR, MINUTES_PER_MARK } from "./heureTime";

const props = defineProps<{ hour: number; minutes: number }>();

const CENTER = 100;
const NUMBER_RADIUS = 74;
const TICK_OUTER = 92;
const TICK_INNER_SMALL = 88;
const TICK_INNER_LARGE = 83;
const DEGREES_PER_MARK = 360 / MINUTES_PER_HOUR;
const DEGREES_PER_HOUR = 360 / HOURS_ON_CLOCK;
const DEGREES_PER_HOUR_MINUTE = DEGREES_PER_HOUR / MINUTES_PER_HOUR;

const hourAngle = computed(() => (props.hour % HOURS_ON_CLOCK) * DEGREES_PER_HOUR + props.minutes * DEGREES_PER_HOUR_MINUTE);
const minuteAngle = computed(() => props.minutes * DEGREES_PER_MARK);
const numbers = Array.from({ length: HOURS_ON_CLOCK }, (_, index) => {
  const radians = (index + 1) * DEGREES_PER_HOUR * (Math.PI / 180);
  return { value: index + 1, x: CENTER + NUMBER_RADIUS * Math.sin(radians), y: CENTER - NUMBER_RADIUS * Math.cos(radians) };
});
const ticks = Array.from({ length: MINUTES_PER_HOUR }, (_, index) => {
  const radians = index * DEGREES_PER_MARK * (Math.PI / 180);
  const inner = index % MINUTES_PER_MARK === 0 ? TICK_INNER_LARGE : TICK_INNER_SMALL;
  return {
    index,
    x1: CENTER + inner * Math.sin(radians), y1: CENTER - inner * Math.cos(radians),
    x2: CENTER + TICK_OUTER * Math.sin(radians), y2: CENTER - TICK_OUTER * Math.cos(radians),
  };
});
</script>

<template>
  <svg id="heure-clock" class="heure-clock" viewBox="0 0 200 200" role="img" :aria-label="readText('heure.clockLabel')">
    <circle class="clock-face" cx="100" cy="100" r="97" />
    <line v-for="tick in ticks" :key="tick.index" class="clock-tick" :x1="tick.x1" :y1="tick.y1" :x2="tick.x2" :y2="tick.y2" />
    <text v-for="number in numbers" :key="number.value" class="clock-number" :x="number.x" :y="number.y" text-anchor="middle" dominant-baseline="central">{{ number.value }}</text>
    <line class="clock-hand-hour" x1="100" y1="100" x2="100" y2="55" :transform="`rotate(${hourAngle} 100 100)`" />
    <line class="clock-hand-minute" x1="100" y1="100" x2="100" y2="22" :transform="`rotate(${minuteAngle} 100 100)`" />
    <circle class="clock-center" cx="100" cy="100" r="6" />
  </svg>
</template>

<style scoped>
.heure-clock { width: 100%; max-width: 420px; height: auto; }
.clock-face { fill: rgb(var(--v-theme-surface)); stroke: rgb(var(--v-theme-primary)); stroke-width: 5; }
.clock-tick { stroke: rgb(var(--v-theme-ink-soft)); stroke-width: 1; }
.clock-number { fill: rgb(var(--v-theme-ink)); font-size: 15px; font-weight: 800; }
.clock-hand-hour { stroke: rgb(var(--v-theme-secondary)); stroke-width: 7; stroke-linecap: round; }
.clock-hand-minute { stroke: rgb(var(--v-theme-primary)); stroke-width: 4; stroke-linecap: round; }
.clock-center { fill: rgb(var(--v-theme-ink)); }
</style>
