import type { SerializableStatement } from "../types/game";

export function serializeStatement(statement: SerializableStatement): string {
  return JSON.stringify(statement);
}

/** True when the new statement is the same as the previous one (to be redrawn). */
export function isSameAsPrevious(
  statement: SerializableStatement,
  previousSerializedStatement: string | null,
): boolean {
  return (
    previousSerializedStatement !== null &&
    serializeStatement(statement) === previousSerializedStatement
  );
}
