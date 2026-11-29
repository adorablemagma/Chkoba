import { useState } from 'react';

function GameSetup({ onStartGame }) {
  const [playerCount, setPlayerCount] = useState(2);
  const [names, setNames] = useState(['', '', '', '']);
  const [gameMode, setGameMode] = useState('players');

  function updateName(index, value) {
    setNames((current) =>
      current.map((name, i) => (i === index ? value : name)),
    );
  }

  function handleSubmit(event) {
    event.preventDefault();

    const players = names.slice(0, playerCount).map((name, index) => ({
      id: index + 1,
      name: name.trim() || `Joueur ${index + 1}`,
    }));

    onStartGame(players, gameMode);
  }

  return (
    <form className="setup-form" onSubmit={handleSubmit}>
      <div className="section-number">
        01 <span aria-hidden="true">♠</span>
      </div>

      <header className="setup-heading">
        <div>
          <h1>Créer une partie</h1>
          <p>Choisissez les joueurs pour commencer.</p>
        </div>

        <div className="arabic-block" lang="ar" dir="rtl">
          <h1>إنشاء لعبة</h1>
          <p>اختر اللاعبين للبدء</p>
        </div>
      </header>

      <fieldset className="player-count-fieldset">
        <div className="count-heading">
          <legend>Nombre de joueurs</legend>
          <legend className="arabic" lang="ar" dir="rtl">
            عدد اللاعبين
          </legend>
        </div>

        <div className="player-count-options">
          {[2, 4].map((count) => (
            <label
              className={`count-option ${
                playerCount === count ? 'selected' : ''
              }`}
              key={count}
            >
              <input
                type="radio"
                name="playerCount"
                value={count}
                checked={playerCount === count}
                onChange={() => setPlayerCount(count)}
              />

              <span>{count} Joueurs</span>

              <span
                className={`count-icon ${
                  count === 2 ? 'blue-icon' : 'red-icon'
                }`}
                aria-hidden="true"
              >
                {count === 2 ? '🃏' : '👥'}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="game-mode-section">
        <legend className="game-mode-title">Mode de jeu</legend>

        <div className="game-mode-options">
          <label
            className={`game-mode-card ${
              gameMode === 'players' ? 'is-selected' : ''
            }`}
          >
            <input
              type="radio"
              name="gameMode"
              value="players"
              checked={gameMode === 'players'}
              onChange={() => setGameMode('players')}
            />

            <span className="game-mode-icon" aria-hidden="true">
              👥
            </span>

            <span className="game-mode-text">
              <strong>Jeu classique</strong>
              <small>Jouer avec un autre joueur</small>
            </span>

            <span className="game-mode-check" aria-hidden="true">
              ✓
            </span>
          </label>

          <label
            className={`game-mode-card ${
              gameMode === 'computer' ? 'is-selected' : ''
            }`}
          >
            <input
              type="radio"
              name="gameMode"
              value="computer"
              checked={gameMode === 'computer'}
              onChange={() => setGameMode('computer')}
            />

            <span className="game-mode-icon computer-icon" aria-hidden="true">
              🤖
            </span>

            <span className="game-mode-text">
              <strong>Contre l’ordinateur</strong>
              <small>Jouer contre le bot</small>
            </span>

            <span className="game-mode-check" aria-hidden="true">
              ✓
            </span>
          </label>
        </div>
      </fieldset>

      <div className="player-fields">
        {Array.from({ length: playerCount }, (_, index) => (
          <div className="player-field" key={index}>
            <label htmlFor={`player-${index}`}>
              <span>Joueur {index + 1}</span>
              <span className="arabic" lang="ar" dir="rtl">
                اللاعب {index + 1}
              </span>
            </label>

            <div className="player-input-row">
              <span className="player-avatar" aria-hidden="true">
                {index % 2 === 0 ? '👳🏻' : '👩🏻'}
              </span>

              <input
                id={`player-${index}`}
                className="form-control player-input"
                value={names[index]}
                onChange={(event) => updateName(index, event.target.value)}
                placeholder={`Entrez le nom du joueur ${index + 1}`}
                maxLength={24}
              />

              <span className="input-arabic" lang="ar" dir="rtl">
                أدخل اسم اللاعب {index + 1}
              </span>
            </div>
          </div>
        ))}
      </div>

      <button type="submit" className="start-button">
        <span>Démarrer la partie</span>
        <span className="start-arabic" lang="ar" dir="rtl">
          ابدأ اللعبة
        </span>
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}

export default GameSetup;