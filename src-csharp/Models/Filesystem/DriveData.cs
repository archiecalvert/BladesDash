using System.Text.Json.Serialization;

namespace Blades360.Models.Filesystem;

public class DriveData
{
    [JsonPropertyName("name")]
    public string Name { get; set; } = "";

    [JsonPropertyName("mount_point")]
    public string MountPoint { get; set; } = "";

    [JsonPropertyName("total_space")]
    public ulong TotalSpace { get; set; }

    [JsonPropertyName("available_space")]
    public ulong AvailableSpace { get; set; }

    [JsonPropertyName("used_space")]
    public ulong UsedSpace { get; set; }

    [JsonPropertyName("drive_type")]
    public string DriveType { get; set; } = "";
}