namespace GamblingTracker.Models;

public class Room
{
    public string Code { get; set; } = string.Empty;
    public string HostConnectionId { get; set; } = string.Empty;
    public int MaxPlayers { get; set; }
    public string PointSystem { get; set; } = string.Empty;
    public decimal PotAmount { get; set; }
    public string Status { get; set; } = "waiting"; // waiting, betting, playing
    public List<Player> Players { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<RoundHistory> RoundHistory { get; set; } = new();
    public int CurrentRoundNumber { get; set; } = 0;
}
