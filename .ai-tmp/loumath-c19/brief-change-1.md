# Brief change 1 (user decision, overrides Part 2 UI flow and Law 25 decision in brief.md)

The user decided (asked directly, answered in the main session):
- The update button appears on the `/parametres` page ONLY if an update is available. So the page checks for an update by itself when `/parametres` opens (never at app startup, never on other pages).
- The version check therefore contacts GitHub BEFORE the checkbox. This replaces the earlier rule "no network before consent". The user knowingly accepted it. Report this plainly in review.md under "Not respected / risks" (Law 25: the device IP reaches GitHub at the check, before consent).
- Clicking the button opens a prompt window (dialog) with the components from brief.md:
  - the consent checkbox, which must be ticked EVERY time (never stored), reset whenever the dialog closes;
  - « Mettre à jour », disabled until the checkbox is ticked, and « Plus tard » (closes the dialog and resets the checkbox);
  - after « Mettre à jour »: « Téléchargement en cours… », progress bar with percentage (indeterminate if totalBytes is null) and « Annuler »; then « Installation en cours. LouMath va redémarrer. »; error card with « Réessayer » and « Plus tard ».
- Page states on `/parametres` section « Mises à jour »: while checking, a small discreet spinner with « Recherche de mises à jour… »; update available: the button, labelled « Mise à jour disponible (version X) »; up to date: discreet line « LouMath est à jour. »; check failed: discreet line « Impossible de vérifier les mises à jour pour le moment. » (explicit error state, no silent catch). No « Chercher une mise à jour » button anymore.
- Checkbox sentence, exact new wording (the check already happened): « Je suis un parent ou un enseignant. Je comprends que, pour vérifier la présence d’une mise à jour et la télécharger, l’adresse IP de cet appareil est transmise à GitHub, dont les serveurs peuvent se trouver hors du Canada. Aucune donnée sur les élèves n’est envoyée. Je peux dire « Plus tard » sans rien perdre. »
- All texts in `src/locales/fr.ts`. Backend part unchanged: still no automatic check at startup (the check command is called only by the settings page).
