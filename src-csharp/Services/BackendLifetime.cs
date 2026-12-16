
using Microsoft.Extensions.Hosting;

namespace Blades360.Services;

/**
 * <summary>
 * Responsible for checking that the Rust Backend is still running.
 * If not, then this program must cancel to free the port.
 * </summary>
 */
public sealed class BackendLifetime(IHostApplicationLifetime lifetime) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        try
        {
            var input = Console.OpenStandardInput();
            var buffer = new byte[1];

            while (await input.ReadAsync(buffer.AsMemory(), stoppingToken) != 0) { }
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            return;
        }
        catch
        {
            // Treat a broken pipe as parent termination.
        }

        if (!stoppingToken.IsCancellationRequested)
            lifetime.StopApplication();
    }
}