public class RoundHistory
{
    public int RoundNumber { get; set; }
    public DateTime Timestamp { get; set; }
    public List<PlayerRoundResult> Results { get; set; } = new();
    public string PointSystem { get; set; } = string.Empty;
    public decimal? PotAmount { get; set; }
}

public class PlayerRoundResult
{
    public string PlayerId { get; set; } = string.Empty;
    public string PlayerName { get; set; } = string.Empty;
    public string Character { get; set; } = string.Empty;
    public decimal Change { get; set; }
    public decimal TotalAfter { get; set; }
    public bool IsWinner { get; set; }
    public decimal? BetAmount { get; set; }
}

public class PlayerStatistics
{
    public string PlayerId { get; set; } = string.Empty;
    public string PlayerName { get; set; } = string.Empty;
    public string Character { get; set; } = string.Empty;
    public int RoundsPlayed { get; set; }
    public int Wins { get; set; }
    public int Losses { get; set; }
    public decimal TotalEarnings { get; set; }
    public decimal BiggestWin { get; set; }
    public decimal BiggestLoss { get; set; }
    public decimal AverageChange { get; set; }
    public double WinRate => RoundsPlayed > 0 ? (double)Wins / RoundsPlayed * 100 : 0;
}