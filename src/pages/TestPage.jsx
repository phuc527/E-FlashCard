import { useState } from 'react';
import { CRITERIA, ESSAY, LIKERT, QUESTIONS, SURVEY, score } from '../data/test.js';
import { explain, supabase } from '../lib/supabase.js';

const GROUPS = { thuc_nghiem: 'Lớp thực nghiệm', doi_chung: 'Lớp đối chứng' };
const PHASES = { truoc: 'Trước thực nghiệm', sau: 'Sau thực nghiệm' };

export default function TestPage() {
  const [info, setInfo] = useState({ student: '', class_name: '', grp: 'thuc_nghiem', phase: 'truoc' });
  const [stage, setStage] = useState('info');
  const [answers, setAnswers] = useState({});
  const [essay, setEssay] = useState('');
  const [survey, setSurvey] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const needSurvey = info.phase === 'sau';
  const missing =
    QUESTIONS.length - Object.keys(answers).length + (needSurvey ? SURVEY.length - Object.keys(survey).length : 0);

  const submit = async (e) => {
    e.preventDefault();
    if (missing > 0) {
      setError(`Em còn ${missing} câu chưa trả lời.`);
      return;
    }
    setBusy(true);
    setError('');
    const s = score(answers);
    const { error: err } = await supabase.from('test_results').insert({
      student: info.student.trim(),
      class_name: info.class_name.trim(),
      grp: info.grp,
      phase: info.phase,
      s_meaning: s.meaning,
      s_system: s.system,
      s_usage: s.usage,
      essay: essay.trim() || null,
      survey: needSurvey ? survey : null,
      answers,
    });
    setBusy(false);
    if (err) {
      setError(explain(err));
      return;
    }
    setResult(s);
    setStage('done');
  };

  if (stage === 'info') {
    return (
      <form className="panel narrow" onSubmit={(e) => (e.preventDefault(), setStage('quiz'))}>
        <p className="eyebrow">Mục 3.4 · Thực nghiệm sư phạm</p>
        <h1>Bài kiểm tra vốn từ</h1>
        <p className="muted">Gồm 12 câu trắc nghiệm và 1 câu đặt câu, khoảng 15 phút.</p>
        <label className="field">
          <span>Họ và tên *</span>
          <input
            required
            maxLength={60}
            value={info.student}
            onChange={(e) => setInfo({ ...info, student: e.target.value })}
          />
        </label>
        <label className="field">
          <span>Lớp *</span>
          <input
            required
            maxLength={20}
            value={info.class_name}
            onChange={(e) => setInfo({ ...info, class_name: e.target.value })}
            placeholder="5A"
          />
        </label>
        <fieldset className="field">
          <legend>Nhóm (thầy cô hướng dẫn)</legend>
          <div className="seg">
            {Object.entries(GROUPS).map(([v, l]) => (
              <button
                key={v}
                type="button"
                className={info.grp === v ? 'is-on' : ''}
                onClick={() => setInfo({ ...info, grp: v })}
              >
                {l}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>Lần kiểm tra</legend>
          <div className="seg">
            {Object.entries(PHASES).map(([v, l]) => (
              <button
                key={v}
                type="button"
                className={info.phase === v ? 'is-on' : ''}
                onClick={() => setInfo({ ...info, phase: v })}
              >
                {l}
              </button>
            ))}
          </div>
        </fieldset>
        <button className="btn primary big">Bắt đầu làm bài</button>
      </form>
    );
  }

  if (stage === 'done') {
    const total = result.meaning + result.system + result.usage;
    return (
      <div className="done">
        <h1>Em đã nộp bài! 🎉</h1>
        <p>
          Điểm trắc nghiệm: <b>{Math.round((total / 12) * 100) / 10}</b>/10 ({total}/12 câu đúng)
        </p>
        <ul className="score-list">
          {Object.entries(CRITERIA).map(([k, l]) => (
            <li key={k}>
              {l}: <b>{result[k]}/4</b>
            </li>
          ))}
        </ul>
        <p className="muted">Câu đặt câu sẽ do thầy cô chấm.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="quiz">
      <h1>Bài kiểm tra – {PHASES[info.phase].toLowerCase()}</h1>
      <p className="muted">
        {info.student} · {info.class_name}
      </p>
      {Object.entries(CRITERIA).map(([c, label]) => (
        <section key={c} className="panel">
          <h2>{label}</h2>
          {QUESTIONS.map((q, i) =>
            q.c !== c ? null : (
              <fieldset key={i} className="q">
                <legend>
                  Câu {i + 1}. {q.q}
                </legend>
                {q.options.map((o, j) => (
                  <label key={o} className={`choice ${answers[i] === j ? 'is-on' : ''}`}>
                    <input
                      type="radio"
                      name={`q${i}`}
                      checked={answers[i] === j}
                      onChange={() => setAnswers({ ...answers, [i]: j })}
                    />
                    {o}
                  </label>
                ))}
              </fieldset>
            ),
          )}
        </section>
      ))}
      <section className="panel">
        <h2>Câu 13 (tự luận)</h2>
        <label className="field">
          <span>{ESSAY}</span>
          <textarea rows="3" maxLength={500} value={essay} onChange={(e) => setEssay(e.target.value)} />
        </label>
      </section>
      {needSurvey && (
        <section className="panel">
          <h2>Phiếu hỏi: Em thấy thế nào?</h2>
          {SURVEY.map((s, i) => (
            <fieldset key={s} className="q">
              <legend>{s}</legend>
              <div className="likert">
                {LIKERT.map((l, v) => (
                  <label key={l} className={`choice ${survey[i] === v + 1 ? 'is-on' : ''}`}>
                    <input
                      type="radio"
                      name={`s${i}`}
                      checked={survey[i] === v + 1}
                      onChange={() => setSurvey({ ...survey, [i]: v + 1 })}
                    />
                    {l}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </section>
      )}
      {error && <p className="alert err">{error}</p>}
      <button className="btn primary big" disabled={busy}>
        {busy ? 'Đang nộp…' : 'Nộp bài'}
      </button>
    </form>
  );
}
