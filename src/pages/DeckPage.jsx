import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { cardKey, deckBySlug } from '../data/decks.js';
import FlipCard from '../components/FlipCard.jsx';
import { recordReview } from '../lib/review.js';

export function DeckInfo({ deck }) {
  return (
    <details className="deck-info">
      <summary>Thông tin bộ thẻ (mục {deck.section})</summary>
      <dl>
        <dt>Mục tiêu</dt>
        <dd>{deck.goal}</dd>
        <dt>Thời gian</dt>
        <dd>{deck.time}</dd>
        <dt>Giai đoạn sử dụng</dt>
        <dd>{deck.stage}</dd>
        <dt>Ứng dụng</dt>
        <dd>{deck.lesson}</dd>
      </dl>
    </details>
  );
}

export default function DeckPage() {
  const { slug } = useParams();
  const deck = deckBySlug(slug);
  const [params, setParams] = useSearchParams();
  const presenting = params.has('trinh-chieu');
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState({});

  useEffect(() => {
    setIdx(0);
    setResults({});
  }, [slug]);

  useEffect(() => {
    if (!presenting || !deck) return undefined;
    const onKey = (e) => {
      if (e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(i + 1, deck.cards.length - 1));
      if (e.key === 'ArrowLeft') setIdx((i) => Math.max(i - 1, 0));
      if (e.key === 'Escape') stopPresenting();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }); // re-bind each render: cheap, keeps deck/stop fresh

  if (!deck) {
    return (
      <div className="empty">
        <p>Không có bộ thẻ này.</p>
        <Link to="/" className="btn primary">
          Về trang chủ
        </Link>
      </div>
    );
  }

  const startPresenting = () => {
    setParams({ 'trinh-chieu': '1' });
    document.documentElement.requestFullscreen?.().catch(() => {});
  };
  function stopPresenting() {
    setParams({});
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  const finished = idx >= deck.cards.length;
  const remembered = Object.values(results).filter(Boolean).length;
  const card = deck.cards[idx];

  const done = (ok) => {
    recordReview(cardKey(deck, card), ok);
    setResults((r) => ({ ...r, [card.id]: ok }));
    setIdx(idx + 1);
  };

  return (
    <div className={`deck-page c-${deck.color}`}>
      <div className="deck-head">
        <div>
          <p className="eyebrow">Bộ thẻ {deck.section}</p>
          <h1>{deck.title}</h1>
        </div>
        {presenting ? (
          <button type="button" className="btn ghost" onClick={stopPresenting}>
            Thoát trình chiếu (Esc)
          </button>
        ) : (
          <button type="button" className="btn ghost" onClick={startPresenting}>
            📽 Trình chiếu
          </button>
        )}
      </div>
      {!presenting && <DeckInfo deck={deck} />}

      {finished ? (
        <div className="done">
          <h2>Hoàn thành bộ thẻ! 🎉</h2>
          <p>
            Em đã nhớ <b>{remembered}</b>/{deck.cards.length} thẻ. Những thẻ “cần ôn lại” sẽ xuất hiện trong mục Ôn tập.
          </p>
          <div className="row">
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                setIdx(0);
                setResults({});
              }}
            >
              Học lại từ đầu
            </button>
            <Link to="/on-tap" className="btn ghost">
              Đi tới Ôn tập
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div
            className="progress"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={deck.cards.length}
            aria-valuenow={idx + 1}
          >
            <span style={{ width: `${((idx + 1) / deck.cards.length) * 100}%` }} />
            <b>
              Thẻ {idx + 1}/{deck.cards.length}
            </b>
          </div>
          <FlipCard key={card.id} card={card} onDone={done} presenting={presenting} />
          <div className="row between">
            <button type="button" className="btn ghost" onClick={() => setIdx(idx - 1)} disabled={idx === 0}>
              ← Thẻ trước
            </button>
            {presenting && <span className="hint">Phím: 1–3 chọn · Space lật · ← → chuyển thẻ</span>}
            <button type="button" className="btn ghost" onClick={() => setIdx(idx + 1)}>
              Bỏ qua →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
