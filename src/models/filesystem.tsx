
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

export const ExecutableExtentions = [
    "app",
    "exe",
] 
