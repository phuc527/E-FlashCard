import { useEffect, useState } from 'react';
import { ChibiImage } from './Art.jsx';

// 3.3 – năm bước sử dụng e-flashcard theo định hướng phát triển năng lực ngôn ngữ.
export const STEPS = ['Quan sát & dự đoán', 'Lật thẻ & đối chiếu', 'Giải thích', 'Vận dụng', 'Ôn lại'];

function Sentence({ text, filled }) {
  const [a, b] = text.split('___');
  return (
    <p className="sentence">
      {a}
      <span className={`blank ${filled ? 'is-filled' : ''}`}>{filled || '……'}</span>
      {b}
    </p>
  );
}

export default function FlipCard({ card, onDone, presenting = false }) {
  const [picked, setPicked] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [why, setWhy] = useState('');
  const [use, setUse] = useState('');
  const imgs = [].concat(card.img || []);
  const correct = picked === card.answer;
  const step = !flipped ? 0 : use ? 3 : why ? 2 : 1;

  useEffect(() => {
    if (!presenting) return undefined;
    const onKey = (e) => {
      if (e.target.closest('input, textarea')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      }
      const n = Number(e.key);
      if (n >= 1 && n <= card.options.length) setPicked((p) => (p === null ? n - 1 : p));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [presenting, card]);

  return (
    <div className="flip-wrap">
      <ol className="steps" aria-label="Các bước sử dụng thẻ">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? 'is-current' : i < step ? 'is-done' : ''}>
            <span>{i + 1}</span> {s}
          </li>
        ))}
      </ol>

      <div className={`flip ${flipped ? 'is-flipped' : ''}`}>
        <section className="face front" aria-hidden={flipped}>
          {card.word && <p className="word-big">{card.word}</p>}
          {imgs.length > 0 && (
            <div className={`card-imgs n${imgs.length}`}>
              {imgs.map((n) => (
                <ChibiImage key={n} name={n} />
              ))}
            </div>
          )}
          <p className="prompt">{card.prompt}</p>
          {card.sentence && <Sentence text={card.sentence} filled={picked !== null ? card.options[picked] : null} />}
          <div className={`options ${card.options[0].length > 16 ? 'long' : ''}`}>
            {card.options.map((o, i) => {
              const state =
                picked === null ? '' : i === card.answer ? 'is-right' : i === picked ? 'is-wrong' : 'is-dim';
              return (
                <button
                  key={o}
                  type="button"
                  className={`option ${state}`}
                  disabled={picked !== null}
                  onClick={() => setPicked(i)}
                >
                  {presenting && <kbd>{i + 1}</kbd>} {o}
                </button>
              );
            })}
          </div>
          <p className="feedback" role="status">
            {picked === null
              ? 'Em hãy suy nghĩ và chọn một đáp án.'
              : correct
                ? '🎉 Đúng rồi! Lật thẻ để kiểm tra lí do nhé.'
                : '🤔 Chưa đúng. Lật thẻ để xem vì sao.'}
          </p>
          <button
            type="button"
            className="btn primary"
            onClick={() => setFlipped(true)}
            disabled={picked === null && !presenting}
          >
            Lật thẻ ↻
          </button>
        </section>

        <section className="face back" aria-hidden={!flipped}>
          <p className="answer">
            <span>Đáp án:</span> {card.options[card.answer]}
          </p>
          {card.senses ? (
            <div className="senses">
              {card.senses.map((s) => (
                <figure key={s.tag} className="sense">
                  <ChibiImage name={s.img} />
                  <figcaption>
                    <b className={s.tag === 'Nghĩa gốc' ? 'tag goc' : 'tag chuyen'}>{s.tag}</b> {s.text}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="meaning">{card.meaning}</p>
          )}
          {card.senses && card.meaning && <p className="meaning">{card.meaning}</p>}
          {card.synonyms && (
            <p>
              <b>Từ đồng nghĩa:</b> {card.synonyms}
            </p>
          )}
          {card.example && (
            <p className="example">
              <b>Ví dụ:</b> {card.example}
            </p>
          )}

          {presenting ? (
            <p className="task">
              <b>Nhiệm vụ:</b> {card.task}
            </p>
          ) : (
            <>
              <label className="field">
                <span>
                  <b>Giải thích:</b> Vì sao em chọn như vậy? (nói với bạn bên cạnh hoặc viết vào đây)
                </span>
                <textarea rows="2" value={why} onChange={(e) => setWhy(e.target.value)} />
              </label>
              <label className="field">
                <span>
                  <b>Vận dụng:</b> {card.task}
                </span>
                <textarea rows="2" value={use} onChange={(e) => setUse(e.target.value)} placeholder="Câu của em…" />
              </label>
            </>
          )}

          <div className="row">
            <button type="button" className="btn ghost" onClick={() => setFlipped(false)}>
              ↺ Xem mặt trước
            </button>
            {onDone && (
              <>
                <button type="button" className="btn warn" onClick={() => onDone(false)}>
                  Cần ôn lại
                </button>
                <button type="button" className="btn success" onClick={() => onDone(true)}>
                  Em đã nhớ ✓
                </button>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
