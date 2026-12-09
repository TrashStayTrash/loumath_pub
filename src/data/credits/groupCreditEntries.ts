import type { CreditEntry } from "./creditTypes";

/** What makes two entries the same source: where it comes from, who made it and under which licence. */
function sourceKey(entry: CreditEntry): string {
  return [entry.kind, entry.sourceLink, entry.author, entry.licence].join("|");
}

/**
 * One entry per source for the credits screen: the 72 OpenMoji files give a single "OpenMoji" line.
 * The registry keeps one entry per file (the check script needs it); only the screen is grouped.
 * The group shows the `groupName` of its first entry when it has one.
 */
export function groupCreditEntries(entries: readonly CreditEntry[]): CreditEntry[] {
  const groups = new Map<string, CreditEntry[]>();
  for (const entry of entries) {
    const key = sourceKey(entry);
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  }
  return [...groups.values()].map((group) => ({
    ...group[0],
    name: group[0].groupName ?? group[0].name,
    note: group.length > 1 ? (group[0].groupNote ?? "") : group[0].note,
  }));
}
