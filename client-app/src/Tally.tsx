import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Download, BarChart3, History, Trophy, X } from 'lucide-react';

const characters = [
  { id: 'yorkie', name: 'Black Maltese Yorkie', icon: '🐕' },
  { id: 'cat', name: 'Pink Cat', icon: '🐱' },
  { id: 'bear', name: 'Brown Bear', icon: '🐻' },
  { id: 'panda', name: 'Panda', icon: '🐼' },
  { id: 'fox', name: 'Orange Fox', icon: '🦊' },
  { id: 'bunny', name: 'White Bunny', icon: '🐰' },
  { id: 'penguin', name: 'Penguin', icon: '🐧' },
  { id: 'koala', name: 'Koala', icon: '🐨' },
  { id: 'pig', name: 'Pink Pig', icon: '🐷' },
  { id: 'frog', name: 'Green Frog', icon: '🐸' },
  { id: 'chick', name: 'Yellow Chick', icon: '🐤' },
  { id: 'monkey', name: 'Monkey', icon: '🐵' },
  { id: 'tiger', name: 'Tiger', icon: '🐯' },
  { id: 'dragon', name: 'Dragon', icon: '🐲' },
  { id: 'unicorn', name: 'Unicorn', icon: '🦄' }
];

const Scoreboard = ({ connection, roomCode, onClose }) => {
  const [view, setView] = useState('stats'); // 'stats' or 'history'
  const [playerStats, setPlayerStats] = useState([]);
  const [roundHistory, setRoundHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const stats = await connection.invoke('GetPlayerStatistics', roomCode);
      const history = await connection.invoke('GetRoundHistory', roomCode);
      setPlayerStats(stats);
      setRoundHistory(history);
      setLoading(false);
    } catch (err) {
      console.error('Error loading scoreboard:', err);
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const csv = await connection.invoke('ExportScoreboard', roomCode);
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `scoreboard-${roomCode}-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting:', err);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <p className="text-xl font-semibold">Loading scoreboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <BarChart3 size={32} />
            <div>
              <h2 className="text-3xl font-bold">Scoreboard</h2>
              <p className="text-purple-100">Room: {roomCode}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="bg-white bg-opacity-20 hover:bg-opacity-30 p-2 rounded-full transition-all"
          >
            <X size={24} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setView('stats')}
            className={`flex-1 py-4 px-6 font-semibold flex items-center justify-center gap-2 transition-all ${
              view === 'stats'
                ? 'bg-purple-50 text-purple-600 border-b-4 border-purple-600'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Trophy size={20} />
            Player Statistics
          </button>
          <button
            onClick={() => setView('history')}
            className={`flex-1 py-4 px-6 font-semibold flex items-center justify-center gap-2 transition-all ${
              view === 'history'
                ? 'bg-purple-50 text-purple-600 border-b-4 border-purple-600'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <History size={20} />
            Round History
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {view === 'stats' && (
            <div className="space-y-4">
              {playerStats.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-xl">No rounds played yet</p>
                  <p>Start a round to see statistics</p>
                </div>
              ) : (
                playerStats.map((stat, index) => {
                  const char = characters.find(c => c.id === stat.character);
                  return (
                    <div
                      key={stat.playerId}
                      className="bg-gradient-to-r from-gray-50 to-white rounded-2xl p-6 border-2 border-gray-200 hover:border-purple-300 transition-all"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="text-6xl">{char?.icon}</div>
                          <div>
                            <h3 className="text-2xl font-bold flex items-center gap-2">
                              {index === 0 && <Trophy className="text-yellow-500" size={24} />}
                              {index === 1 && <Trophy className="text-gray-400" size={24} />}
                              {index === 2 && <Trophy className="text-amber-600" size={24} />}
                              {stat.playerName}
                            </h3>
                            <p className="text-gray-600">{stat.roundsPlayed} rounds played</p>
                          </div>
                        </div>
                        <div className={`text-4xl font-bold ${
                          stat.totalEarnings >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {stat.totalEarnings >= 0 ? '+' : ''}{stat.totalEarnings.toFixed(2)}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white rounded-xl p-4 border border-gray-200">
                          <p className="text-sm text-gray-600 mb-1">Win Rate</p>
                          <p className="text-2xl font-bold text-purple-600">{stat.winRate.toFixed(1)}%</p>
                          <p className="text-xs text-gray-500">{stat.wins}W / {stat.losses}L</p>
                        </div>

                        <div className="bg-white rounded-xl p-4 border border-gray-200">
                          <p className="text-sm text-gray-600 mb-1">Avg Per Round</p>
                          <p className={`text-2xl font-bold ${
                            stat.averageChange >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {stat.averageChange >= 0 ? '+' : ''}{stat.averageChange.toFixed(2)}
                          </p>
                        </div>

                        <div className="bg-white rounded-xl p-4 border border-gray-200">
                          <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                            <TrendingUp size={14} className="text-green-600" />
                            Biggest Win
                          </p>
                          <p className="text-2xl font-bold text-green-600">
                            +{stat.biggestWin.toFixed(2)}
                          </p>
                        </div>

                        <div className="bg-white rounded-xl p-4 border border-gray-200">
                          <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                            <TrendingDown size={14} className="text-red-600" />
                            Biggest Loss
                          </p>
                          <p className="text-2xl font-bold text-red-600">
                            {stat.biggestLoss.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {view === 'history' && (
            <div className="space-y-6">
              {roundHistory.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-xl">No rounds played yet</p>
                  <p>Start a round to see history</p>
                </div>
              ) : (
                [...roundHistory].reverse().map((round) => (
                  <div
                    key={round.roundNumber}
                    className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border-2 border-gray-200"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-800">
                          Round {round.roundNumber}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {new Date(round.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">System: {round.pointSystem}</p>
                        {round.potAmount && (
                          <p className="text-sm text-gray-600">Pot: ${round.potAmount}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {round.results.map((result) => {
                        const char = characters.find(c => c.id === result.character);
                        return (
                          <div
                            key={result.playerId}
                            className={`bg-white rounded-xl p-4 border-2 ${
                              result.isWinner
                                ? 'border-green-300 bg-green-50'
                                : result.change < 0
                                ? 'border-red-300 bg-red-50'
                                : 'border-gray-200'
                            }`}
                          >
                            <div className="flex items-center gap-3 mb-2">
                              <div className="text-3xl">{char?.icon}</div>
                              <div className="flex-1">
                                <p className="font-bold text-gray-800">{result.playerName}</p>
                                {result.betAmount && (
                                  <p className="text-xs text-gray-600">Bet: ${result.betAmount}</p>
                                )}
                              </div>
                              <div className={`text-xl font-bold ${
                                result.change >= 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {result.change >= 0 ? '+' : ''}{result.change.toFixed(2)}
                              </div>
                            </div>
                            <div className="text-sm text-gray-600 text-right">
                              Total: {result.totalAfter.toFixed(2)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <button
            onClick={handleExport}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:shadow-lg transition-all"
          >
            <Download size={20} />
            Export to CSV
          </button>
        </div>
      </div>
    </div>
  );
};

export default Scoreboard;