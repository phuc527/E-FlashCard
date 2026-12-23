import { useState } from 'react';
import { Link } from 'react-router-dom';
import FlipCard from '../components/FlipCard.jsx';
import { findCard, shuffle } from '../data/decks.js';
import { dueKeys, INTERVAL_DAYS, loadReview, recordReview } from '../lib/review.js';

export default function Review() {
  const [queue] = useState(() => shuffle(dueKeys(loadReview()).filter(findCard)));
  const [i, setI] = useState(0);
  const state = loadReview();
  const total = Object.keys(state).length;

  if (!total) {
    return (
      <div className="empty">
        <h1>Ôn tập</h1>
        <p>Em chưa học thẻ nào. Hãy học một bộ thẻ trước, rồi quay lại đây để ôn theo lịch.</p>
        <Link to="/" className="btn primary">
          Chọn bộ thẻ
        </Link>
      </div>
    );
  }

  const boxes = [1, 2, 3, 4, 5].map((b) => Object.values(state).filter((s) => s.box === b).length);
  const nextDue = Math.min(
    ...Object.values(state)
      .map((s) => s.due)
      .filter((d) => d >= Date.now()),
  );
  const entry = queue[i] && findCard(queue[i]);

  return (
    <div>
      <h1>Ôn tập ngắt quãng</h1>
      <p className="lead">
        Thẻ em nhớ được sẽ lên hộp cao hơn và quay lại sau {INTERVAL_DAYS.slice(1).join(', ')} ngày. Thẻ “cần ôn lại” về
        hộp 1.
      </p>
      <div className="boxes">
        {boxes.map((n, b) => (
          <div key={b} className="box">
            <b>{n}</b>
            <span>Hộp {b + 1}</span>
          </div>
        ))}
      </div>

      {entry ? (
        <>
          <p className="eyebrow">
            Thẻ {i + 1}/{queue.length} · Bộ “{entry.deck.title}”
          </p>
          <FlipCard
            key={queue[i]}
            card={entry.card}
            onDone={(ok) => {
              recordReview(queue[i], ok);
              setI(i + 1);
            }}
          />
        </>
      ) : (
        <div className="done">
          <h2>{queue.length ? 'Xong bài ôn hôm nay! 🎉' : 'Hôm nay chưa có thẻ cần ôn.'}</h2>
          {Number.isFinite(nextDue) && <p>Lần ôn tiếp theo: {new Date(nextDue).toLocaleDateString('vi-VN')}.</p>}
          <Link to="/" className="btn primary">
            Học bộ thẻ khác
          </Link>
        </div>
      )}
    </div>
  );
}
