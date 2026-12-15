// Applyn Cloud sets ASPNETCORE_HTTP_PORTS, so the app listens on the right port
var app = WebApplication.CreateBuilder(args).Build();
app.MapGet("/", () => Results.Content(
    "<h1>.NET is running</h1><p>Edit Program.cs and push: Applyn Cloud deploys it.</p>", "text/html"));
app.MapGet("/health", () => new { ok = true });
app.Run();
