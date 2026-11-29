
import './Scoring.css';

function ScoreBoard({ scoreResult }) {
  if (!scoreResult) return null;

  const { groups, winners, isTie } = scoreResult;

  const categories = [
    { key: 'mostCards', label: 'Majorité des cartes', icon: '🃏' },
    { key: 'mostDiamonds', label: 'Majorité des dinaris', icon: '♦️' },
    { key: 'mostSevens', label: 'Majorité des sept', icon: '7️⃣' },
    { key: 'sevenOfDiamonds', label: 'Sept de dinari (7♦)', icon: '💎' },
    { key: 'chkobbas', label: 'Chkobbas', icon: '⭐' },
  ];

  return (
    <section className="scoreboard">
      <div className="scoreboard-header">
        <h2>🏆 Résultats de la partie</h2>
        <p>Voici les scores de cette partie de Chkobba.</p>
      </div>

      <div className="scoreboard-winner">
        <h3>
          {isTie ? '🤝 Égalité !' : '🎉 Félicitations !'}
        </h3>

        <p>
          {isTie
            ? `Égalité entre : ${winners.map(w => w.name).join(' et ')}`
            : `Gagnant : ${winners[0].name}`}
        </p>
      </div>

      <div className="scoreboard-groups">
        {groups.map((group) => (
          <div className="score-group" key={group.id}>
            <h3>{group.name}</h3>

            <p className="score-group-players">
              {group.players.map(player => player.name).join(' & ')}
            </p>

            <div className="score-total">
              <span>Score total</span>
              <strong>{group.totalPoints} pts</strong>
            </div>

            <div className="score-details">
              {categories.map(category => (
                <div className="score-line" key={category.key}>
                  <span>
                    {category.icon} {category.label}
                  </span>

                  <strong>
                    {group.points[category.key]}
                  </strong>
                </div>
              ))}
            </div>

            <div className="score-statistics">
              <p>Cartes capturées : {group.statistics.cards}</p>
              <p>Dinaris : {group.statistics.diamonds}</p>
              <p>Sept : {group.statistics.sevens}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default ScoreBoard;
