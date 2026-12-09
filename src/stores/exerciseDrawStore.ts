import { defineStore } from "pinia";
import { ref } from "vue";
import { isSameAsPrevious, serializeStatement } from "../helpers/exerciseRepeatRule";
import type { GameDefinition, GeneratedExercise, GeneratorContext } from "../types/game";

const MAX_DRAW_ATTEMPTS = 20;

/** Draws the exercises of a series: never the same statement twice in a row. */
export const useExerciseDrawStore = defineStore("exerciseDraw", () => {
  const currentExercise = ref<GeneratedExercise | null>(null);
  const firstWrongAnswer = ref<string | null>(null);
  const exerciseStartedAt = ref(0);
  const previousSerializedStatement = ref<string | null>(null);
  const usedItemKeys = ref<string[]>([]);

  /** Forgets the current exercise and remembers the last statement of the previous series. */
  function reset(lastStatement: string | null): void {
    usedItemKeys.value = [];
    currentExercise.value = null;
    firstWrongAnswer.value = null;
    previousSerializedStatement.value = lastStatement;
  }

  function draw(game: GameDefinition, context: Omit<GeneratorContext, "usedItemKeys">): void {
    const fullContext = { ...context, usedItemKeys: usedItemKeys.value };
    let exercise = game.generateExercise(fullContext);
    for (let attempt = 1; attempt < MAX_DRAW_ATTEMPTS && isSameAsPrevious(exercise.statement, previousSerializedStatement.value); attempt++) {
      exercise = game.generateExercise(fullContext);
    }
    if (exercise.itemKey !== undefined) usedItemKeys.value = [...usedItemKeys.value, exercise.itemKey];
    previousSerializedStatement.value = serializeStatement(exercise.statement);
    currentExercise.value = exercise;
    firstWrongAnswer.value = null;
    exerciseStartedAt.value = Date.now();
  }

  function clearExercise(): void {
    currentExercise.value = null;
  }

  return { currentExercise, firstWrongAnswer, exerciseStartedAt, reset, draw, clearExercise };
});
