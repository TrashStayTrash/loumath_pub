<script setup lang="ts">
import CreditsEntryRow from "../components/CreditsEntryRow.vue";
import CreditsHeader from "../components/CreditsHeader.vue";
import CreditsSection from "../components/CreditsSection.vue";
import { creditEntries } from "../data/credits/creditEntries";
import { groupCreditEntries } from "../data/credits/groupCreditEntries";
import type { CreditKind } from "../data/credits/creditTypes";
import { readText } from "../helpers/readText";

const sectionKinds: readonly { kind: CreditKind; color: string }[] = [
  { kind: "font", color: "primary" },
  { kind: "sound", color: "lettres" },
  { kind: "image", color: "secondary" },
  { kind: "data", color: "nombres" },
  { kind: "library", color: "primary" },
];

const sections = sectionKinds
  .map(({ kind, color }) => ({ kind, color, entries: groupCreditEntries(creditEntries.filter((entry) => entry.kind === kind)) }))
  .filter((section) => section.entries.length > 0);
</script>

<template>
  <div id="credits-view">
    <CreditsHeader />
    <v-main>
      <v-container fluid class="pa-4 pa-sm-8">
        <h1 class="text-h3 font-weight-bold text-ink">{{ readText("credits.title") }}</h1>
        <p class="text-body-1 text-ink-soft intro">{{ readText("credits.intro") }}</p>
        <div id="credits-content">
          <p v-if="sections.length === 0" id="credits-empty" class="text-body-1 text-ink-soft mt-8">{{ readText("credits.empty") }}</p>
          <CreditsSection v-for="section in sections" :id="`credits-section-${section.kind}`" :key="section.kind" :title="readText(`credits.section.${section.kind}`)" :title-color="section.color">
            <CreditsEntryRow v-for="entry in section.entries" :key="entry.name" :name="entry.name" :source-link="entry.sourceLink" :description="entry.author" :detail="entry.note" :licence="entry.licence" :status="entry.status" />
          </CreditsSection>
        </div>
      </v-container>
    </v-main>
  </div>
</template>

<style scoped>
.intro { max-width: 720px; }
</style>
