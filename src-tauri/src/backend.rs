
use std::{
    io,
    path::PathBuf,
    process::{Child, Command, Stdio},
    sync::Mutex,
    thread,
    time::{Duration, Instant},
};

use tauri::{path::BaseDirectory, App, Manager};

pub struct BackendProcess {
    child: Mutex<Child>,
}

impl BackendProcess {
    pub fn start(app: &mut App) -> Result<(), Box<dyn std::error::Error>> {
        #[cfg(target_os = "windows")]
        let executable = "Blades360.exe";

        #[cfg(target_os = "macos")]
        let executable = "Blades360";

        #[cfg(target_os = "linux")]
        let executable = "Blades360";

        let backend_path = if cfg!(debug_assertions) {
            PathBuf::from(env!("CARGO_MANIFEST_DIR"))
                .join("resources")
                .join("backend")
                .join(executable)
        } else {
            app.path().resolve(
                format!("backend/{executable}"),
                BaseDirectory::Resource,
            )?
        };

        if !backend_path.is_file() {
            return Err(io::Error::new(
                io::ErrorKind::NotFound,
                format!(
                    "C# backend executable not found: {}",
                    backend_path.display()
                ),
            ).into());
        }

        let working_directory = backend_path.parent().unwrap();

        let child = Command::new(&backend_path)
            .current_dir(working_directory)
            .stdin(Stdio::piped())
            .stdout(Stdio::null())
            .stderr(Stdio::inherit())
            .spawn()?;

        app.manage(Self {
            child: Mutex::new(child),
        });

        Ok(())
    }

    pub fn shutdown(&self) {
        let Ok(mut child) = self.child.lock() else {
            return;
        };

        // Close stdin to signal the C# backend.
        drop(child.stdin.take());

        let deadline = Instant::now() + Duration::from_secs(2);

        loop {
            match child.try_wait() {
                Ok(Some(_)) => return,

                Ok(None) if Instant::now() < deadline => {
                    thread::sleep(Duration::from_millis(50));
                }

                _ => {
                    // Graceful shutdown failed: force termination.
                    let _ = child.kill();
                    let _ = child.wait();
                    return;
                }
            }
        }
    }
}
