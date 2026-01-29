using GamblingTracker.Models;
using GamblingTracker.Services;
using Microsoft.AspNetCore.SignalR;

namespace GamblingTracker.Hubs;

public class GameHub : Hub
{
    private readonly RoomService _roomService;
    
    public GameHub(RoomService roomService)
    {
        _roomService = roomService;
    }
    
    public async Task<Room> CreateRoom(CreateRoomRequest request)
    {
        var room = _roomService.CreateRoom(Context.ConnectionId, request);
        await Groups.AddToGroupAsync(Context.ConnectionId, room.Code);
        return room;
    }
    
    public async Task<GameState> JoinRoom(JoinRoomRequest request)
    {
        var room = _roomService.GetRoom(request.RoomCode);
        if (room == null)
            throw new HubException("Room not found");
        
        var player = _roomService.AddPlayer(
            request.RoomCode, 
            Context.ConnectionId, 
            request.Character, 
            request.Name, 
            false
        );
        
        await Groups.AddToGroupAsync(Context.ConnectionId, request.RoomCode);
        
        // Notify host and all players
        await Clients.Group(request.RoomCode).SendAsync("PlayerJoined", player);
        
        return new GameState { Room = room, Players = room.Players };
    }
    
    public async Task<Player> AddPlayer(AddPlayerRequest request)
    {
        var player = _roomService.AddPlayer(
            request.RoomCode,
            Context.ConnectionId,
            request.Character,
            request.Name,
            request.IsDummy
        );
        
        await Clients.Group(request.RoomCode).SendAsync("PlayerAdded", player);
        return player;
    }
    
    public async Task RemovePlayer(string roomCode, string playerId)
    {
        _roomService.RemovePlayer(roomCode, playerId);
        await Clients.Group(roomCode).SendAsync("PlayerRemoved", playerId);
    }
    
    public async Task UpdateSpectating(string roomCode, string playerId, bool spectating)
    {
        _roomService.UpdatePlayerSpectating(roomCode, playerId, spectating);
        await Clients.Group(roomCode).SendAsync("SpectatingUpdated", playerId, spectating);
    }
    
    public async Task StartRound(string roomCode, string status)
    {
        _roomService.UpdateRoomStatus(roomCode, status);
        
        var room = _roomService.GetRoom(roomCode);
        if (room != null)
        {
            await Clients.Group(roomCode).SendAsync("RoundStarted", status);
        }
    }
    
    public async Task UpdatePotAmount(string roomCode, decimal amount)
    {
        _roomService.UpdatePotAmount(roomCode, amount);
        await Clients.Group(roomCode).SendAsync("PotUpdated", amount);
    }
    
    public async Task PlaceBet(PlaceBetRequest request)
    {
        _roomService.PlaceBet(request.RoomCode, request.PlayerId, request.Amount);
        
        var room = _roomService.GetRoom(request.RoomCode);
        await Clients.Group(request.RoomCode).SendAsync("BetPlaced", request.PlayerId, request.Amount);
        
        // Check if all bets are placed
        var activePlayers = room?.Players.Where(p => !p.Spectating).ToList();
        var allBetsPlaced = activePlayers?.All(p => p.CurrentBet.HasValue) ?? false;
        
        if (allBetsPlaced)
        {
            await Clients.Group(request.RoomCode).SendAsync("AllBetsPlaced");
        }
    }
    
    public async Task UpdatePlayerResult(UpdateResultRequest request)
    {
        _roomService.UpdatePlayerResult(request.RoomCode, request.PlayerId, request.Amount);
        await Clients.Group(request.RoomCode).SendAsync("ResultUpdated", request.PlayerId, request.Amount);
    }
    
    public async Task FinalizeRound(string roomCode)
    {
        _roomService.FinalizeRound(roomCode);
        
        var room = _roomService.GetRoom(roomCode);
        if (room != null)
        {
            await Clients.Group(roomCode).SendAsync("RoundFinalized", room.Players);
        }
    }

    public async Task<List<PlayerStatistics>> GetPlayerStatistics(string roomCode)
    {
        return _roomService.GetPlayerStatistics(roomCode);
    }
    
    public async Task<List<RoundHistory>> GetRoundHistory(string roomCode)
    {
        return _roomService.GetRoundHistory(roomCode);
    }
    
    public async Task<string> ExportScoreboard(string roomCode)
    {
        return _roomService.ExportScoreboardToCsv(roomCode);
    }
    
    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var roomCode = _roomService.GetRoomCodeByConnectionId(Context.ConnectionId);
        if (roomCode != null)
        {
            var room = _roomService.GetRoom(roomCode);
            if (room != null)
            {
                // If host disconnects, notify everyone and close room
                if (room.HostConnectionId == Context.ConnectionId)
                {
                    await Clients.Group(roomCode).SendAsync("HostDisconnected");
                    _roomService.RemoveRoom(roomCode);
                }
                else
                {
                    // Remove player and notify
                    var player = _roomService.GetPlayerByConnectionId(roomCode, Context.ConnectionId);
                    if (player != null && !player.IsDummy)
                    {
                        _roomService.RemovePlayer(roomCode, player.Id);
                        await Clients.Group(roomCode).SendAsync("PlayerRemoved", player.Id);
                    }
                }
            }
        }
        
        await base.OnDisconnectedAsync(exception);
    }
}