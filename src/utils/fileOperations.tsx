import { invoke } from "@tauri-apps/api/core";

export const ExecutableExtentions = [
    "app",
    "exe",
] 

export interface DriveInfo {
    name: string;
    mount_point: string;
    total_space: number;
    available_space: number;
    used_space: number;
    drive_type: string;
}

export interface FileEntry {
    name: string;
    path: string;
    is_directory: boolean;
    size: number;
    extension: string | null;
}

export async function getDrives(): Promise<DriveInfo[]> {
    return await invoke<DriveInfo[]>("get_drives");
}

export async function readDirectory(
    path: string,
    extensions?: string[]
): Promise<FileEntry[]> {
    return await invoke<FileEntry[]>("read_directory", {
        path,
        extensions: extensions ?? null
    });
}