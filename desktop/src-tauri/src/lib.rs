use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

#[cfg(target_os = "linux")]
mod linux_desktop;

const SAVE_FILE: &str = "savegame.json";

fn save_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|err| format!("Could not resolve app data directory: {err}"))?;
    fs::create_dir_all(&dir)
        .map_err(|err| format!("Could not create app data directory: {err}"))?;
    Ok(dir.join(SAVE_FILE))
}

#[tauri::command]
fn has_save(app: AppHandle) -> Result<bool, String> {
    Ok(save_path(&app)?.is_file())
}

#[tauri::command]
fn load_save(app: AppHandle) -> Result<Option<String>, String> {
    let path = save_path(&app)?;
    if !path.is_file() {
        return Ok(None);
    }
    fs::read_to_string(&path)
        .map(Some)
        .map_err(|err| format!("Could not read saved game: {err}"))
}

#[tauri::command]
fn save_game(app: AppHandle, data: String) -> Result<String, String> {
    let value: serde_json::Value =
        serde_json::from_str(&data).map_err(|err| format!("Invalid save data: {err}"))?;
    let pretty = serde_json::to_string_pretty(&value)
        .map_err(|err| format!("Could not serialize saved game: {err}"))?;
    let path = save_path(&app)?;
    fs::write(&path, pretty).map_err(|err| format!("Could not write saved game: {err}"))?;
    Ok(path.to_string_lossy().into_owned())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(target_os = "linux")]
    linux_desktop::prepare();

    let builder = tauri::Builder::default();
    #[cfg(target_os = "linux")]
    let builder = builder.setup(|_| {
        linux_desktop::style_option_menus()?;
        Ok(())
    });

    builder
        .invoke_handler(tauri::generate_handler![has_save, load_save, save_game])
        .run(tauri::generate_context!())
        .expect("error while running Connect Four");
}
