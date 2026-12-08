import type { GeneratedExercise } from "../types/game";
import type { StartedGameSeries } from "../types/gameSeries";
import { serializeStatement } from "./exerciseRepeatRule";

/** Builds the record_exercise payload of one answered or timed-out exercise. */
export function buildExerciseRecord(
  gameCode: string,
  started: StartedGameSeries,
  exercise: GeneratedExercise,
  exerciseNumber: number,
  succeeded: boolean,
  givenAnswer: string | null,
  elapsedMilliseconds: number,
) {
  return {
    gameCode,
    partieNo: started.partie_no,
    niveau: started.niveau,
    serieNo: started.serie_no,
    exerciceNo: exerciseNumber,
    enonce: serializeStatement(exercise.statement),
    reponseDonnee: givenAnswer,
    bonneReponse: exercise.rightAnswer,
    explication: exercise.explanation,
    reussi: succeeded,
    tempsMs: elapsedMilliseconds,
  };
}
