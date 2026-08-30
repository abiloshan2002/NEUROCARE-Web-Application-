import { useState, useEffect, useCallback } from 'react';
import './MemoryMatch.css';

const EMOJI_PAIRS = [
  { id: 1, emoji: '\u2615', label: 'Coffee Break' },
  { id: 2, emoji: '\uD83C\uDF3B', label: 'Sunshine' },
  { id: 3, emoji: '\uD83C\uDF3F', label: 'Nature' },
  { id: 4, emoji: '\uD83C\uDFB8', label: 'Music' },
  { id: 5, emoji: '\uD83D\uDCD6', label: 'Reading' },
  { id: 6, emoji: '\uD83C\uDFC3', label: 'Exercise' },
  { id: 7, emoji: '\uD83E\uDDD8', label: 'Meditation' },
  { id: 8, emoji: '\uD83C\uDF39', label: 'Flowers' },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildDeck(pairCount) {
  const selected = shuffle(EMOJI_PAIRS).slice(0, pairCount);
  const pairs = selected.flatMap((p) => [
    { ...p, uid: p.id + '-a' },
    { ...p, uid: p.id + '-b' },
  ]);
  return shuffle(pairs);
}

export default function MemoryMatch({ onClose }) {
  const [difficulty, setDifficulty] = useState(null);
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState(new Set());
  const [moves, setMoves] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const pairCount = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 6 : 8;

  const startGame = useCallback(() => {
    setCards(buildDeck(pairCount));
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
    setIsLocked(false);
    setIsComplete(false);
  }, [pairCount]);

  useEffect(() => {
    if (difficulty) startGame();
  }, [difficulty, startGame]);

  useEffect(() => {
    if (cards.length > 0 && matched.size === cards.length) {
      setIsComplete(true);
    }
  }, [matched, cards]);

  const handleFlip = (index) => {
    if (isLocked || flipped.includes(index) || matched.has(cards[index].id)) return;

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [i, j] = newFlipped;

      if (cards[i].id === cards[j].id) {
        setMatched((prev) => new Set([...prev, cards[i].id]));
        setFlipped([]);
      } else {
        setIsLocked(true);
        setTimeout(() => {
          setFlipped([]);
          setIsLocked(false);
        }, 800);
      }
    }
  };

  if (!difficulty) {
    return (
      <div className="memory-game">
        <div className="memory-header">
          <div className="memory-top-row">
            <button className="btn-back" onClick={onClose}>&larr; Back</button>
            <h3>Memory Match</h3>
          </div>
          <p className="memory-subtitle">Match the wellness pairs to clear the board</p>
        </div>
        <div className="difficulty-select">
          <button className="diff-btn" onClick={() => setDifficulty('easy')}>
            <span className="diff-icon">&#127774;</span>
            <span className="diff-label">Easy</span>
            <span className="diff-desc">4 pairs</span>
          </button>
          <button className="diff-btn" onClick={() => setDifficulty('medium')}>
            <span className="diff-icon">&#9889;</span>
            <span className="diff-label">Medium</span>
            <span className="diff-desc">6 pairs</span>
          </button>
          <button className="diff-btn" onClick={() => setDifficulty('hard')}>
            <span className="diff-icon">&#128293;</span>
            <span className="diff-label">Hard</span>
            <span className="diff-desc">8 pairs</span>
          </button>
        </div>
      </div>
    );
  }

  const gridCols = pairCount <= 4 ? 4 : pairCount <= 6 ? 4 : 4;

  return (
    <div className="memory-game">
      <div className="memory-header">
        <div className="memory-top-row">
          <button className="btn-back" onClick={onClose}>&larr; Back</button>
          <h3>Memory Match</h3>
        </div>
        <div className="memory-stats">
          <span className="stat">Moves: {moves}</span>
          <span className="stat">Matched: {matched.size}/{cards.length / 2}</span>
        </div>
      </div>

      {isComplete ? (
        <div className="memory-complete">
          <div className="complete-icon">&#127881;</div>
          <h4>Congratulations!</h4>
          <p>You matched all pairs in <strong>{moves}</strong> moves.</p>
          <div className="complete-actions">
            <button className="btn btn-primary" onClick={() => { setDifficulty(null); }}>
              Play Again
            </button>
            <button className="btn btn-secondary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      ) : (
        <>
          <div
            className="memory-grid"
            style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)` }}
          >
            {cards.map((card, i) => {
              const isFlipped = flipped.includes(i) || matched.has(card.id);
              const isMatched = matched.has(card.id);
              return (
                <button
                  key={card.uid}
                  className={`memory-card ${isFlipped ? 'flipped' : ''} ${isMatched ? 'matched' : ''}`}
                  onClick={() => handleFlip(i)}
                  disabled={isMatched}
                >
                  <div className="card-front">?</div>
                  <div className="card-back">
                    <span className="card-emoji">{card.emoji}</span>
                    <span className="card-label">{card.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="memory-actions">
            <button className="btn btn-secondary btn-sm" onClick={() => setDifficulty(null)}>
              Restart
            </button>
          </div>
        </>
      )}
    </div>
  );
}
