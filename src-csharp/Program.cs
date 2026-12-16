using Blades360.Services;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.UseUrls("http://127.0.0.1:5088");

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddHostedService<BackendLifetime>();
builder.Services.AddCors(options =>
{
    options.AddPolicy("BladesFrontend", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:1420",
                "tauri://localhost",
                "http://tauri.localhost"
            )
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("BladesFrontend");
app.UseAuthorization();
app.MapControllers();

app.Run();