using GamblingTracker.Models;
using System.Collections.Concurrent;
using System.Text;
using System.Linq;
using System;
using System.Collections.Generic;

namespace GamblingTracker.Services;

public class RoomService
{
    private readonly ConcurrentDictionary<string, Room> _rooms = new();
    
    public Room CreateRoom(string hostConnectionId, CreateRoomRequest request)
    {
        var roomCode = GenerateRoomCode();
        var room = new Room
        {
            Code = roomCode,
            HostConnectionId = hostConnectionId,
            MaxPlayers = request.MaxPlayers,
            PointSystem = request.PointSystem,
            PotAmount = request.PotAmount,
            Status = "waiting"
        };
        
        _rooms.TryAdd(roomCode, room);
        return room;
    }
    
    public Room? GetRoom(string roomCode)
    {
        _rooms.TryGetValue(roomCode, out var room);
        return room;
    }
    
    public bool RemoveRoom(string roomCode)
    {
        return _rooms.TryRemove(roomCode, out _);
    }
    
    public Player AddPlayer(string roomCode, string connectionId, string character, string name, bool isDummy)
    {
        var room = GetRoom(roomCode);
        if (room == null || room.Players.Count >= room.MaxPlayers)
            throw new InvalidOperationException("Room is full or does not exist");
        
        var player = new Player
        {
            Id = Guid.NewGuid().ToString(),
            ConnectionId = connectionId,
            Character = character,
            Name = name,
            IsDummy = isDummy,
            Total = 0,
            Spectating = false
        };
        
        room.Players.Add(player);
        return player;
    }
    
    public bool RemovePlayer(string roomCode, string playerId)
    {
        var room = GetRoom(roomCode);
        if (room == null) return false;
        
        var player = room.Players.FirstOrDefault(p => p.Id == playerId);
        if (player == null) return false;
        
        return room.Players.Remove(player);
    }
    
    public void UpdatePlayerSpectating(string roomCode, string playerId, bool spectating)
    {
        var room = GetRoom(roomCode);
        var player = room?.Players.FirstOrDefault(p => p.Id == playerId);
        if (player != null)
        {
            player.Spectating = spectating;
        }
    }
    
    public void UpdateRoomStatus(string roomCode, string status)
    {
        var room = GetRoom(roomCode);
        if (room != null)
        {
            room.Status = status;
        }
    }
    
    public void UpdatePotAmount(string roomCode, decimal amount)
    {
        var room = GetRoom(roomCode);
        if (room != null)
        {
            room.PotAmount = amount;
        }
    }
    
    public void PlaceBet(string roomCode, string playerId, decimal amount)
    {
        var room = GetRoom(roomCode);
        var player = room?.Players.FirstOrDefault(p => p.Id == playerId);
        if (player != null)
        {
            player.CurrentBet = amount;
        }
    }
    
    public void UpdatePlayerResult(string roomCode, string playerId, decimal amount)
    {
        var room = GetRoom(roomCode);
        var player = room?.Players.FirstOrDefault(p => p.Id == playerId);
        if (player != null)
        {
            player.RoundResult = (player.RoundResult ?? 0) + amount;
        }
    }
    
    public Player? GetPlayerByConnectionId(string roomCode, string connectionId)
    {
        var room = GetRoom(roomCode);
        return room?.Players.FirstOrDefault(p => p.ConnectionId == connectionId);
    }
    
    public string? GetRoomCodeByConnectionId(string connectionId)
    {
        return _rooms.FirstOrDefault(r => 
            r.Value.HostConnectionId == connectionId || 
            r.Value.Players.Any(p => p.ConnectionId == connectionId)
        ).Key;
    }
    
    private string GenerateRoomCode()
    {
        const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        var random = new Random();
        string code;
        
        do
        {
            code = new string(Enumerable.Repeat(chars, 4)
                .Select(s => s[random.Next(s.Length)]).ToArray());
        } while (_rooms.ContainsKey(code));
        
        return code;
    }
    
    public void CleanupOldRooms()
    {
        var expiredRooms = _rooms.Where(r => 
            (DateTime.UtcNow - r.Value.CreatedAt).TotalHours > 24
        ).Select(r => r.Key).ToList();
        
        foreach (var roomCode in expiredRooms)
        {
            _rooms.TryRemove(roomCode, out _);
        }
    }

