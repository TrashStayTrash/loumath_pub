import { ref } from "vue";

/**
 * True once the parent answered the small multiplication on the settings page.
 * Shared by every parent-only action of the page; the page locks it again when it is left.
 */
export const isParentUnlocked = ref(false);
