
// FONCTIONNALITÉ 4 : règles de calcul des scores

// Créer les équipes selon le nombre de joueurs.
export function createScoringGroups(players) {
  if (players.length === 4) {
    return [
      {
        id: 'teamA',
        name: 'Équipe A',
        players: [players[0], players[2]],
      },
      {
        id: 'teamB',
        name: 'Équipe B',
        players: [players[1], players[3]],
      },
    ];
  }

  return players.map((player) => ({
    id: `player-${player.id}`,
    name: player.name,
    players: [player],
  }));
}

// Récupérer toutes les cartes capturées par une équipe.
function getGroupCards(group) {
  return group.players.flatMap(
    (player) => player.capturedCards || []
  );
}

// Calculer les statistiques de chaque équipe ou joueur.
function calculateStatistics(group) {
  const cards = getGroupCards(group);

  return {
    cards: cards.length,

    diamonds: cards.filter(
      (card) => card.suit === '♦'
    ).length,

    sevens: cards.filter(
      (card) => card.value === 7
    ).length,

    sevenOfDiamonds: cards.some(
      (card) => card.value === 7 && card.suit === '♦'
    ),

    chkobbas: group.players.reduce(
      (total, player) => total + (player.chkobbaCount || 0),
      0
    ),
  };
}

// Attribuer un point au joueur ou à l'équipe
// qui possède la majorité d'une catégorie.
// En cas d'égalité, aucun point n'est attribué.

function awardMajority(groups, statistics, statisticCategory, pointCategory) {
  const maximum = Math.max(
    ...statistics.map((stat) => stat[statisticCategory])
  );

  const winners = statistics
    .map((stat, index) =>
      stat[statisticCategory] === maximum ? index : -1
    )
    .filter((index) => index !== -1);

  if (winners.length !== 1) {
    return;
  }

  groups[winners[0]].points[pointCategory] = 1;
}


// Calculer les scores d'une manche.
export function calculateScores(players) {
  const groups = createScoringGroups(players);

  const statistics = groups.map(calculateStatistics);

  // Initialiser les points.
  groups.forEach((group, index) => {
    group.statistics = statistics[index];

    group.points = {
      mostCards: 0,
      mostDiamonds: 0,
      mostSevens: 0,
      sevenOfDiamonds: 0,
      chkobbas: statistics[index].chkobbas,
    };
  });

  // 1. Majorité des cartes.
  awardMajority(groups, statistics, 'cards', 'mostCards');

  // 2. Majorité des dinaris (♦).
  awardMajority(groups, statistics, 'diamonds', 'mostDiamonds');

  // 3. Majorité des sept.
  awardMajority(groups, statistics, 'sevens', 'mostSevens');

  // 4. Sept de dinari (7♦).
  const sevenOfDiamondsWinner = statistics.findIndex(
    (stat) => stat.sevenOfDiamonds
  );

  if (sevenOfDiamondsWinner !== -1) {
    groups[sevenOfDiamondsWinner].points.sevenOfDiamonds = 1;
  }

  // 5. Chaque Chkobba rapporte un point.
  // Les points sont déjà ajoutés dans points.chkobbas.

  // Calculer le total de chaque joueur ou équipe.
  groups.forEach((group) => {
    group.totalPoints = Object.values(group.points).reduce(
      (total, points) => total + points,
      0
    );
  });

  // Déterminer le ou les gagnants.
  const highestScore = Math.max(
    ...groups.map((group) => group.totalPoints)
  );

  const winners = groups.filter(
    (group) => group.totalPoints === highestScore
  );

  return {
    groups,
    winners,
    highestScore,
    isTie: winners.length > 1,
  };
}
