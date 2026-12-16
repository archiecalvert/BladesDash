
import { spawnSync } from "node:child_process";
import path from "node:path";

const args = process.argv.slice(2);

const runtimeIdentifiers = {
    darwin: {
        arm64: "osx-arm64",
        x64: "osx-x64",
    },
    win32: {
        arm64: "win-arm64",
        x64: "win-x64",
    },
    linux: {
        arm64: "linux-arm64",
        x64: "linux-x64",
    },
};

const rid = runtimeIdentifiers[process.platform]?.[process.arch];

if (!rid) {
    throw new Error(
        `Unsupported platform: ${process.platform}-${process.arch}`
    );
}

const configuration = args.includes("build") ? "Release" : "Debug";

const project = path.resolve("src-csharp/Blades360.csproj");
const output = path.resolve("src-tauri/resources/backend");

console.log(`Building C# backend (${configuration}, ${rid})...`);

const backend = spawnSync(
    "dotnet",
    [
        "publish",
        project,
        "-c", configuration,
        "-r", rid,
        "--self-contained", "true",
        "-p:UseAppHost=true",
        "-o", output,
    ],
    { stdio: "inherit" }
);

if (backend.error) {
    throw backend.error;
}

if (backend.status !== 0) {
    process.exit(backend.status ?? 1);
}

console.log("Starting Tauri...");

const tauri = spawnSync("tauri", args, {
    stdio: "inherit",
    shell: process.platform === "win32",
});

if (tauri.error) {
    throw tauri.error;
}

process.exit(tauri.status ?? 1);
