import { useState } from 'react';
import { DICTIONARY_DECK, SAMPLE_CARD, shuffle } from '../data/decks.js';
import CardForm from '../components/CardForm.jsx';
import DictCard from '../components/DictCard.jsx';
import { DeckInfo } from './DeckPage.jsx';
import { useCards } from '../lib/cards.js';
import { explain, imageUrl } from '../lib/supabase.js';

const MINE = 'efc-my-cards';
const loadMine = () => {
  try {
    return JSON.parse(localStorage.getItem(MINE)) || [];
  } catch {
    return [];
  }
};

export default function Dictionary() {
  const shelf = useCards();
  const [mine, setMine] = useState(() => shuffle(loadMine())); // xáo khi mở trang; thẻ mới gửi đứng đầu
  const [classFilter, setClassFilter] = useState('');

  const addMine = ({ row, thumb }) => {
    const next = [{ ...row, thumb }, ...mine].slice(0, 50);
    localStorage.setItem(MINE, JSON.stringify(next));
    setMine(next);
  };

  const shown = shelf.cards.filter(
    (c) => !classFilter || (c.class_name || '').toLowerCase().includes(classFilter.toLowerCase()),
  );

  return (
    <div className="c-blue">
      <p className="eyebrow">Bộ thẻ {DICTIONARY_DECK.section}</p>
      <h1>{DICTIONARY_DECK.title}</h1>
      <DeckInfo deck={DICTIONARY_DECK} />

      <div className="dict-layout">
        <CardForm onSent={addMine} />

        <aside>
          <h2>Thẻ mẫu</h2>
          <p className="muted">Bấm vào thẻ để lật.</p>
          <DictCard card={SAMPLE_CARD} />
        </aside>
      </div>

      {mine.length > 0 && (
        <>
          <h2 className="section-title">Thẻ của em</h2>
          <div className="dict-grid">
            {mine.map((c) => (
              <DictCard key={c.id} card={c} imgSrc={c.thumb || imageUrl(c.image_path)} />
            ))}
          </div>
        </>
      )}

      <div className="row between">
        <h2 className="section-title">Tủ thẻ của lớp</h2>
        <input
          className="filter"
          placeholder="Lọc theo lớp…"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          aria-label="Lọc theo lớp"
        />
      </div>
      {shelf.isError && (
        <p className="alert err">
          {explain(shelf.error)}{' '}
          <button type="button" className="btn ghost small" disabled={shelf.isFetching} onClick={() => shelf.refetch()}>
            {shelf.isFetching ? 'Đang tải…' : 'Thử lại'}
          </button>
        </p>
      )}
      {shelf.isPending ? (
        <p className="muted">Đang tải…</p>
      ) : shown.length > 0 ? (
        <div className="dict-grid">
          {shown.map((c) => (
            <DictCard key={c.id} card={c} imgSrc={imageUrl(c.image_path)} />
          ))}
        </div>
      ) : (
        shelf.data && (
          <p className="muted">
            {shelf.cards.length ? 'Không có thẻ nào của lớp này.' : 'Tủ thẻ còn trống. Hãy là bạn đầu tiên gửi thẻ!'}
          </p>
        )
      )}
    </div>
  );
}
