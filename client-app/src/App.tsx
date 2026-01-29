import React, { useState, useEffect, useRef } from 'react';
import * as signalR from '@microsoft/signalr';
import Tally from './Tally';
import { Users, Plus, Play, Check, Trophy, DollarSign, Eye, X, Edit2, BarChart3 } from 'lucide-react'

// Kawaii Characters
const characters = [
  { id: 'yorkie', name: 'Black Maltese Yorkie', color: '#2C2C2C', icon: '🐕' },
  { id: 'cat', name: 'Pink Cat', color: '#FFB6C1', icon: '🐱' },
  { id: 'bear', name: 'Brown Bear', color: '#8B4513', icon: '🐻' },
  { id: 'panda', name: 'Panda', color: '#000000', icon: '🐼' },
  { id: 'fox', name: 'Orange Fox', color: '#FF6347', icon: '🦊' },
  { id: 'bunny', name: 'White Bunny', color: '#F5F5F5', icon: '🐰' },
  { id: 'penguin', name: 'Penguin', color: '#4169E1', icon: '🐧' },
  { id: 'koala', name: 'Koala', color: '#808080', icon: '🐨' },
  { id: 'pig', name: 'Pink Pig', color: '#FFC0CB', icon: '🐷' },
  { id: 'frog', name: 'Green Frog', color: '#90EE90', icon: '🐸' },
  { id: 'chick', name: 'Yellow Chick', color: '#FFD700', icon: '🐤' },
  { id: 'monkey', name: 'Monkey', color: '#CD853F', icon: '🐵' },
  { id: 'tiger', name: 'Tiger', color: '#FF8C00', icon: '🐯' },
  { id: 'dragon', name: 'Dragon', color: '#9370DB', icon: '🐲' },
  { id: 'unicorn', name: 'Unicorn', color: '#FF69B4', icon: '🦄' }
];

