import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ALL_DECKS } from '../data/decks.js';
import { CRITERIA, SURVEY, toTen } from '../data/test.js';
import { explain, imageUrl, supabase } from '../lib/supabase.js';
import { cohenD, effectLabel, mean, sd, welch } from '../lib/stats.js';

const PRINCIPLES = [
  'Bám sát yêu cầu cần đạt và nội dung bài học.',
  'Bảo đảm tính chính xác về nghĩa của từ; đối chiếu với từ điển tiếng Việt.',
  'Đặt từ trong ngữ cảnh, hướng đến việc sử dụng từ.',
  'Mỗi thẻ chỉ tập trung vào một đơn vị kiến thức; hình ảnh có tác dụng làm rõ nghĩa.',
  'Phù hợp với học sinh lớp 5, có mức độ phân hoá.',
  'Khả thi trong các điều kiện thiết bị khác nhau và an toàn dữ liệu.',
];

const PROCESS = [
  ['Xác định yêu cầu cần đạt và mục đích sử dụng thẻ', 'Mục tiêu của bộ thẻ'],
  ['Lựa chọn từ ngữ theo bài học và chủ điểm', 'Danh sách 8 – 12 từ'],
  ['Biên soạn nội dung hai mặt thẻ; đối chiếu từ điển', 'Kịch bản bộ thẻ'],
  ['Chọn công cụ, thiết kế giao diện, hình ảnh, âm thanh', 'Bộ thẻ bản nháp'],
  ['Xin ý kiến chuyên gia, dùng thử và chỉnh sửa', 'Bộ thẻ hoàn thiện'],
  ['Tạo mã QR, viết hướng dẫn sử dụng', 'Bộ thẻ sẵn sàng đưa vào dạy học'],
];

const LEVELS = [
  [
    'Hiểu nghĩa của từ',
    'Nhận ra nghĩa khi có hình ảnh, gợi ý',
    'Giải thích được nghĩa trong ngữ cảnh quen thuộc',
    'Giải thích được nghĩa trong ngữ cảnh mới',
  ],
  [
    'Hệ thống hoá vốn từ',
    'Xếp được một số từ vào nhóm cho sẵn',
    'Xếp đúng nhóm và gọi được tên nhóm',
    'Tự lập nhóm, bổ sung từ và giải thích',
  ],
  [
    'Sử dụng từ',
    'Đặt được câu đơn giản theo mẫu',
    'Đặt câu đúng, dùng từ phù hợp nghĩa',
    'Chọn từ phù hợp sắc thái khi nói, viết đoạn',
  ],
];

const SOLUTIONS = [
  'Bồi dưỡng cho giáo viên kĩ năng thiết kế thẻ và tổ chức hoạt động với thẻ.',
  'Xây dựng kho e-flashcard dùng chung ở tổ chuyên môn, có kiểm duyệt nội dung (mục Duyệt thẻ bên dưới).',
  'Kết hợp e-flashcard với hoạt động nói, viết và với thẻ giấy (in trang mã QR / trình chiếu).',
  'Phối hợp với phụ huynh để học sinh ôn tập hợp lí ở nhà (mục Ôn tập).',
];

const f2 = (x) => (x == null || Number.isNaN(x) ? '–' : x.toFixed(2));

function PinGate({ onPin }) {
  const [pin, setPin] = useState('');
  return (
    <form
      className="row"
      onSubmit={(e) => {
        e.preventDefault();
        onPin(pin);
      }}
    >
      <input
        type="password"
        placeholder="Mã PIN giáo viên"
        value={pin}
        onChange={(e) => setPin(e.target.value)}
        aria-label="Mã PIN giáo viên"
        required
      />
      <button className="btn primary">Mở</button>
    </form>
  );
}

