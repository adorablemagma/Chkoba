
import { useState } from 'react';
import './GameBoard.css';
import { handleCardCapture } from './captureRules.js';

// FONCTIONNALITE 2 : cartes du jeu
// 40 cartes : 4 couleurs et 10 cartes par couleur.
const SUITS = ['♥', '♦', '♣', '♠'];

const RANKS = [
  { label: 'A', value: 1 },
  { label: '2', value: 2 },
  { label: '3', value: 3 },
  { label: '4', value: 4 },
  { label: '5', value: 5 },
  { label: '6', value: 6 },
  { label: '7', value: 7 },
  { label: 'Valet', value: 10 },
  { label: 'Dame', value: 11 },
  { label: 'Roi', value: 12 },
];

// FONCTIONNALITE 2 : créer les 40 cartes
function createDeck() {
  return SUITS.flatMap((suit) =>
    RANKS.map((rank) => ({
      id: `${rank.value}-${suit}`,
      label: rank.label,
      value: rank.value,
      suit,
    })),
  );
}

// FONCTIONNALITE 2 : mélanger les cartes
function shuffleDeck(cards) {
  const deck = [...cards];

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
}

// FONCTIONNALITE 2 : préparer une nouvelle partie
function createInitialGame(players) {
  const deck = shuffleDeck(createDeck());

  const gamePlayers = players.map((player) => ({
    ...player,
    hand: [],
    capturedCards: [],
    capturedCount: 0,
    chkobbaCount: 0,
  }));

  // Distribuer 3 cartes à chaque joueur
  gamePlayers.forEach((player) => {
    player.hand = deck.splice(0, 3);
  });

  // Placer 4 cartes au centre
  const tableCards = deck.splice(0, 4);

  return {
    players: gamePlayers,
    deck,
    tableCards,
    currentPlayerIndex: 0,
    round: 1,
    finished: false,
  };
}

