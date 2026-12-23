import { useEffect, useRef, useState } from 'react';
import { DICTIONARY_DECK, SAMPLE_CARD } from '../data/decks.js';
import { ChibiImage } from '../components/Art.jsx';
import DrawPad from '../components/DrawPad.jsx';
import { DeckInfo } from './DeckPage.jsx';
import { BUCKET, explain, imageUrl, supabase } from '../lib/supabase.js';

const MINE = 'efc-my-cards';
const loadMine = () => {
  try {
    return JSON.parse(localStorage.getItem(MINE)) || [];
  } catch {
    return [];
  }
};

// Thu nhỏ ảnh (vẽ hoặc tải lên) trước khi gửi: tối đa `max` px, webp (jpeg nếu trình duyệt không hỗ trợ).
async function shrink(source, max = 600) {
  const bmp = source instanceof HTMLCanvasElement ? source : await createImageBitmap(source);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.85));
  if (blob && blob.type === 'image/webp') return blob;
  return new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
}

const blobToDataUrl = (b) =>
  new Promise((r) => {
    const fr = new FileReader();
    fr.onload = () => r(fr.result);
    fr.readAsDataURL(b);
  });

function DictCard({ card, imgSrc, status }) {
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
        {status && <span className="badge">{status}</span>}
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

const EMPTY = { word: '', meaning: '', sentence: '', related: '', author: '', class_name: '' };

export default function Dictionary() {
  const [form, setForm] = useState(() => ({ ...EMPTY, class_name: localStorage.getItem('efc-class') || '' }));
  const [mode, setMode] = useState('draw');
  const [drawn, setDrawn] = useState(false);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [shelf, setShelf] = useState({ loading: true, cards: [], error: '' });
  const [mine, setMine] = useState(loadMine);
  const [classFilter, setClassFilter] = useState('');
  const canvasRef = useRef(null);

  const loadShelf = async () => {
    setShelf((s) => ({ ...s, loading: true }));
    const { data, error } = await supabase
      .from('student_cards')
      .select('id, word, meaning, sentence, related, image_path, author, class_name, created_at')
      .order('created_at', { ascending: false })
      .limit(200);
    setShelf({ loading: false, cards: data || [], error: explain(error) });
  };

  useEffect(() => {
    loadShelf();
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    try {
      const id = crypto.randomUUID();
      let image_path = null;
      let thumb = null;
      const source = mode === 'draw' && drawn ? canvasRef.current : mode === 'upload' ? file : null;
      if (source) {
        const blob = await shrink(source);
        image_path = `${id}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
        const up = await supabase.storage.from(BUCKET).upload(image_path, blob, { contentType: blob.type });
        if (up.error) throw up.error;
        thumb = await blobToDataUrl(await shrink(blob instanceof Blob ? blob : source, 200));
      }
      const row = {
        id,
        word: form.word.trim(),
        meaning: form.meaning.trim(),
        sentence: form.sentence.trim(),
        related: form.related.trim() || null,
        author: form.author.trim() || null,
        class_name: form.class_name.trim() || null,
        image_path,
      };
      const { error } = await supabase.from('student_cards').insert(row);
      if (error) throw error;
      localStorage.setItem('efc-class', row.class_name || '');
      const next = [{ ...row, thumb }, ...mine].slice(0, 50);
      localStorage.setItem(MINE, JSON.stringify(next));
      setMine(next);
      setForm({ ...EMPTY, author: form.author, class_name: form.class_name });
      setFile(null);
      if (mode === 'draw') setMode('none');
      setMsg({ ok: true, text: 'Đã gửi thẻ! Thẻ sẽ hiện trong Tủ thẻ của lớp sau khi thầy cô duyệt.' });
    } catch (err) {
      setMsg({ ok: false, text: explain(err) });
    } finally {
      setBusy(false);
    }
  };

  const approvedIds = new Set(shelf.cards.map((c) => c.id));
  const shown = shelf.cards.filter(
    (c) => !classFilter || (c.class_name || '').toLowerCase().includes(classFilter.toLowerCase()),
  );

  return (
    <div className="c-blue">
      <p className="eyebrow">Bộ thẻ {DICTIONARY_DECK.section}</p>
      <h1>{DICTIONARY_DECK.title}</h1>
      <DeckInfo deck={DICTIONARY_DECK} />

      <div className="dict-layout">
        <form className="panel" onSubmit={submit}>
          <h2>Tạo thẻ của em</h2>
          <p className="muted">Tra từ điển tiếng Việt, rồi điền thẻ theo mẫu bên cạnh.</p>
          <label className="field">
            <span>Từ *</span>
            <input required maxLength={40} value={form.word} onChange={set('word')} placeholder="VD: chăm chỉ" />
          </label>

          <fieldset className="field">
            <legend>Hình ảnh</legend>
            <div className="seg">
              {[
                ['draw', 'Em vẽ'],
                ['upload', 'Chọn ảnh'],
                ['none', 'Không dùng hình'],
              ].map(([v, l]) => (
                <button key={v} type="button" className={mode === v ? 'is-on' : ''} onClick={() => setMode(v)}>
                  {l}
                </button>
              ))}
            </div>
            {mode === 'draw' && <DrawPad canvasRef={canvasRef} onDraw={setDrawn} />}
            {mode === 'upload' && (
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
            )}
          </fieldset>

          <label className="field">
            <span>Nghĩa (theo từ điển) *</span>
            <textarea required maxLength={300} rows="2" value={form.meaning} onChange={set('meaning')} />
          </label>
          <label className="field">
            <span>Câu của em *</span>
            <textarea required maxLength={300} rows="2" value={form.sentence} onChange={set('sentence')} />
          </label>
          <label className="field">
            <span>Từ cùng chủ điểm</span>
            <input
              maxLength={200}
              value={form.related}
              onChange={set('related')}
              placeholder="VD: siêng năng, cần cù"
            />
          </label>
          <div className="two">
            <label className="field">
              <span>Tên gọi của em</span>
              <input
                maxLength={40}
                value={form.author}
                onChange={set('author')}
                placeholder="Chỉ ghi tên, không cần họ"
              />
            </label>
            <label className="field">
              <span>Lớp</span>
              <input maxLength={20} value={form.class_name} onChange={set('class_name')} placeholder="5A" />
            </label>
          </div>
          <button className="btn primary" disabled={busy}>
            {busy ? 'Đang gửi…' : 'Gửi thẻ'}
          </button>
          {msg && (
            <p className={msg.ok ? 'alert ok' : 'alert err'} role="status">
              {msg.text}
            </p>
          )}
        </form>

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
              <DictCard
                key={c.id}
                card={c}
                imgSrc={approvedIds.has(c.id) ? imageUrl(c.image_path) : c.thumb}
                status={approvedIds.has(c.id) ? 'Đã duyệt' : 'Chờ duyệt'}
              />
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
      {shelf.loading ? (
        <p className="muted">Đang tải…</p>
      ) : shelf.error ? (
        <p className="alert err">
          {shelf.error}{' '}
          <button type="button" className="btn ghost small" onClick={loadShelf}>
            Thử lại
          </button>
        </p>
      ) : shown.length === 0 ? (
        <p className="muted">Chưa có thẻ nào được duyệt. Hãy là bạn đầu tiên gửi thẻ!</p>
      ) : (
        <div className="dict-grid">
          {shown.map((c) => (
            <DictCard key={c.id} card={c} imgSrc={imageUrl(c.image_path)} />
          ))}
        </div>
      )}
    </div>
  );
}