function Moderation({ pin, onFail }) {
  const [cards, setCards] = useState(null);
  const [error, setError] = useState('');
  const load = async () => {
    const { data, error: err } = await supabase.rpc('teacher_cards', { pin });
    if (err) return /Sai mã PIN/.test(err.message) ? onFail(explain(err)) : setError(explain(err));
    setCards(data);
  };
  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (id, approve) => {
    if (!approve && !window.confirm('Xoá thẻ này?')) return;
    const { error: err } = await supabase.rpc('teacher_moderate', { pin, card_id: id, approve });
    if (err) setError(explain(err));
    else load();
  };

  if (error) return <p className="alert err">{error}</p>;
  if (!cards) return <p className="muted">Đang tải…</p>;
  if (!cards.length) return <p className="muted">Chưa có thẻ nào do học sinh gửi.</p>;
  const pending = cards.filter((c) => !c.approved).length;
  return (
    <>
      <p>
        <b>{pending}</b> thẻ đang chờ duyệt · {cards.length - pending} thẻ đã duyệt.
      </p>
      <div className="mod-list">
        {cards.map((c) => (
          <article key={c.id} className={`mod ${c.approved ? 'is-ok' : ''}`}>
            {c.image_path ? (
              <img src={imageUrl(c.image_path)} alt="" loading="lazy" />
            ) : (
              <div className="no-img">—</div>
            )}
            <div>
              <h3>{c.word}</h3>
              <p>
                <b>Nghĩa:</b> {c.meaning}
              </p>
              <p>
                <b>Câu:</b> {c.sentence}
              </p>
              {c.related && (
                <p>
                  <b>Cùng chủ điểm:</b> {c.related}
                </p>
              )}
              <p className="muted">
                {c.author || 'Không tên'} · {c.class_name || '–'} · {new Date(c.created_at).toLocaleString('vi-VN')}
              </p>
            </div>
            <div className="mod-actions">
              {!c.approved && (
                <button type="button" className="btn success small" onClick={() => act(c.id, true)}>
                  Duyệt
                </button>
              )}
              <button type="button" className="btn warn small" onClick={() => act(c.id, false)}>
                Xoá
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function csv(rows) {
  const head = [
    'ho_ten',
    'lop',
    'nhom',
    'lan',
    'hieu_nghia',
    'he_thong_hoa',
    'su_dung',
    'diem_10',
    'tu_luan',
    'muc_tu_luan',
    ...SURVEY.map((_, i) => `phieu_${i + 1}`),
    'thoi_gian',
  ];
  const esc = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const lines = rows.map((r) =>
    [
      r.student,
      r.class_name,
      r.grp,
      r.phase,
      r.s_meaning,
      r.s_system,
      r.s_usage,
      toTen(r),
      r.essay,
      r.essay_level,
      ...SURVEY.map((_, i) => r.survey?.[i]),
      r.created_at,
    ]
      .map(esc)
      .join(','),
  );
  const blob = new Blob(['\ufeff' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'ket-qua-thuc-nghiem.csv';
  a.click();
}

function Results({ pin, onFail }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const load = async () => {
    const { data, error: err } = await supabase.rpc('teacher_results', { pin });
    if (err) return /Sai mã PIN/.test(err.message) ? onFail(explain(err)) : setError(explain(err));
    setRows(data);
  };
  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const grade = async (id, level) => {
    const { error: err } = await supabase.rpc('teacher_grade', { pin, result_id: id, level: +level });
    if (err) setError(explain(err));
    else setRows(rows.map((r) => (r.id === id ? { ...r, essay_level: +level } : r)));
  };
  const remove = async (id) => {
    if (!window.confirm('Xoá bài làm này?')) return;
    const { error: err } = await supabase.rpc('teacher_delete_result', { pin, result_id: id });
    if (err) setError(explain(err));
    else setRows(rows.filter((r) => r.id !== id));
  };

  if (error) return <p className="alert err">{error}</p>;
  if (!rows) return <p className="muted">Đang tải…</p>;
  if (!rows.length) return <p className="muted">Chưa có bài kiểm tra nào được nộp.</p>;

  const pick = (grp, phase) => rows.filter((r) => r.grp === grp && r.phase === phase);
  const keys = { meaning: 's_meaning', system: 's_system', usage: 's_usage' };

  return (
    <>
      <div className="row">
        <button type="button" className="btn ghost" onClick={() => csv(rows)}>
          ⬇ Xuất CSV (Excel/SPSS)
        </button>
        <button type="button" className="btn ghost" onClick={load}>
          ↻ Tải lại
        </button>
      </div>
      {['truoc', 'sau'].map((phase) => {
        const tn = pick('thuc_nghiem', phase).map(toTen);
        const dc = pick('doi_chung', phase).map(toTen);
        const t = welch(tn, dc);
        const d = cohenD(tn, dc);
        return (
          <section key={phase} className="panel">
            <h3>{phase === 'truoc' ? 'Kiểm tra trước thực nghiệm' : 'Kiểm tra sau thực nghiệm'} (thang 10)</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Nhóm</th>
                    <th>N</th>
                    <th>Điểm TB</th>
                    <th>Độ lệch chuẩn</th>
                    {Object.values(CRITERIA).map((c) => (
                      <th key={c}>{c} (TB/4)</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['thuc_nghiem', 'Thực nghiệm', tn],
                    ['doi_chung', 'Đối chứng', dc],
                  ].map(([g, label, xs]) => (
                    <tr key={g}>
                      <td>{label}</td>
                      <td>{xs.length}</td>
                      <td>{xs.length ? f2(mean(xs)) : '–'}</td>
                      <td>{f2(sd(xs))}</td>
                      {Object.keys(CRITERIA).map((c) => {
                        const v = pick(g, phase).map((r) => r[keys[c]]);
                        return <td key={c}>{v.length ? f2(mean(v)) : '–'}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {t ? (
              <p>
                Kiểm định t (Welch): t = <b>{f2(t.t)}</b>, df = {f2(t.df)}, p ={' '}
                <b>{t.p < 0.001 ? '< 0,001' : f2(t.p)}</b> →{' '}
                {t.p < 0.05 ? 'khác biệt có ý nghĩa thống kê (p < 0,05)' : 'khác biệt không có ý nghĩa thống kê'}.
                Cohen’s d = <b>{f2(d)}</b>
                {d != null && ` (mức ảnh hưởng ${effectLabel(d)})`}.
                {phase === 'truoc' && t.p >= 0.05 && ' Hai lớp tương đương trước thực nghiệm.'}
              </p>
            ) : (
              <p className="muted">Cần ít nhất 2 bài ở mỗi nhóm để kiểm định.</p>
            )}
          </section>
        );
      })}

      <section className="panel">
        <h3>Phiếu hỏi học sinh (sau thực nghiệm, thang 1–5)</h3>
        <ul>
          {SURVEY.map((s, i) => {
            const v = rows.filter((r) => r.survey && r.survey[i]).map((r) => r.survey[i]);
            return (
              <li key={s}>
                {s} <b>{v.length ? f2(mean(v)) : '–'}</b> <span className="muted">(n = {v.length})</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="panel">
        <h3>Chấm câu tự luận theo Bảng 3.6 & danh sách bài</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Học sinh</th>
                <th>Nhóm · Lần</th>
                <th>Điểm</th>
                <th>Câu tự luận</th>
                <th>Mức</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.student} <span className="muted">({r.class_name})</span>
                  </td>
                  <td>
                    {r.grp === 'thuc_nghiem' ? 'TN' : 'ĐC'} · {r.phase === 'truoc' ? 'Trước' : 'Sau'}
                  </td>
                  <td>{toTen(r)}</td>
                  <td>{r.essay || <span className="muted">(trống)</span>}</td>
                  <td>
                    <select
                      value={r.essay_level || ''}
                      onChange={(e) => grade(r.id, e.target.value)}
                      aria-label={`Mức của ${r.student}`}
                    >
                      <option value="" disabled>
                        –
                      </option>
                      <option value="1">Mức 1</option>
                      <option value="2">Mức 2</option>
                      <option value="3">Mức 3</option>
                    </select>
                  </td>
                  <td>
                    <button type="button" className="btn ghost small" onClick={() => remove(r.id)} aria-label="Xoá bài">
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export default function Teacher() {
  const [pin, setPin] = useState(() => sessionStorage.getItem('efc-pin') || '');
  const [tab, setTab] = useState('cards');
  const [pinError, setPinError] = useState('');
  const origin = window.location.origin;
  const links = [
    ...ALL_DECKS.map((d) => [d.title, d.cards ? `/bo-the/${d.slug}` : `/${d.slug}`]),
    ['Ôn tập', '/on-tap'],
    ['Bài kiểm tra', '/kiem-tra'],
  ];

  const savePin = (p) => {
    sessionStorage.setItem('efc-pin', p);
    setPinError('');
    setPin(p);
  };
  const fail = (m) => {
    sessionStorage.removeItem('efc-pin');
    setPin('');
    setPinError(m);
  };

  return (
    <div className="teacher">
      <h1>Dành cho giáo viên</h1>

      <section className="panel no-print">
        <h2>3.1.1. Nguyên tắc thiết kế</h2>
        <ol>
          {PRINCIPLES.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
        <h2>3.1.2. Quy trình thiết kế (Bảng 3.1)</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Bước</th>
                <th>Công việc</th>
                <th>Sản phẩm</th>
              </tr>
            </thead>
            <tbody>
              {PROCESS.map(([w, p], i) => (
                <tr key={w}>
                  <td>{i + 1}</td>
                  <td>{w}</td>
                  <td>{p}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="row between">
          <h2>Mã QR các bộ thẻ (bước 6)</h2>
          <button type="button" className="btn ghost no-print" onClick={() => window.print()}>
            🖨 In mã QR
          </button>
        </div>
        <div className="qr-grid">
          {links.map(([title, path]) => (
            <figure key={path} className="qr">
              <QRCodeSVG value={origin + path} size={132} marginSize={2} />
              <figcaption>
                <b>{title}</b>
                <small>{origin + path}</small>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="panel no-print">
        <h2>3.3. Cách sử dụng trên lớp</h2>
        <p>
          Mỗi thẻ đi qua 5 bước: <b>quan sát & dự đoán → lật thẻ & đối chiếu → giải thích → vận dụng → ôn lại</b>. Lớp
          ít thiết bị: mở bộ thẻ, bấm <b>📽 Trình chiếu</b> (toàn màn hình, phím 1–3 chọn đáp án, Space lật thẻ, ←/→
          chuyển thẻ); học sinh giơ bảng con. Ví dụ:{' '}
          <Link to="/bo-the/tu-va-hinh?trinh-chieu=1">trình chiếu bộ “Từ và hình”</Link>.
        </p>
      </section>

      <section className="panel no-print">
        <h2>3.4. Tiêu chí đánh giá năng lực ngôn ngữ (Bảng 3.6)</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tiêu chí</th>
                <th>Mức 1</th>
                <th>Mức 2</th>
                <th>Mức 3</th>
              </tr>
            </thead>
            <tbody>
              {LEVELS.map((r) => (
                <tr key={r[0]}>{r.map((c, i) => (i ? <td key={c}>{c}</td> : <th key={c}>{c}</th>))}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel no-print">
        <h2>Duyệt thẻ học sinh & kết quả thực nghiệm</h2>
        {!pin ? (
          <>
            <p className="muted">Nhập mã PIN đã đặt trong file supabase/schema.sql.</p>
            <PinGate onPin={savePin} />
            {pinError && <p className="alert err">{pinError}</p>}
          </>
        ) : (
          <>
            <div className="row between">
              <div className="seg">
                <button type="button" className={tab === 'cards' ? 'is-on' : ''} onClick={() => setTab('cards')}>
                  Duyệt thẻ (3.2.4)
                </button>
                <button type="button" className={tab === 'results' ? 'is-on' : ''} onClick={() => setTab('results')}>
                  Kết quả thực nghiệm (3.4.3)
                </button>
              </div>
              <button type="button" className="btn ghost small" onClick={() => fail('')}>
                Khoá
              </button>
            </div>
            {tab === 'cards' ? <Moderation pin={pin} onFail={fail} /> : <Results pin={pin} onFail={fail} />}
          </>
        )}
      </section>

      <section className="panel no-print">
        <h2>3.5. Giải pháp nâng cao hiệu quả</h2>
        <ul>
          {SOLUTIONS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
