use tauri::AppHandle;

/// Closes the app (the "Quitter" choice of the settings menu).
#[tauri::command]
pub fn quit_app(app: AppHandle) {
    app.exit(0);
}
