import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'chkobba-game-history';

function readHistory() {
  try {
    const savedHistory = window.localStorage.getItem(STORAGE_KEY);
    return savedHistory ? JSON.parse(savedHistory) : [];
  } catch {
    return [];
  }
}

function useGameHistory() {
  const [history, setHistory] = useState(readHistory);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const startGameHistory = useCallback((players, gameMode) => {
    const game = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      startedAt: new Date().toISOString(),
      finishedAt: null,
      gameMode,
      players: players.map(({ id, name }) => ({ id, name })),
      moves: [],
      result: null,
    };

    setHistory((currentHistory) => [game, ...currentHistory]);
    return game.id;
  }, []);

  const recordPlay = useCallback((gameId, move) => {
    setHistory((currentHistory) => currentHistory.map((game) => (
      game.id === gameId
        ? { ...game, moves: [...game.moves, move] }
        : game
    )));
  }, []);

  const completeGame = useCallback((gameId, result) => {
    setHistory((currentHistory) => currentHistory.map((game) => (
      game.id === gameId
        ? { ...game, finishedAt: new Date().toISOString(), result }
        : game
    )));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return {
    history,
    startGameHistory,
    recordPlay,
    completeGame,
    clearHistory,
  };
}

export default useGameHistory;
