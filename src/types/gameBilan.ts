/** One row of the bilan: one exercise of the finished series. */
export interface GameBilanRow {
  exerciseNumber: number;
  succeeded: boolean;
  rightAnswer: string;
  explanation: string;
}
