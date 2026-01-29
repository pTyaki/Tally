// Models/GameState.cs
namespace GamblingTracker.Models;

public class GameState
{
    public Room Room { get; set; } = new();
    public List<Player> Players { get; set; } = new();
}

public class CreateRoomRequest
{
    public int MaxPlayers { get; set; }
    public string PointSystem { get; set; } = string.Empty;
    public decimal PotAmount { get; set; }
}

public class JoinRoomRequest
{
    public string RoomCode { get; set; } = string.Empty;
    public string Character { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
}

public class AddPlayerRequest
{
    public string RoomCode { get; set; } = string.Empty;
    public string Character { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsDummy { get; set; }
}

public class UpdateResultRequest
{
    public string RoomCode { get; set; } = string.Empty;
    public string PlayerId { get; set; } = string.Empty;
    public decimal Amount { get; set; }
}

public class PlaceBetRequest
{
    public string RoomCode { get; set; } = string.Empty;
    public string PlayerId { get; set; } = string.Empty;
    public decimal Amount { get; set; }
}