        public void FinalizeRound(string roomCode)
    {
        var room = GetRoom(roomCode);
        if (room == null) return;
        
        room.CurrentRoundNumber++;
        
        // Create round history entry
        var roundHistory = new RoundHistory
        {
            RoundNumber = room.CurrentRoundNumber,
            Timestamp = DateTime.UtcNow,
            PointSystem = room.PointSystem,
            PotAmount = room.PointSystem == "pot" ? room.PotAmount : null
        };
        
        foreach (var player in room.Players.Where(p => !p.Spectating))
        {
            var change = player.RoundResult ?? 0;
            player.Total += change;
            
            roundHistory.Results.Add(new PlayerRoundResult
            {
                PlayerId = player.Id,
                PlayerName = player.Name,
                Character = player.Character,
                Change = change,
                TotalAfter = player.Total,
                IsWinner = change > 0,
                BetAmount = player.CurrentBet
            });
            
            player.LastResult = change > 0 ? "win" : change < 0 ? "lose" : null;
            player.RoundResult = null;
            player.CurrentBet = null;
        }
        
        room.RoundHistory.Add(roundHistory);
        room.Status = "waiting";
    }
    
    public List<PlayerStatistics> GetPlayerStatistics(string roomCode)
    {
        var room = GetRoom(roomCode);
        if (room == null) return new List<PlayerStatistics>();
        
        var stats = new Dictionary<string, PlayerStatistics>();
        
        foreach (var round in room.RoundHistory)
        {
            foreach (var result in round.Results)
            {
                if (!stats.ContainsKey(result.PlayerId))
                {
                    stats[result.PlayerId] = new PlayerStatistics
                    {
                        PlayerId = result.PlayerId,
                        PlayerName = result.PlayerName,
                        Character = result.Character
                    };
                }
                
                var playerStats = stats[result.PlayerId];
                playerStats.RoundsPlayed++;
                playerStats.TotalEarnings += result.Change;
                
                if (result.Change > 0)
                {
                    playerStats.Wins++;
                    if (result.Change > playerStats.BiggestWin)
                        playerStats.BiggestWin = result.Change;
                }
                else if (result.Change < 0)
                {
                    playerStats.Losses++;
                    if (result.Change < playerStats.BiggestLoss)
                        playerStats.BiggestLoss = result.Change;
                }
            }
        }
        
        // Calculate averages
        foreach (var stat in stats.Values)
        {
            stat.AverageChange = stat.RoundsPlayed > 0 
                ? stat.TotalEarnings / stat.RoundsPlayed 
                : 0;
        }
        
        return stats.Values.OrderByDescending(s => s.TotalEarnings).ToList();
    }
    
    public string ExportScoreboardToCsv(string roomCode)
    {
        var room = GetRoom(roomCode);
        if (room == null) return string.Empty;
        
        var csv = new StringBuilder();
        
        // Header
        csv.AppendLine("Game Summary");
        csv.AppendLine($"Room Code,{room.Code}");
        csv.AppendLine($"Point System,{room.PointSystem}");
        csv.AppendLine($"Total Rounds,{room.CurrentRoundNumber}");
        csv.AppendLine($"Date,{DateTime.UtcNow:yyyy-MM-dd HH:mm:ss}");
        csv.AppendLine();
        
        // Round-by-round results
        csv.AppendLine("Round History");
        csv.AppendLine("Round,Player,Character,Change,Total After,Bet Amount");
        
        foreach (var round in room.RoundHistory)
        {
            foreach (var result in round.Results)
            {
                csv.AppendLine($"{round.RoundNumber},{result.PlayerName},{result.Character},{result.Change},{result.TotalAfter},{result.BetAmount ?? 0}");
            }
        }
        
        csv.AppendLine();
        
        // Player statistics
        var stats = GetPlayerStatistics(roomCode);
        csv.AppendLine("Player Statistics");
        csv.AppendLine("Player,Character,Rounds Played,Wins,Losses,Win Rate %,Total Earnings,Biggest Win,Biggest Loss,Average Per Round");
        
        foreach (var stat in stats)
        {
            csv.AppendLine($"{stat.PlayerName},{stat.Character},{stat.RoundsPlayed},{stat.Wins},{stat.Losses},{stat.WinRate:F2},{stat.TotalEarnings},{stat.BiggestWin},{stat.BiggestLoss},{stat.AverageChange:F2}");
        }
        
        return csv.ToString();
    }
    
    public List<RoundHistory> GetRoundHistory(string roomCode)
    {
        var room = GetRoom(roomCode);
        return room?.RoundHistory ?? new List<RoundHistory>();
    }
}