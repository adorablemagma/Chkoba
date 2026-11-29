function GameStarted({ players, onNewGame }) {
  return (
    <section className="started-panel" aria-live="polite">
      <div className="section-number">02 <span aria-hidden="true">♠</span></div>

      <header className="setup-heading">
        <div>
          <h1>La partie est prête</h1>
          <p>Voici les joueurs inscrits.</p>
        </div>
        <div className="arabic-block" lang="ar" dir="rtl">
          <h1>اللعبة جاهزة</h1>
          <p>اللاعبون المشاركون</p>
        </div>
      </header>

      <ul className="player-list">
        {players.map((player, index) => (
          <li className="player-item" key={player.id}>
            <span className="player-avatar">{index + 1}</span>
            <span>{player.name}</span>
          </li>
        ))}
      </ul>

      <button className="start-button" type="button" onClick={onNewGame}>
        <span>Créer une autre partie</span>
        <span className="start-arabic" lang="ar" dir="rtl">إنشاء لعبة أخرى</span>
        <span aria-hidden="true">→</span>
      </button>
    </section>
  );
}

export default GameStarted;