const LandingPage = ({ onCreateRoom, onJoinRoom }) => {
  const [joining, setJoining] = useState(false);
  const [roomCode, setRoomCode] = useState('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
        <h1 className="text-4xl font-bold text-center mb-2 text-gray-800">Game Tracker</h1>
        <p className="text-center text-gray-600 mb-8">Track your local game scores</p>
        
        {!joining ? (
          <div className="space-y-4">
            <button
              onClick={onCreateRoom}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all flex items-center justify-center gap-2"
            >
              <Plus size={24} />
              Create Room
            </button>
            <button
              onClick={() => setJoining(true)}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all flex items-center justify-center gap-2"
            >
              <Users size={24} />
              Join Room
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Enter 4-digit room code"
              maxLength={4}
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-center text-2xl font-bold tracking-widest uppercase"
            />
            <button
              onClick={() => roomCode.length === 4 && onJoinRoom(roomCode)}
              disabled={roomCode.length !== 4}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Join Game
            </button>
            <button
              onClick={() => setJoining(false)}
              className="w-full text-gray-600 py-2 hover:text-gray-800"
            >
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const CreateRoomPage = ({ onRoomCreated }) => {
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [pointSystem, setPointSystem] = useState('custom');
  const [potAmount, setPotAmount] = useState(10);

  const handleCreate = () => {
    onRoomCreated({
      maxPlayers,
      pointSystem,
      potAmount
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full">
        <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">Create Room</h2>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Max Players: {maxPlayers}</label>
            <input
              type="range"
              min="2"
              max="15"
              value={maxPlayers}
              onChange={(e) => setMaxPlayers(parseInt(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Point System</label>
            <select
              value={pointSystem}
              onChange={(e) => setPointSystem(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl"
            >
              <option value="custom">Host selects win/loss amount for each player</option>
              <option value="counter">Win Counter (simple +1/-1)</option>
              <option value="pot">Winner Takes the Pot</option>
              <option value="wager">Wager (Players choose their bet)</option>
            </select>
          </div>

          {pointSystem === 'pot' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Pot Amount (editable between rounds)</label>
              <input
                type="number"
                value={potAmount}
                onChange={(e) => setPotAmount(parseFloat(e.target.value))}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl"
              />
            </div>
          )}

          <button
            onClick={handleCreate}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all"
          >
            Create Room
          </button>
        </div>
      </div>
    </div>
  );
};

const CharacterSelect = ({ onSelect, roomCode, usedCharacters }) => {
  const [selectedChar, setSelectedChar] = useState(null);
  const [playerName, setPlayerName] = useState('');

  const handleSubmit = () => {
    if (selectedChar && playerName.trim()) {
      onSelect(selectedChar, playerName.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-gray-800">Choose Your Character</h2>
            <p className="text-gray-600 mt-2">Room Code: <span className="font-bold text-xl">{roomCode}</span></p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-4 mb-6">
            {characters.map((char) => {
              const isUsed = usedCharacters.includes(char.id);
              return (
                <button
                  key={char.id}
                  onClick={() => !isUsed && setSelectedChar(char)}
                  disabled={isUsed}
                  className={`p-4 rounded-2xl border-4 transition-all transform hover:scale-110 ${
                    selectedChar?.id === char.id
                      ? 'border-purple-600 bg-purple-100 shadow-lg'
                      : isUsed
                      ? 'border-gray-300 bg-gray-200 opacity-50 cursor-not-allowed'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <div className="text-5xl mb-2">{char.icon}</div>
                  <p className="text-xs font-semibold text-gray-700 text-center">{char.name}</p>
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={20}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-lg"
            />
            <button
              onClick={handleSubmit}
              disabled={!selectedChar || !playerName.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Join Game
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PlayerView = ({ player, room, connection }) => {
  const [animation, setAnimation] = useState(null);
  const [betAmount, setBetAmount] = useState('');

  useEffect(() => {
    if (player.lastResult) {
      setAnimation(player.lastResult);
      setTimeout(() => setAnimation(null), 3000);
    }
  }, [player.lastResult]);

  const handleSpectate = async () => {
    await connection.invoke('UpdateSpectating', room.code, player.id, !player.spectating);
  };

  const handleLeave = () => {
    window.location.reload();
  };

  const handlePlaceBet = async () => {
    if (betAmount && parseFloat(betAmount) > 0) {
      await connection.invoke('PlaceBet', {
        roomCode: room.code,
        playerId: player.id,
        amount: parseFloat(betAmount)
      });
    }
  };

  if (player.spectating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <Eye size={64} className="mx-auto mb-4 text-gray-600" />
          <h2 className="text-3xl font-bold mb-4">Spectating</h2>
          <p className="text-gray-600 mb-6">You're watching the game</p>
          <button
            onClick={handleSpectate}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-semibold text-lg"
          >
            Resume Playing
          </button>
        </div>
      </div>
    );
  }

  if (room.status === 'betting' && room.pointSystem === 'wager' && !player.currentBet) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <DollarSign size={64} className="mx-auto mb-4 text-green-600" />
            <h2 className="text-3xl font-bold mb-2">Place Your Wager</h2>
            <p className="text-gray-600">Enter your bet amount</p>
          </div>
          <input
            type="number"
            value={betAmount}
            onChange={(e) => setBetAmount(e.target.value)}
            placeholder="Enter wager amount"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-lg text-center mb-4"
          />
          <button 
            onClick={handlePlaceBet}
            disabled={!betAmount || parseFloat(betAmount) <= 0}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Wager
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4 relative overflow-hidden">
      {animation && (
        <div className={`absolute inset-0 flex items-center justify-center z-50 ${
          animation === 'win' ? 'animate-pulse' : ''
        }`}>
          <div className={`text-9xl ${animation === 'win' ? 'animate-bounce' : 'animate-ping'}`}>
            {animation === 'win' ? '🎉' : '😢'}
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <div className="text-6xl mb-4">{characters.find(c => c.id === player.character)?.icon}</div>
          <h2 className="text-3xl font-bold mb-2">{player.name}</h2>
          <div className={`text-2xl font-bold ${player.total >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {player.total >= 0 ? '+' : ''}{player.total.toFixed(2)}
          </div>
        </div>

        {room.status === 'waiting' && (
          <div className="text-center">
            <p className="text-xl text-gray-600 mb-6">Waiting for round to start...</p>
          </div>
        )}

        {room.status === 'betting' && (
          <div className="text-center">
            <p className="text-xl text-gray-600 mb-6">Waiting for all bets...</p>
          </div>
        )}

        {room.status === 'playing' && (
          <div className="text-center">
            <p className="text-xl text-gray-600 mb-6">Round in progress...</p>
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={handleSpectate}
            className="w-full bg-gradient-to-r from-gray-600 to-gray-700 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
          >
            <Eye size={20} />
            Spectate
          </button>
          <button
            onClick={handleLeave}
            className="w-full bg-gradient-to-r from-red-600 to-pink-600 text-white py-3 rounded-xl font-semibold"
          >
            Leave Game
          </button>
        </div>
      </div>
    </div>
  );
};

const HostView = ({ room, players, connection }) => {
  const [draggedPlayer, setDraggedPlayer] = useState(null);
  const [playerPositions, setPlayerPositions] = useState({});
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerChar, setNewPlayerChar] = useState(null);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [resultAmount, setResultAmount] = useState('');
  const [editingPot, setEditingPot] = useState(false);
  const [tempPotAmount, setTempPotAmount] = useState(room.potAmount);
  const tableRef = useRef(null);
  const [showScoreboard, setShowScoreboard] = useState(false);

  useEffect(() => {
    const positions = {};
    const activePlayers = players.filter(p => !p.spectating);
    activePlayers.forEach((player, index) => {
      const angle = (index / activePlayers.length) * 2 * Math.PI - Math.PI / 2;
      const x = 50 + 35 * Math.cos(angle);
      const y = 50 + 25 * Math.sin(angle);
      positions[player.id] = { x, y };
    });
    setPlayerPositions(positions);
  }, [players]);

  const handleDragStart = (e, playerId) => {
    setDraggedPlayer(playerId);
  };

  const handleDrop = (e) => {
    if (!draggedPlayer || !tableRef.current) return;
    
    const rect = tableRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    setPlayerPositions(prev => ({
      ...prev,
      [draggedPlayer]: { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) }
    }));
    setDraggedPlayer(null);
  };

  const handleStartRound = async () => {
    if (room.pointSystem === 'wager') {
      await connection.invoke('StartRound', room.code, 'betting');
    } else {
      await connection.invoke('StartRound', room.code, 'playing');
    }
  };

  const handleAddPlayer = async () => {
    if (newPlayerChar && newPlayerName.trim()) {
      await connection.invoke('AddPlayer', {
        roomCode: room.code,
        character: newPlayerChar.id,
        name: newPlayerName.trim(),
        isDummy: true
      });
      setNewPlayerName('');
      setNewPlayerChar(null);
      setShowAddPlayer(false);
    }
  };

  const handlePlayerClick = (player) => {
    if (room.status === 'playing') {
      setSelectedPlayer(player);
      setResultAmount('');
    }
  };

  const handleSetResult = async (result) => {
    if (!selectedPlayer) return;
    
    let amount = 0;
    
    if (room.pointSystem === 'custom') {
      amount = parseFloat(resultAmount) || 0;
    } else if (room.pointSystem === 'counter') {
      amount = result === 'win' ? 1 : -1;
    } else if (room.pointSystem === 'pot') {
      amount = result === 'win' ? room.potAmount : 0;
    } else if (room.pointSystem === 'wager') {
      amount = result === 'win' ? selectedPlayer.currentBet : -selectedPlayer.currentBet;
    }
    
    await connection.invoke('UpdatePlayerResult', {
      roomCode: room.code,
      playerId: selectedPlayer.id,
      amount
    });
    
    setSelectedPlayer(null);
    setResultAmount('');
  };

  const handleSavePot = async () => {
    await connection.invoke('UpdatePotAmount', room.code, tempPotAmount);
    setEditingPot(false);
  };

  const handleRemovePlayer = async (playerId) => {
    await connection.invoke('RemovePlayer', room.code, playerId);
  };

  const handleFinalize = async () => {
    await connection.invoke('FinalizeRound', room.code);
  };

  const activePlayers = players.filter(p => !p.spectating);
  const allBetsPlaced = room.pointSystem === 'wager' && activePlayers.every(p => p.currentBet);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-6 mb-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-800">Room: {room.code}</h2>
              <p className="text-gray-600">Players: {activePlayers.length}/{room.maxPlayers}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowScoreboard(true)}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:shadow-lg transition-all"
              >
                <BarChart3 size={20} />
                Scoreboard
              </button>
              <div className="text-right">
                <p className="text-sm text-gray-600">System: {room.pointSystem}</p>
                {room.pointSystem === 'pot' && (
                  <div className="flex items-center gap-2 justify-end">
                    {editingPot ? (
                      <>
                        <input
                          type="number"
                          value={tempPotAmount}
                          onChange={(e) => setTempPotAmount(parseFloat(e.target.value))}
                          className="w-20 px-2 py-1 border-2 border-gray-300 rounded text-sm"
                        />
                        <button onClick={handleSavePot} className="text-green-600 hover:text-green-700">
                          <Check size={16} />
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-gray-600">Pot: ${room.potAmount}</p>
                        <button onClick={() => setEditingPot(true)} className="text-blue-600 hover:text-blue-700">
                          <Edit2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {room.status === 'waiting' && activePlayers.length < room.maxPlayers && (
            <button
              onClick={() => setShowAddPlayer(true)}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:shadow-lg transition-all"
            >
              <Plus size={20} />
              Add Player (Host/Dummy)
            </button>
          )}

          {room.status === 'betting' && room.pointSystem === 'wager' && (
            <div className="mt-4 p-4 bg-blue-50 rounded-xl">
              <h3 className="font-bold text-lg mb-2">Player Bets:</h3>
              <div className="grid grid-cols-2 gap-2">
                {activePlayers.map(player => (
                  <div key={player.id} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg">
                    <span className="font-semibold">{player.name}</span>
                    <span className={`font-bold ${player.currentBet ? 'text-green-600' : 'text-gray-400'}`}>
                      {player.currentBet ? `$${player.currentBet}` : 'Waiting...'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {showAddPlayer && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <h3 className="text-2xl font-bold mb-4">Add Player</h3>
              
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-6">
                {characters.map((char) => {
                  const isUsed = players.some(p => p.character === char.id);
                  return (
                    <button
                      key={char.id}
                      onClick={() => !isUsed && setNewPlayerChar(char)}
                      disabled={isUsed}
                      className={`p-3 rounded-xl border-4 transition-all transform hover:scale-105 ${
                        newPlayerChar?.id === char.id
                          ? 'border-purple-600 bg-purple-100 shadow-lg'
                          : isUsed
                          ? 'border-gray-300 bg-gray-200 opacity-50 cursor-not-allowed'
                          : 'border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      <div className="text-4xl mb-1">{char.icon}</div>
                      <p className="text-xs font-semibold text-gray-700 text-center">{char.name}</p>
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                placeholder="Enter player name"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                maxLength={20}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-lg mb-4"
              />

              <div className="flex gap-3">
                <button
                  onClick={handleAddPlayer}
                  disabled={!newPlayerChar || !newPlayerName.trim()}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Player
                </button>
                <button
                  onClick={() => {
                    setShowAddPlayer(false);
                    setNewPlayerName('');
                    setNewPlayerChar(null);
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {selectedPlayer && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
              <div className="text-center mb-6">
                <div className="text-6xl mb-2">{characters.find(c => c.id === selectedPlayer.character)?.icon}</div>
                <h3 className="text-2xl font-bold">{selectedPlayer.name}</h3>
              </div>

              {room.pointSystem === 'custom' && (
                <input
                  type="number"
                  placeholder="Enter amount"
                  value={resultAmount}
                  onChange={(e) => setResultAmount(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-lg text-center mb-4"
                />
              )}

              {room.pointSystem === 'wager' && (
                <div className="text-center mb-4">
                  <p className="text-gray-600">Current Wager: <span className="font-bold text-xl">${selectedPlayer.currentBet}</span></p>
                </div>
              )}

              <div className="flex gap-3 mb-4">
                <button
                  onClick={() => handleSetResult('win')}
                  disabled={room.pointSystem === 'custom' && !resultAmount}
                  className="flex-1 bg-green-600 text-white py-4 rounded-xl font-semibold text-lg hover:bg-green-700 disabled:opacity-50"
                >
                  Win
                </button>
                <button
                  onClick={() => handleSetResult('lose')}
                  disabled={room.pointSystem === 'custom' && !resultAmount}
                  className="flex-1 bg-red-600 text-white py-4 rounded-xl font-semibold text-lg hover:bg-red-700 disabled:opacity-50"
                >
                  Lose
                </button>
              </div>

              <button
                onClick={() => {
                  setSelectedPlayer(null);
                  setResultAmount('');
                }}
                className="w-full bg-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="bg-gradient-to-br from-green-700 to-green-900 rounded-3xl shadow-2xl p-8 mb-4 relative"
          ref={tableRef}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          style={{ minHeight: '500px' }}
        >
          <div className="absolute inset-8 border-4 border-yellow-600 rounded-full opacity-30"></div>
          
          {activePlayers.map((player) => {
            const pos = playerPositions[player.id] || { x: 50, y: 50 };
            const char = characters.find(c => c.id === player.character);
            
            return (
              <div
                key={player.id}
                draggable
                onDragStart={(e) => handleDragStart(e, player.id)}
                onClick={() => handlePlayerClick(player)}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-move"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              >
                <div className="bg-white rounded-2xl p-3 shadow-lg border-4 border-gray-300 hover:border-purple-500 transition-all relative">
                  {room.status === 'waiting' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemovePlayer(player.id);
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X size={16} />
                    </button>
                  )}
                  <div className="text-4xl mb-1 text-center">{char?.icon}</div>
                  <p className="text-xs font-bold text-center whitespace-nowrap">{player.name}</p>
                  <p className={`text-sm font-bold text-center ${player.total >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {player.total >= 0 ? '+' : ''}{player.total.toFixed(2)}
                  </p>
                  {player.isDummy && (
                    <span className="text-xs bg-gray-200 px-2 py-1 rounded-full block text-center mt-1">Dummy</span>
                  )}
                  {player.roundResult != null && (
                    <span className={`text-xs px-2 py-1 rounded-full block text-center mt-1 ${
                      player.roundResult > 0 ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                    }`}>
                      {player.roundResult > 0 ? '+' : ''}{player.roundResult.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {room.status === 'waiting' && (
          <button
            onClick={handleStartRound}
            disabled={activePlayers.length < 2}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play size={24} />
            Start Round
          </button>
        )}

        {room.status === 'betting' && allBetsPlaced && (
          <button
            onClick={() => connection.invoke('StartRound', room.code, 'playing')}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all flex items-center justify-center gap-2"
          >
            <Play size={24} />
            Begin Round
          </button>
        )}

        {room.status === 'playing' && (
          <button
            onClick={handleFinalize}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all flex items-center justify-center gap-2"
          >
            <Check size={24} />
            Finalize Round
          </button>
        )}
      </div>
      {showScoreboard && (
        <Tally 
          connection={connection} 
          roomCode={room.code} 
          onClose={() => setShowScoreboard(false)} 
        />
      )}
    </div>
  );
};

export default function GamblingTracker() {
  const [view, setView] = useState('landing');
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [isHost, setIsHost] = useState(false);
  const [connection, setConnection] = useState(null);
  const [usedCharacters, setUsedCharacters] = useState([]);

  useEffect(() => {
    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl('https://localhost:5021/gamehub')
      .withAutomaticReconnect()
      .build();

    setConnection(newConnection);
  }, []);

  useEffect(() => {
    if (connection) {
      connection.start()
        .then(() => console.log('Connected to SignalR'))
        .catch(err => console.error('SignalR Connection Error: ', err));

      connection.on('PlayerJoined', (player) => {
        setPlayers(prev => [...prev, player]);
        setUsedCharacters(prev => [...prev, player.character]);
      });

      connection.on('PlayerAdded', (player) => {
        setPlayers(prev => [...prev, player]);
      });

      connection.on('PlayerRemoved', (playerId) => {
        setPlayers(prev => prev.filter(p => p.id !== playerId));
      });

      connection.on('SpectatingUpdated', (playerId, spectating) => {
        setPlayers(prev => prev.map(p => 
          p.id === playerId ? { ...p, spectating } : p
        ));
        if (currentPlayer?.id === playerId) {
          setCurrentPlayer(prev => ({ ...prev, spectating }));
        }
      });

      connection.on('RoundStarted', (status) => {
        setRoom(prev => ({ ...prev, status }));
      });

      connection.on('PotUpdated', (amount) => {
        setRoom(prev => ({ ...prev, potAmount: amount }));
      });

      connection.on('BetPlaced', (playerId, amount) => {
        setPlayers(prev => prev.map(p => 
          p.id === playerId ? { ...p, currentBet: amount } : p
        ));
        if (currentPlayer?.id === playerId) {
          setCurrentPlayer(prev => ({ ...prev, currentBet: amount }));
        }
      });

      connection.on('ResultUpdated', (playerId, amount) => {
        setPlayers(prev => prev.map(p => 
          p.id === playerId ? { ...p, roundResult: (p.roundResult || 0) + amount } : p
        ));
      });

      connection.on('RoundFinalized', (updatedPlayers) => {
        setPlayers(updatedPlayers);
        const currentP = updatedPlayers.find(p => p.id === currentPlayer?.id);
        if (currentP) {
          setCurrentPlayer(currentP);
        }
        setRoom(prev => ({ ...prev, status: 'waiting' }));
      });

      connection.on('HostDisconnected', () => {
        alert('Host has disconnected. Returning to lobby.');
        window.location.reload();
      });
    }
  }, [connection, currentPlayer]);

  const handleCreateRoom = () => {
    setView('create');
  };

  const handleRoomCreated = async (roomData) => {
    try {
      const createdRoom = await connection.invoke('CreateRoom', roomData);
      setRoom(createdRoom);
      setIsHost(true);
      setView('host');
    } catch (err) {
      console.error('Error creating room:', err);
    }
  };

  const handleJoinRoom = (code) => {
    setRoom({ code });
    setView('character');
  };

  const handleCharacterSelect = async (character, name) => {
    try {
      const gameState = await connection.invoke('JoinRoom', {
        roomCode: room.code,
        character: character.id,
        name
      });
      
      const myPlayer = gameState.players.find(p => p.name === name && p.character === character.id);
      setCurrentPlayer(myPlayer);
      setRoom(gameState.room);
      setPlayers(gameState.players);
      setView('player');
    } catch (err) {
      console.error('Error joining room:', err);
      alert('Failed to join room. Please check the room code.');
    }
  };

  if (!connection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
        <div className="text-white text-2xl font-bold">Connecting...</div>
      </div>
    );
  }

  if (view === 'landing') {
    return <LandingPage onCreateRoom={handleCreateRoom} onJoinRoom={handleJoinRoom} />;
  }

  if (view === 'create') {
    return <CreateRoomPage onRoomCreated={handleRoomCreated} />;
  }

  if (view === 'character') {
    return <CharacterSelect onSelect={handleCharacterSelect} roomCode={room.code} usedCharacters={usedCharacters} />;
  }

  if (view === 'host') {
    return <HostView room={room} players={players} connection={connection} />;
  }

  if (view === 'player') {
    return <PlayerView player={currentPlayer} room={room} connection={connection} />;
  }

  return null;
}