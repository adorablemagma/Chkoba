import './GameHistory.css';

function formatDate(date) {
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(date));
}

function GameHistory({ history, onClearHistory }) {
  if (history.length === 0) return null;

  return (
    <section className="game-history" aria-label="Historique des parties">
      <div className="history-heading">
        <div>
          <h2>Historique</h2>
          <p>Vos parties et vos coups sont conservés sur cet appareil.</p>
        </div>
        <button type="button" className="clear-history-button" onClick={onClearHistory}>
          Effacer
        </button>
      </div>

      <div className="history-list">
        {history.map((game) => (
          <article className="history-game" key={game.id}>
            <div className="history-game-header">
              <strong>{game.players.map((player) => player.name).join(' vs ')}</strong>
              <span>{game.finishedAt ? 'Terminée' : 'En cours'}</span>
            </div>
            <p className="history-date">{formatDate(game.startedAt)}</p>
            <p className="history-summary">
              {game.moves.length} coup{game.moves.length === 1 ? '' : 's'}
              {game.result?.winners?.length
                ? ` · ${game.result.isTie ? 'Égalité' : `Gagnant : ${game.result.winners[0].name}`}`
                : ''}
            </p>
            <details>
              <summary>Voir les coups</summary>
              {game.moves.length === 0 ? (
                <p>Aucun coup enregistré.</p>
              ) : (
                <ol className="move-list">
                  {game.moves.map((move, index) => (
                    <li key={`${game.id}-${index}`}>
                      <strong>{move.playerName}</strong> : {move.card.label} {move.card.suit}
                      {move.capturedCount > 0 ? ` · ${move.capturedCount} prise(s)` : ' · carte posée'}
                      {move.isChkobba ? ' · Chkobba !' : ''}
                    </li>
                  ))}
                </ol>
              )}
            </details>
          </article>
        ))}
      </div>
    </section>
  );
}

export default GameHistory;
