
import { useMemo } from 'react';
import { calculateScores } from './scoringRules.js';

// Hook personnalisé : gérer les scores de la partie.
function useScoring(game) {
  const scoreResult = useMemo(() => {
    // Calculer les scores uniquement lorsque la partie est terminée.
    if (!game || !game.finished) {
      return null;
    }

    return calculateScores(game.players);
  }, [game]);

  return {
    scoreResult,
    isScored: scoreResult !== null,
  };
}

export default useScoring;
