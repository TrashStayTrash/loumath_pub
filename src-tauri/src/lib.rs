// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
mod app_control;
mod enums;
mod schema;
mod business;
mod commands;
mod models;
mod db;
mod error;
mod game_series;
mod settings;
mod state;
mod stats;
mod storage;
mod students;
mod updater;
mod word_lists;

pub use state::AppState;

use std::sync::Mutex;

use tauri::Manager;
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default().plugin(tauri_plugin_opener::init());
    #[cfg(not(any(target_os = "android", target_os = "ios")))]
    let builder = builder.plugin(tauri_plugin_updater::Builder::new().build());
    builder
        .manage(updater::pending_update::PendingUpdate::default())
        .manage(game_series::exercise_timer_state::ExerciseTimerState::default())
        .setup(|app| {
            let folder = app.path().app_data_dir()?;
            std::fs::create_dir_all(&folder)?;
            let conn = storage::database::open_database(&folder.join("app.db"))?;
            app.manage(AppState { db: Mutex::new(conn) });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            app_control::quit_app::quit_app,
            stats::get_subject_summaries::get_subject_summaries,
            stats::courage_stars::add_courage_star,
            stats::get_subject_games::get_subject_games,
            settings::get_student_settings::get_student_settings,
            game_series::start_game_series::start_game_series,
            game_series::record_exercise::record_exercise,
            game_series::finish_game_series::finish_game_series,
            game_series::restart_game_series::restart_game_series,
            game_series::list_failed_exercises::list_failed_exercises,
            game_series::clear_failed_exercises::clear_failed_exercises,
            game_series::start_exercise_timer::start_exercise_timer,
            game_series::cancel_exercise_timer::cancel_exercise_timer,
            settings::save_student_settings::save_student_settings,
            settings::get_default_student_settings::get_default_student_settings,
            students::list_students::list_students,
            students::create_student::create_student,
            students::update_student::update_student,
            students::delete_student::delete_student,
            word_lists::list_word_lists::list_word_lists,
            word_lists::create_word_list::create_word_list,
            word_lists::rename_word_list::rename_word_list,
            word_lists::save_word_list_words::save_word_list_words,
            word_lists::delete_word_list::delete_word_list,
            word_lists::set_primary_word_list::set_primary_word_list,
            updater::check_update::check_for_update,
            updater::download_update::download_update,
            updater::cancel_update_download::cancel_update_download,
            updater::install_update::install_update_and_restart,
            // sqlite-forge:begin
            commands::generated::couronne::couronne_get,
            commands::generated::couronne::couronne_list,
            commands::generated::couronne::couronne_get_dto,
            commands::generated::couronne::couronne_list_dtos,
            commands::generated::couronne::couronne_search,
            commands::generated::couronne::couronne_create,
            commands::generated::couronne::couronne_update,
            commands::generated::couronne::couronne_delete,
            commands::generated::enfant::enfant_get,
            commands::generated::enfant::enfant_list,
            commands::generated::enfant::enfant_get_dto,
            commands::generated::enfant::enfant_list_dtos,
            commands::generated::enfant::enfant_search,
            commands::generated::enfant::enfant_create,
            commands::generated::enfant::enfant_update,
            commands::generated::enfant::enfant_delete,
            commands::generated::jeu::jeu_get,
            commands::generated::jeu::jeu_list,
            commands::generated::jeu::jeu_get_dto,
            commands::generated::jeu::jeu_list_dtos,
            commands::generated::jeu::jeu_search,
            commands::generated::jeu::jeu_create,
            commands::generated::jeu::jeu_update,
            commands::generated::jeu::jeu_delete,
            commands::generated::liste_dictee::liste_dictee_get,
            commands::generated::liste_dictee::liste_dictee_list,
            commands::generated::liste_dictee::liste_dictee_get_dto,
            commands::generated::liste_dictee::liste_dictee_list_dtos,
            commands::generated::liste_dictee::liste_dictee_search,
            commands::generated::liste_dictee::liste_dictee_create,
            commands::generated::liste_dictee::liste_dictee_update,
            commands::generated::liste_dictee::liste_dictee_delete,
            commands::generated::liste_dictee::liste_dictee_get_by_annee_etude_and_nom,
            commands::generated::mot_dictee::mot_dictee_get,
            commands::generated::mot_dictee::mot_dictee_list,
            commands::generated::mot_dictee::mot_dictee_get_dto,
            commands::generated::mot_dictee::mot_dictee_list_dtos,
            commands::generated::mot_dictee::mot_dictee_search,
            commands::generated::mot_dictee::mot_dictee_create,
            commands::generated::mot_dictee::mot_dictee_update,
            commands::generated::mot_dictee::mot_dictee_delete,
            commands::generated::parametre::parametre_get,
            commands::generated::parametre::parametre_list,
            commands::generated::parametre::parametre_get_dto,
            commands::generated::parametre::parametre_list_dtos,
            commands::generated::parametre::parametre_search,
            commands::generated::parametre::parametre_create,
            commands::generated::parametre::parametre_update,
            commands::generated::parametre::parametre_delete,
            commands::generated::parametre::parametre_get_by_enfant_id_and_cle,
            commands::generated::progression::progression_get,
            commands::generated::progression::progression_list,
            commands::generated::progression::progression_get_dto,
            commands::generated::progression::progression_list_dtos,
            commands::generated::progression::progression_search,
            commands::generated::progression::progression_create,
            commands::generated::progression::progression_update,
            commands::generated::progression::progression_delete,
            commands::generated::progression::progression_get_by_enfant_id_and_jeu_id,
            commands::generated::reponse::reponse_get,
            commands::generated::reponse::reponse_list,
            commands::generated::reponse::reponse_get_dto,
            commands::generated::reponse::reponse_list_dtos,
            commands::generated::reponse::reponse_search,
            commands::generated::reponse::reponse_create,
            commands::generated::reponse::reponse_update,
            commands::generated::reponse::reponse_delete,
            // sqlite-forge:end
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
