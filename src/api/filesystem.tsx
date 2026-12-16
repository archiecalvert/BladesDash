import { DriveInfo, FileEntry } from "../models/filesystem";
import { BACKEND_URL } from "../utils/constants";

export async function getDrives(): Promise<DriveInfo[]> {
    const res = await fetch(`${BACKEND_URL}/filesystem/drives`, {
        method: "GET"
    })

    return res.json();
}

export async function readDirectory(path: string, extensions?: string[]): Promise<FileEntry[]> {
    const paramsObj = {
        path,
        extensions: extensions?.join(",") ?? ""
    }

    const params = new URLSearchParams(paramsObj)
    const res = await fetch(`${BACKEND_URL}/filesystem?${params}`)

    return res.json();
}