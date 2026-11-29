import { useState } from 'react';
import GameSetup from './GameSetup.jsx';
import GameStarted from './GameStarted.jsx';
// FONCTIONNALITÉ 2 : ton travail
import GameBoard from './GameBoard.jsx';
import GameHistory from './GameHistory.jsx';
import useGameHistory from './useGameHistory.js';
import './App.css';

function App() {
  const [showSetup, setShowSetup] = useState(false);
  const [players, setPlayers] = useState(null);
  const [gameMode, setGameMode] = useState('players');
  const [historyGameId, setHistoryGameId] = useState(null);
  const {
    history,
    startGameHistory,
    recordPlay,
    completeGame,
    clearHistory,
  } = useGameHistory();

  function startGame(newPlayers, gameMode) {
    const historyPlayers = gameMode === 'computer'
      ? [newPlayers[0], { id: 'computer', name: 'Ordinateur' }]
      : newPlayers;

    if (gameMode === 'computer') {
      const gamePlayers = [
        newPlayers[0],
        {
          id: 'computer',
          name: 'Ordinateur',
        },
      ];

      setPlayers(gamePlayers);
    } else {
      setPlayers(newPlayers);
    }

    setGameMode(gameMode);
    setHistoryGameId(startGameHistory(historyPlayers, gameMode));
  }

  function resetGame() {
    setPlayers(null);
    setHistoryGameId(null);
    setShowSetup(false);
  }

  return (
    <main className={showSetup ? 'setup-screen' : 'welcome-screen'}>
      {!showSetup ? (
        <button
          className="play-button"
          type="button"
          onClick={() => setShowSetup(true)}
        >
          <span className="play-card" aria-hidden="true">♛</span>
          <span>Jouer</span>
        </button>
      ) : (
        <>
          <button
            className="back-button"
            type="button"
            onClick={() => setShowSetup(false)}
          >
            ← Retour
          </button>

          <div className="game-card">
            {players ? (
              <>
                {/* FONCTIONNALITÉ 1 */}
                <GameStarted players={players} onNewGame={resetGame} />

                {/* FONCTIONNALITÉ 2 : ajout de plateau */}
                <GameBoard
                  players={players}
                  gameMode={gameMode}
                  onNewGame={resetGame}
                  historyGameId={historyGameId}
                  onPlayRecorded={recordPlay}
                  onGameFinished={completeGame}
                />
                <GameHistory history={history} onClearHistory={clearHistory} />
              </>
            ) : (<GameSetup onStartGame={startGame} />)
            }
          </div>
        </>
      )}
    </main>
  );
}

export default App;
