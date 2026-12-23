import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ALL_DECKS, DECKS, shuffle } from '../data/decks.js';
import { ChibiImage } from '../components/Art.jsx';
import { dueKeys, loadReview } from '../lib/review.js';

const HERO_ART = [
  'sach-tieng-viet',
  'chu-cai',
  'but-chi',
  'la-cay',
  'la-thu',
  'ban-chan',
  'chan-ban',
  'khuon-mat',
  'mat-trang',
  'doi-mat',
  'mat-kinh',
  'ban-hoc',
];

// Dải "chủ điểm": mỗi chủ điểm một nhóm hình, xáo ngẫu nhiên.
const TOPICS = [
  { title: 'Thiên nhiên kì thú', color: 'green', art: ['nui', 'suoi', 'bien', 'rung', 'vuon-hoa', 'dong-lua'] },
  { title: 'Từ đồng nghĩa', color: 'orange', art: ['khieng', 'vac', 'cong', 'doi', 'be', 'lua-chin'] },
  { title: 'Từ đa nghĩa', color: 'pink', art: ['la-cay', 'la-thu', 'doi-mat', 'mat-kinh', 'chan-nui', 'qua-na'] },
  { title: 'Từ điển của em', color: 'blue', art: ['quyen-vo', 'bang-chu', 'ban-hoc', 'hoc-hoi', 'but-chi', 'chu-cai'] },
];

export default function Home() {
  const due = dueKeys(loadReview()).length;
  const [hero] = useState(() => shuffle(HERO_ART).slice(0, 6));
  const [decks] = useState(() => shuffle(ALL_DECKS));
  const [topics] = useState(() => TOPICS.map((t) => ({ ...t, art: shuffle(t.art).slice(0, 4) })));
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Môn Tiếng Việt lớp 5 · Luyện từ và câu</p>
          <h1 className="hand">Cùng học từ ngữ tiếng Việt với thẻ chibi!</h1>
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
          {hero.map((n) => (
            <ChibiImage key={n} name={n} />
          ))}
        </div>
      </section>

      <h2 className="section-title hand">Các bộ thẻ</h2>
      <div className="deck-grid">
        {decks.map((d) => (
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

      <h2 className="section-title hand">Chủ điểm em sẽ gặp</h2>
      <div className="topics">
        {topics.map((t) => (
          <section key={t.title} className={`topic c-${t.color}`}>
            <h3>{t.title}</h3>
            <div className="topic-art" aria-hidden="true">
              {t.art.map((n) => (
                <ChibiImage key={n} name={n} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="note">
        Lớp ít thiết bị? Giáo viên bấm <b>Trình chiếu</b> trong mỗi bộ thẻ để chiếu cho cả lớp; học sinh trả lời bằng
        bảng con hoặc thẻ in.
      </p>
    </>
  );
}
