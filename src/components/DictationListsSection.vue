<script setup lang="ts">
import { watch } from "vue";
import { useDictationListsEditor } from "../composables/useDictationListsEditor";
import { readText } from "../helpers/readText";
import type { WordList } from "../types/wordLists";
import DictationListDialog from "./DictationListDialog.vue";
import DictationListRow from "./DictationListRow.vue";

const props = defineProps<{ yearLabel: string; studyYear: number }>();

const editor = useDictationListsEditor();
const {
  lists, isLoading, hasError, isDialogOpen, isDeleteOpen, isSavedShown, actionError,
  errorMessages, deletedList, draftName, draftWords, dialogTitle,
} = editor;

watch(() => props.studyYear, (year) => editor.load(year), { immediate: true });

function listTitle(list: WordList): string {
  return readText("dictationLists.listName", { year: props.yearLabel, name: list.name });
}
</script>

<template>
  <section id="settings-dictation-lists" class="mt-8">
    <h2 class="section-title">{{ readText("dictationLists.title") }}</h2>
    <p class="text-h6 font-weight-bold mb-1">{{ readText("dictationLists.header", { year: props.yearLabel }) }}</p>
    <p class="text-body-1 text-ink-soft mb-4">{{ readText("dictationLists.help") }}</p>
    <v-progress-linear v-if="isLoading" id="dictation-lists-loading" indeterminate color="primary" class="my-4" />
    <v-alert v-else-if="hasError" id="dictation-lists-error" type="error" variant="tonal" class="mb-4">
      {{ readText("dictationLists.loadError") }}
      <template #append><v-btn variant="text" @click="editor.load(props.studyYear)">{{ readText("dictationLists.retry") }}</v-btn></template>
    </v-alert>
    <template v-else>
      <v-alert v-if="actionError" id="dictation-lists-action-error" type="error" variant="tonal" class="mb-4">{{ readText("dictationLists.saveError") }} {{ actionError }}</v-alert>
      <v-alert v-if="lists.length === 0" id="dictation-lists-empty" type="info" variant="tonal" class="mb-4">{{ readText("dictationLists.empty") }}</v-alert>
      <div id="dictation-lists-slot" class="list-grid">
        <DictationListRow
          v-for="list in lists"
          :id="`dictation-list-${list.id}`"
          :key="list.id"
          :title="listTitle(list)"
          :word-count="list.words.length"
          :is-primary="list.isPrimary"
          @choose-primary="editor.choosePrimary(list.id)"
          @rename="editor.openDialog(list)"
          @edit-words="editor.openDialog(list)"
          @remove="editor.askDelete(list)"
        />
      </div>
    </template>
    <v-btn id="dictation-list-new" class="mt-4" color="primary" variant="flat" size="x-large" rounded="lg" prepend-icon="mdi-plus" @click="editor.openDialog(null)">{{ readText("dictationLists.new") }}</v-btn>
    <DictationListDialog v-model:open="isDialogOpen" v-model:name="draftName" v-model:words-text="draftWords" :title="dialogTitle" :error-messages="errorMessages" @cancel="editor.closeDialog()" @save="editor.saveDialog(props.studyYear)" />
    <v-dialog v-model="isDeleteOpen" max-width="480">
      <v-card id="dictation-list-delete-dialog" rounded="xl" class="pa-2">
        <v-card-title class="text-h5 font-weight-bold">{{ readText("dictationLists.deleteDialog.title") }}</v-card-title>
        <v-card-text>
          <p>{{ readText("dictationLists.deleteDialog.body", { name: deletedList === null ? "" : listTitle(deletedList) }) }}</p>
          <p v-if="deletedList?.isPrimary" class="mt-2">{{ readText("dictationLists.deleteDialog.primaryNote") }}</p>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn id="dictation-list-delete-cancel" variant="text" size="x-large" rounded="lg" @click="editor.cancelDelete()">{{ readText("dictationLists.deleteDialog.cancel") }}</v-btn>
          <v-btn id="dictation-list-delete-confirm" variant="flat" color="error" size="x-large" rounded="lg" @click="editor.confirmDelete()">{{ readText("dictationLists.deleteDialog.confirm") }}</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-snackbar v-model="isSavedShown" color="success" timeout="3000">{{ readText("dictationLists.saved") }}</v-snackbar>
  </section>
</template>

<style scoped>
.section-title { font-family: "Fredoka Variable", sans-serif; font-size: 1.75rem; color: rgb(var(--v-theme-primary)); margin-bottom: 16px; }
.list-grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr)); }
</style>
