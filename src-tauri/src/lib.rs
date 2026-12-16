
mod audio;
mod input;
mod filebrowser;
mod backend;

use crate::input::init_controller_listener;
use std::process::Command;
use tauri::{Manager, RunEvent};

use filebrowser::{
    get_drives,
    read_directory,
};

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
fn launch_app(location: &str) {
    Command::new("open")
        .arg(location)
        .output()
        .expect("failed to launch application");
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .setup(|app| {
            let handle = app.handle().clone();

            init_controller_listener(handle.clone());

            app.manage(audio::AudioManager::new(handle));

            backend::BackendProcess::start(app)?;

            Ok(())
        })
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            launch_app,
            audio::play_audio,
            get_drives,
            read_directory,
        ])
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

    app.run(|app_handle, event| {
        if let RunEvent::Exit = event {
            if let Some(backend) =
                app_handle.try_state::<backend::BackendProcess>()
            {
                backend.shutdown();
            }
        }
    });
}
