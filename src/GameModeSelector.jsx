
import './GameModeSelector.css';

function GameModeSelector({ gameMode, onModeChange }) {
  return (
    <section className="bot-mode-selector">
      <h2>Choisissez votre mode de jeu</h2>

      <div className="bot-mode-options">
        <button
          type="button"
          className={`bot-mode-card ${
            gameMode === 'players' ? 'selected' : ''
          }`}
          onClick={() => onModeChange('players')}
        >
          <span className="bot-mode-icon">👥</span>
          <strong>Jeu classique</strong>
          <small>Jouer avec d'autres joueurs</small>
        </button>

        <button
          type="button"
          className={`bot-mode-card ${
            gameMode === 'computer' ? 'selected' : ''
          }`}
          onClick={() => onModeChange('computer')}
        >
          <span className="bot-mode-icon">🤖</span>
          <strong>Contre l'ordinateur</strong>
          <small>Jouer contre le bot</small>
        </button>
      </div>
    </section>
  );
}

export default GameModeSelector;
