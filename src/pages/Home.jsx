import { Link } from 'react-router-dom';
import { ALL_DECKS, DECKS } from '../data/decks.js';
import { ChibiImage } from '../components/Art.jsx';
import { STEPS } from '../components/FlipCard.jsx';
import { dueKeys, loadReview } from '../lib/review.js';

const STEP_DETAIL = [
  'Xem mặt trước, tự suy nghĩ và chọn đáp án.',
  'Lật thẻ, kiểm tra dự đoán của mình.',
  'Nêu lí do lựa chọn, trao đổi với bạn.',
  'Đặt câu, nói hoặc viết đoạn có sử dụng từ.',
  'Gặp lại thẻ ở các tiết sau, khoảng cách tăng dần.',
];

export default function Home() {
  const due = dueKeys(loadReview()).length;
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Tiếng Việt 5 · Luyện từ và câu</p>
          <h1>Học từ ngữ bằng thẻ chibi</h1>
          <p className="lead">
            Bốn bộ e-flashcard giúp em hiểu nghĩa, hệ thống hoá và sử dụng từ: từ đồng nghĩa, từ đa nghĩa và cách dùng
            từ điển.
          </p>
          <div className="row">
            <Link to={`/bo-the/${DECKS[0].slug}`} className="btn primary big">
              Bắt đầu học
            </Link>
            <Link to="/on-tap" className="btn ghost big">
              Ôn tập hôm nay{due ? ` (${due} thẻ)` : ''}
            </Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          {['la-cay', 'la-thu', 'ban-chan', 'chan-ban', 'khuon-mat', 'mat-trang'].map((n) => (
            <ChibiImage key={n} name={n} />
          ))}
        </div>
      </section>

      <h2 className="section-title">Các bộ thẻ</h2>
      <div className="deck-grid">
        {ALL_DECKS.map((d) => (
          <Link key={d.slug} to={d.cards ? `/bo-the/${d.slug}` : `/${d.slug}`} className={`deck-card c-${d.color}`}>
            <ChibiImage name={d.cover} />
            <div>
              <h3>{d.title}</h3>
              <p>{d.goal}</p>
              <p className="meta">
                ⏱ {d.time} · {d.stage}
                {d.cards ? ` · ${d.cards.length} thẻ` : ' · Em tự tạo thẻ'}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <h2 className="section-title">Học với thẻ theo 5 bước</h2>
      <ol className="five-steps">
        {STEPS.map((s, i) => (
          <li key={s}>
            <span className="num">{i + 1}</span>
            <b>{s}</b>
            <p>{STEP_DETAIL[i]}</p>
          </li>
        ))}
      </ol>
      <p className="note">
        Lớp ít thiết bị? Giáo viên bấm <b>Trình chiếu</b> trong mỗi bộ thẻ để chiếu cho cả lớp; học sinh trả lời bằng
        bảng con hoặc thẻ in.
      </p>
    </>
  );
}
