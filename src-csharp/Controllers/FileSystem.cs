
using Blades360.Models.Filesystem;
using Microsoft.AspNetCore.Mvc;

namespace Blades360.Controllers;

[ApiController]
[Route("filesystem")]
public class FileSystem : ControllerBase
{
    private static readonly string[] IgnoredMacVolumes =
    [
        "/System/Volumes/Data",
        "/System/Volumes/VM",
        "/System/Volumes/Preboot",
        "/System/Volumes/Update",
        "/System/Volumes/xarts",
        "/System/Volumes/iSCPreboot",
        "/System/Volumes/Hardware"
    ];
    
    [HttpGet("drives")]
    public IActionResult GetDrives()
    {
        var drives = new List<DriveData>();

        if (OperatingSystem.IsWindows() || OperatingSystem.IsLinux())
        {
            foreach (var drive in DriveInfo.GetDrives())
            {
                if (!drive.IsReady)
                    continue;

                var totalSpace = (ulong)drive.TotalSize;
                var availableSpace = (ulong)drive.AvailableFreeSpace;

                drives.Add(new DriveData
                {
                    Name = drive.VolumeLabel,
                    MountPoint = drive.Name,
                    TotalSpace = totalSpace,
                    AvailableSpace = availableSpace,
                    UsedSpace = totalSpace - availableSpace,
                    DriveType = drive.DriveType == DriveType.Removable
                        ? "Removable"
                        : "Unknown"
                });
            }
        }
        else if (OperatingSystem.IsMacOS())
        {
            const string volumesPath = "/Volumes";

            if (!Directory.Exists(volumesPath))
                return Ok(drives);

            foreach (var mountPoint in Directory.GetDirectories(volumesPath))
            {
                var name = Path.GetFileName(mountPoint);

                try
                {
                    var drive = new DriveInfo(mountPoint);

                    if (!drive.IsReady)
                        continue;

                    var totalSpace = (ulong)drive.TotalSize;
                    var availableSpace = (ulong)drive.AvailableFreeSpace;

                    drives.Add(new DriveData
                    {
                        Name = name,
                        MountPoint = mountPoint,
                        TotalSpace = totalSpace,
                        AvailableSpace = availableSpace,
                        UsedSpace = totalSpace - availableSpace,
                        DriveType = "Unknown"
                    });
                }
                catch (IOException)
                {
                    continue;
                }
                catch (UnauthorizedAccessException)
                {
                    continue;
                }
            }
        }

        return Ok(drives
            .OrderBy(d => d.Name, StringComparer.OrdinalIgnoreCase)
            .ToArray());
    }


    [HttpGet]
    public IActionResult ReadDirectory([FromQuery] string path, [FromQuery] string[]? extensions = null)
    {
        if (!Directory.Exists(path)) return BadRequest("Invalid directory");

        var allowedExtensions = extensions?
            .Select(extension => extension.TrimStart('.'))
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        var files = new List<FileEntry>();

        foreach (var entry in Directory.EnumerateFileSystemEntries(path))
        {
            try
            {
                var attributes = System.IO.File.GetAttributes(entry);
                var isDirectory = attributes.HasFlag(FileAttributes.Directory);

                string? extension = System.IO.Path.GetExtension(entry).TrimStart('.').ToLowerInvariant();
                if (string.IsNullOrWhiteSpace(extension)) extension = null;

                if (!isDirectory && allowedExtensions != null && !allowedExtensions.Contains(extension))
                {
                    continue;
                }

                var size = isDirectory ? 0UL : (ulong)new FileInfo(entry).Length;

                files.Add(new FileEntry
                {
                    Name = System.IO.Path.GetFileName(entry),
                    Path = entry,
                    IsDirectory = isDirectory,
                    Size = size,
                    Extension = extension
                });
            }
            catch (IOException)
            {
                continue;
            }
            catch (UnauthorizedAccessException)
            {
                continue;
            }
        }

        var sortedFiles = files
            .OrderByDescending(file => file.IsDirectory)
            .ThenBy(file => file.Name, StringComparer.OrdinalIgnoreCase)
            .ToArray();

        return Ok(sortedFiles);
    }

    private static string GetDriveName(DriveInfo drive)
    {
        return string.IsNullOrWhiteSpace(drive.VolumeLabel) ? drive.Name : drive.VolumeLabel;
    }

    private static string GetDriveType(DriveInfo drive)
    {
        if (drive.DriveType == DriveType.Removable)
            return "Removable";

        return "Unknown";
    }

    private static bool ShouldIgnoreDrive(string mountPoint)
    {
        return IgnoredMacVolumes.Any(path =>
            mountPoint == path ||
            mountPoint.StartsWith(
                path + "/",
                StringComparison.Ordinal));
    }
}
