
use serde::Serialize;
use sysinfo::{DiskKind, Disks};
use std::fs;
use std::path::Path;

#[derive(Serialize, Clone)]
pub struct DriveInfo {
    pub name: String,
    pub mount_point: String,
    pub total_space: u64,
    pub available_space: u64,
    pub used_space: u64,
    pub drive_type: String,
}

#[derive(Serialize, Clone)]
pub struct FileEntry {
    pub name: String,
    pub path: String,
    pub is_directory: bool,
    pub size: u64,
    pub extension: Option<String>,
}

#[derive(Serialize, Clone)]
pub struct DirectoryInfo {
    pub path: String,
    pub entries: Vec<FileEntry>,
}

#[cfg(target_os = "macos")]
fn should_ignore_drive(mount_point: &str) -> bool {
    let ignored = [
        "/System/Volumes/Data",
        "/System/Volumes/VM",
        "/System/Volumes/Preboot",
        "/System/Volumes/Update",
        "/System/Volumes/xarts",
        "/System/Volumes/iSCPreboot",
        "/System/Volumes/Hardware",
    ];

    ignored.iter().any(|path| {
        mount_point == *path
            || mount_point.starts_with(&format!("{}/", path))
    })
}

#[tauri::command]
pub fn get_drives() -> Result<Vec<DriveInfo>, String> {
    let disks = Disks::new_with_refreshed_list();

    let mut drives = Vec::new();

    for disk in disks.iter() {
        let mount_point = disk.mount_point()
            .to_string_lossy()
            .to_string();

        #[cfg(target_os = "macos")]
        if should_ignore_drive(&mount_point) {
            continue;
        }

        let total_space = disk.total_space();
        let available_space = disk.available_space();

        let used_space = total_space.saturating_sub(available_space);

        let drive_type = if disk.is_removable() {
            "Removable"
        } else {
            match disk.kind() {
                DiskKind::HDD => "HDD",
                DiskKind::SSD => "SSD",
                DiskKind::Unknown(_) => "Unknown",
            }
        };

        let disk_name = disk.name()
            .to_string_lossy()
            .to_string();

        drives.push(DriveInfo {
            name: if disk_name.is_empty() {
                mount_point.clone()
            } else {
                disk_name
            },
            mount_point,
            total_space,
            available_space,
            used_space,
            drive_type: drive_type.to_string(),
        });
    }

    drives.sort_by(|a, b| {
        a.name.to_lowercase().cmp(&b.name.to_lowercase())
    });

    Ok(drives)
}


#[tauri::command]
pub fn read_directory(
    path: String,
    extensions: Option<Vec<String>>,
) -> Result<Vec<FileEntry>, String> {

    let directory = Path::new(&path);

    if !directory.is_dir() {
        return Err("Invalid directory".to_string());
    }

    let entries = fs::read_dir(directory)
        .map_err(|e| e.to_string())?;

    let mut files = Vec::new();

    for entry in entries {
        let entry = match entry {
            Ok(entry) => entry,
            Err(_) => continue,
        };

        let metadata = match entry.metadata() {
            Ok(metadata) => metadata,
            Err(_) => continue,
        };

        let file_path = entry.path();
        let is_directory = metadata.is_dir();

        let extension = file_path.extension()
            .map(|ext| ext.to_string_lossy().to_lowercase());

        if !is_directory {
            if let Some(ref allowed) = extensions {
                let matches = extension.as_ref().is_some_and(|ext| {
                    allowed.iter().any(|allowed_ext| {
                        allowed_ext
                            .trim_start_matches('.')
                            .eq_ignore_ascii_case(ext)
                    })
                });

                if !matches {
                    continue;
                }
            }
        }

        files.push(FileEntry {
            name: entry.file_name()
                .to_string_lossy()
                .to_string(),

            path: file_path.to_string_lossy()
                .to_string(),

            is_directory,

            size: metadata.len(),

            extension,
        });
    }

    files.sort_by(|a, b| {
        b.is_directory.cmp(&a.is_directory)
            .then_with(|| {
                a.name.to_lowercase()
                    .cmp(&b.name.to_lowercase())
            })
    });

    Ok(files)
}
