

import { useEffect, useRef, useState } from 'react';
import { findCaptureCombinations } from './captureRules.js';

function useBotPlayer({
  isBotTurn,
  hand,
  tableCards,
  onPlayBotCard,
}) {
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [lastBotMove, setLastBotMove] = useState(null);

  const callbackRef = useRef(onPlayBotCard);
  callbackRef.current = onPlayBotCard;

  useEffect(() => {
    if (!isBotTurn || hand.length === 0) {
      setIsBotThinking(false);
      return;
    }

    setIsBotThinking(true);

    const timer = setTimeout(() => {
      // Chercher les cartes qui permettent une prise.
      const cardsWithCapture = hand.filter((card) =>
        findCaptureCombinations(card, tableCards).length > 0
      );

      // Priorité à une prise possible.
      const availableCards =
        cardsWithCapture.length > 0
          ? cardsWithCapture
          : hand;

      // Choisir une carte valide au hasard.
      const randomIndex = Math.floor(
        Math.random() * availableCards.length
      );

      const selectedCard = availableCards[randomIndex];

      setLastBotMove({
        card: selectedCard,
        hasCapture: cardsWithCapture.length > 0,
      });

      setIsBotThinking(false);

      // Jouer la carte choisie.
      callbackRef.current(selectedCard);
    }, 1000);

    return () => clearTimeout(timer);
  }, [isBotTurn, hand, tableCards]);

  return {
    isBotThinking,
    lastBotMove,
  };
}

export default useBotPlayer;
