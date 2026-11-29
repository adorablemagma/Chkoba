import { useState } from 'react';

function GameSetup({ onStartGame }) {
  const [playerCount, setPlayerCount] = useState(2);
  const [names, setNames] = useState(['', '', '', '']);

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

    onStartGame(players);
  }

  return (
    <form className="setup-form" onSubmit={handleSubmit}>
      <div className="section-number">01 <span aria-hidden="true">♠</span></div>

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
          <legend className="arabic" lang="ar" dir="rtl">عدد اللاعبين</legend>
        </div>

        <div className="player-count-options">
          {[2, 4].map((count) => (
            <label
              className={`count-option ${playerCount === count ? 'selected' : ''}`}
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
              <span className={`count-icon ${count === 2 ? 'blue-icon' : 'red-icon'}`}>
                {count === 2 ? '🃏' : '👥'}
              </span>
            </label>
          ))}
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
        <span className="start-arabic" lang="ar" dir="rtl">ابدأ اللعبة</span>
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}

export default GameSetup;


