// Models/Player.cs
namespace GamblingTracker.Models;

public class Player
{
    public string Id { get; set; } = string.Empty;
    public string ConnectionId { get; set; } = string.Empty;
    public string Character { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public decimal Total { get; set; }
    public bool Spectating { get; set; }
    public string? LastResult { get; set; }
    public bool IsDummy { get; set; }
    public decimal? CurrentBet { get; set; }
    public decimal? RoundResult { get; set; }
}