function GameBoard({ players, onNewGame, onPlayCard }) {
  const [game, setGame] = useState(() =>
    createInitialGame(players),
  );

  const [selectedCard, setSelectedCard] = useState(null);
  const [message, setMessage] = useState('');

  const currentPlayer = game.players[game.currentPlayerIndex];

  // FONCTIONNALITE 2 : sélectionner une carte
  function selectCard(card) {
    setSelectedCard(card);
    setMessage('');
  }

  // FONCTIONNALITE 2 + FONCTIONNALITE 3
  async function playCard() {
    if (!selectedCard || game.finished) return;

    const playedCard = selectedCard;

    // Informations transmises à la fonctionnalité 3
    const playInformation = {
      playedCard,
      tableCards: game.tableCards,
      player: currentPlayer,
      handCards: currentPlayer.hand,
    };

    // Appeler la fonctionnalité 3
    // Si aucun callback externe n'est fourni,
    // utiliser directement notre fichier captureRules.js.
    const result = onPlayCard
      ? await onPlayCard(playInformation)
      : handleCardCapture(playInformation);

    const capturedCards = result.capturedCards || [];
    const isChkobba = result.isChkobba || false;

    setGame((previousGame) => {
      const updatedPlayers = previousGame.players.map(
        (player, index) => {
          if (index !== previousGame.currentPlayerIndex) {
            return player;
          }

          // Ajouter les cartes capturées à la collection du joueur
          const newCapturedCards = [
            ...player.capturedCards,
            ...capturedCards,
          ];

          return {
            ...player,

            // Retirer la carte jouée de la main
            hand: player.hand.filter(
              (card) => card.id !== playedCard.id,
            ),

            capturedCards: newCapturedCards,
            capturedCount: newCapturedCards.length,

            // Incrémenter le nombre de Chkobbas
            chkobbaCount:
              player.chkobbaCount + (isChkobba ? 1 : 0),
          };
        },
      );

      const allHandsEmpty = updatedPlayers.every(
        (player) => player.hand.length === 0,
      );

      const nextPlayerIndex =
        (previousGame.currentPlayerIndex + 1) %
        updatedPlayers.length;

      let updatedDeck = [...previousGame.deck];
      let finalPlayers = updatedPlayers;

      // Distribuer une nouvelle série de cartes
      // lorsque tous les joueurs ont terminé leurs cartes.
      const shouldDeal =
        allHandsEmpty && updatedDeck.length > 0;

      if (shouldDeal) {
        finalPlayers = updatedPlayers.map((player) => ({
          ...player,
          hand: updatedDeck.splice(0, 3),
        }));
      }

      const finished =
        allHandsEmpty && !shouldDeal;

      return {
        ...previousGame,
        players: finalPlayers,
        deck: updatedDeck,
        tableCards: result.remainingTableCards,
        currentPlayerIndex: nextPlayerIndex,
        round: shouldDeal
          ? previousGame.round + 1
          : previousGame.round,
        finished,
      };
    });

    setSelectedCard(null);

    if (capturedCards.length > 0) {
      setMessage(
        isChkobba
          ? 'Magnifique ! Chkobba ! Le centre est vide.'
          : `Prise réussie ! ${capturedCards.length} cartes capturées.`,
      );
    } else {
      setMessage('Aucune prise possible. Carte posée au centre.');
    }
  }

  // Affichage d'une carte
  function renderCard(card, selectable = false) {
    const isRed = card.suit === '♥' || card.suit === '♦';

    return (
      <button
        type="button"
        key={card.id}
        className={`playing-card ${isRed ? 'red-card' : ''} ${
          selectedCard?.id === card.id ? 'selected-card' : ''
        }`}
        onClick={() => selectable && selectCard(card)}
        disabled={!selectable}
      >
        <span>{card.label}</span>
        <span className="card-suit">{card.suit}</span>
        <span>{card.label}</span>
      </button>
    );
  }

  return (
    <section className="board-section">
      <header className="board-header">
        <div>
          <h1>Partie de Chkobba</h1>
          <p>Manche {game.round}</p>
        </div>

        <button
          type="button"
          className="new-game-button"
          onClick={onNewGame}
        >
          Nouvelle partie
        </button>
      </header>

      <div className="players-area">
        {game.players.map((player, index) => (
          <div
            className={`player-box ${
              index === game.currentPlayerIndex ? 'active-player' : ''
            }`}
            key={player.id}
          >
            <h3>{player.name}</h3>

            <p>
              {index === game.currentPlayerIndex
                ? 'À votre tour'
                : 'En attente'}
            </p>

            <p>
              Cartes capturées : <strong>{player.capturedCount}</strong>
            </p>

            <p>
              Chkobbas : <strong>{player.chkobbaCount}</strong>
            </p>

            {index === game.currentPlayerIndex ? (
              <div className="hand-cards">
                {player.hand.map((card) => renderCard(card, true))}
              </div>
            ) : (
              <p>{player.hand.length} cartes</p>
            )}

            <h4>Collection de {player.name}</h4>

            <div className="hand-cards">
              {player.capturedCards.map((card) =>
                renderCard(card),
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="table-area">
        <h2>Cartes au centre</h2>

        <div className="table-cards">
          {game.tableCards.length === 0 ? (
            <p>Le centre est vide !</p>
          ) : (
            game.tableCards.map((card) => renderCard(card))
          )}
        </div>
      </div>

      <div className="play-area">
        <p>
          Joueur actuel : <strong>{currentPlayer.name}</strong>
        </p>

        <button
          type="button"
          className="play-card-button"
          onClick={playCard}
          disabled={!selectedCard || game.finished}
        >
          Jouer la carte sélectionnée
        </button>

        {message && <p className="board-message">{message}</p>}

        {game.finished && (
          <p className="board-message">
            Toutes les cartes ont été distribuées et jouées.
          </p>
        )}
      </div>
    </section>
  );
}

export default GameBoard;

