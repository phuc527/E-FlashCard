import { useState } from 'react';
import { ChibiImage } from './Art.jsx';

export default function DictCard({ card, imgSrc }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      type="button"
      className={`dict-card ${flipped ? 'is-flipped' : ''}`}
      onClick={() => setFlipped(!flipped)}
      aria-label={`Thẻ từ “${card.word}”, bấm để lật`}
    >
      <div className="face front">
        {imgSrc ? (
          <img src={imgSrc} alt="" loading="lazy" />
        ) : card.img ? (
          <ChibiImage name={card.img} />
        ) : (
          <div className="no-img">🖍</div>
        )}
        <p className="word-big">{card.word}</p>
      </div>
      <div className="face back">
        <p>
          <b>Nghĩa:</b> {card.meaning}
        </p>
        <p>
          <b>Câu của em:</b> {card.sentence}
        </p>
        {card.related && (
          <p>
            <b>Từ cùng chủ điểm:</b> {card.related}
          </p>
        )}
        {(card.author || card.class_name) && (
          <p className="by">
            — {card.author || 'Bạn nhỏ'} {card.class_name && `(${card.class_name})`}
          </p>
        )}
      </div>
    </button>
  );
}
