import { useRef, useState } from 'react';
import DrawPad from './DrawPad.jsx';
import { useSendCard } from '../lib/cards.js';
import { explain } from '../lib/supabase.js';

const EMPTY = { word: '', meaning: '', sentence: '', related: '', author: '', class_name: '' };

export default function CardForm({ onSent }) {
  const [form, setForm] = useState(() => ({ ...EMPTY, class_name: localStorage.getItem('efc-class') || '' }));
  const [mode, setMode] = useState('draw');
  const [drawn, setDrawn] = useState(false);
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const canvasRef = useRef(null);

  const send = useSendCard((sent) => {
    localStorage.setItem('efc-class', sent.row.class_name || '');
    onSent(sent);
    setForm({ ...EMPTY, author: form.author, class_name: form.class_name });
    setFile(null);
    setFileKey((k) => k + 1);
    if (mode === 'draw') setMode('none');
  });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const source = mode === 'draw' && drawn ? canvasRef.current : mode === 'upload' ? file : null;
    send.mutate({ form, source });
  };

  return (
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
          <input key={fileKey} type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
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
        <input maxLength={200} value={form.related} onChange={set('related')} placeholder="VD: siêng năng, cần cù" />
      </label>
      <div className="two">
        <label className="field">
          <span>Tên gọi của em</span>
          <input maxLength={40} value={form.author} onChange={set('author')} placeholder="Chỉ ghi tên, không cần họ" />
        </label>
        <label className="field">
          <span>Lớp</span>
          <input maxLength={20} value={form.class_name} onChange={set('class_name')} placeholder="5A" />
        </label>
      </div>
      <button className="btn primary" disabled={send.isPending}>
        {send.isPending ? 'Đang gửi…' : 'Gửi thẻ'}
      </button>
      {send.isSuccess && (
        <p className="alert ok" role="status">
          Đã gửi thẻ! Thẻ của em đã có trong Tủ thẻ của lớp.
        </p>
      )}
      {send.isError && (
        <p className="alert err" role="status">
          {explain(send.error)}
        </p>
      )}
    </form>
  );
}
