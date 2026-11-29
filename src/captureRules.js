
// FONCTIONNALITE 3 : règles et prises

// Trouver les combinaisons de cartes qui correspondent
// à la valeur de la carte jouée.
export function findCaptureCombinations(playedCard, tableCards) {
  const combinations = [];

  function search(startIndex, currentCards, currentSum) {
    if (currentSum === playedCard.value && currentCards.length > 0) {
      combinations.push([...currentCards]);
      return;
    }

    if (currentSum >= playedCard.value) return;

    for (let i = startIndex; i < tableCards.length; i++) {
      search(
        i + 1,
        [...currentCards, tableCards[i]],
        currentSum + tableCards[i].value
      );
    }
  }

  search(0, [], 0);
  return combinations;
}

// Traiter la prise d'une carte.
export function handleCardCapture({ playedCard, tableCards }) {
  const combinations = findCaptureCombinations(playedCard, tableCards);

  if (combinations.length === 0) {
    return {
      capturedCards: [],
      remainingTableCards: [...tableCards, playedCard],
      isChkobba: false,
    };
  }

  const capturedCards = combinations[0];

  const capturedIds = capturedCards.map((card) => card.id);

  const remainingTableCards = tableCards.filter(
    (card) => !capturedIds.includes(card.id)
  );

  return {
    capturedCards: [playedCard, ...capturedCards],
    remainingTableCards,
    isChkobba: remainingTableCards.length === 0,
  };
}

