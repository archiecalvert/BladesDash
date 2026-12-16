using Microsoft.AspNetCore.Mvc;

namespace Blades360.Controllers;

[ApiController]
[Route("filesystem")]
public class FileSystem : ControllerBase
{
    [HttpPost]
    public IActionResult GetFileDirectoryContent(string path)
    {
        string[] files = Directory.GetDirectories(path);
        return Ok(files);
    }

    [HttpGet("drives")]
    public IActionResult GetDrives()
    {
        string[] drives = [];
        if (OperatingSystem.IsWindows())
        {
            drives = DriveInfo.GetDrives()
                .Select(d => d.Name)
                .ToArray();
        }
        else if (OperatingSystem.IsLinux())
        {
            
        }
        else if (OperatingSystem.IsMacOS())
        {
            drives = Directory.GetDirectories("/Volumes")
                //.Where(path => !Path.GetFileName(path).StartsWith("."))
                .Select(path => Path.GetFileName(path))
                .ToArray();
        }
        
        return Ok(drives);
    }
}