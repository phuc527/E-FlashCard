import { useState } from 'react';
import { shuffle } from '../data/decks.js';

// Minh hoạ chibi (SVG) cùng phong cách với bộ ảnh mẫu: viền nâu, nền blob pastel, vệt vàng lấp lánh.
// Ảnh raster (webp) nằm trong public/chibi – thêm tên vào PHOTOS để dùng ảnh thay cho SVG.
const PHOTOS = new Set(['la-cay', 'la-thu', 'ban-chan', 'chan-ban', 'khuon-mat', 'mat-trang', 'doi-mat', 'mat-kinh']);

const INK = '#5b3a24';
const SKIN = '#ffe1c9';
const BLUSH = '#ff9fb0';
const S = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };
const BLOB = 'M34 20 C82 4 166 6 208 20 C234 34 238 124 222 150 C202 178 62 178 30 160 C6 144 6 40 34 20Z';

function Spark({ x = 204, y = 26 }) {
  return (
    <g stroke="#ffcf33" strokeWidth="6" strokeLinecap="round">
      <line x1={x - 14} y1={y + 4} x2={x - 8} y2={y + 12} />
      <line x1={x} y1={y - 4} x2={x} y2={y + 8} />
      <line x1={x + 14} y1={y + 4} x2={x + 8} y2={y + 12} />
    </g>
  );
}

function Face({ x, y, s = 1, sleepy = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {sleepy ? (
        <path d="M-11 0 Q-8 3 -5 0 M5 0 Q8 3 11 0" fill="none" {...S} strokeWidth="2.5" />
      ) : (
        <>
          <ellipse cx="-8" cy="0" rx="2.8" ry="3.4" fill={INK} />
          <ellipse cx="8" cy="0" rx="2.8" ry="3.4" fill={INK} />
          <circle cx="-7" cy="-1.2" r="1" fill="#fff" />
          <circle cx="9" cy="-1.2" r="1" fill="#fff" />
        </>
      )}
      <ellipse cx="-13" cy="6" rx="4" ry="2.4" fill={BLUSH} opacity=".75" />
      <ellipse cx="13" cy="6" rx="4" ry="2.4" fill={BLUSH} opacity=".75" />
      <path d="M-4 5 Q0 9 4 5" fill="none" {...S} strokeWidth="2.2" />
    </g>
  );
}

function Star({ x, y, r = 6, fill = '#fff' }) {
  const k = r * 0.3;
  return (
    <path
      d={`M${x} ${y - r} L${x + k} ${y - k} L${x + r} ${y} L${x + k} ${y + k} L${x} ${y + r} L${x - k} ${y + k} L${x - r} ${y} L${x - k} ${y - k}Z`}
      fill={fill}
    />
  );
}

function Sun({ x, y, r = 16 }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#ffd54a" {...S} />
      <Face x={x} y={y} s={r / 22} />
    </g>
  );
}

function Cloud({ x, y, s = 1, face = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-26 8 C-34 8 -34 -6 -24 -6 C-22 -18 -6 -20 0 -10 C6 -20 24 -16 22 -4 C32 -4 32 8 24 8Z"
        fill="#fff"
        {...S}
      />
      {face && <Face x={0} y={-1} s={0.55} />}
    </g>
  );
}

// Chibi kid; local origin = head centre. Arms are drawn by each scene.
function Kid({
  x,
  y,
  s = 1,
  hair = '#6b4226',
  shirt = '#fff',
  pants = '#3b6fb6',
  girl = false,
  hat = false,
  scarf = true,
  sleepy,
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-12" y="44" width="10" height="20" rx="4" fill={pants} {...S} />
      <rect x="2" y="44" width="10" height="20" rx="4" fill={pants} {...S} />
      <rect x="-16" y="16" width="32" height="34" rx="11" fill={shirt} {...S} />
      {scarf && <path d="M-8 18 L0 30 L8 18Z" fill="#e63946" {...S} strokeWidth="2" />}
      {girl && <path d="M-22 -2 C-30 20 -24 30 -14 26 L-14 4Z M22 -2 C30 20 24 30 14 26 L14 4Z" fill={hair} {...S} />}
      <circle r="21" fill={SKIN} {...S} />
      <path d="M-21 3 C-24 -26 24 -26 21 3 C14 -8 -4 -12 -21 3Z" fill={hair} {...S} />
      {girl && <path d="M10 -18 l8 -6 l2 8z M10 -18 l-2 -9 l8 3z" fill="#ff7aa2" {...S} strokeWidth="2" />}
      {hat && <path d="M-36 -6 L0 -40 L36 -6 Q0 0 -36 -6Z" fill="#f2d28b" {...S} />}
      <Face x={0} y={5} s={0.85} sleepy={sleepy} />
    </g>
  );
}

function Arm({ d }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth="10" />
      <path d={d} stroke={SKIN} strokeWidth="5" />
    </g>
  );
}

function Arrow({ d }) {
  return <path d={d} fill="none" stroke="#ff6b3d" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />;
}

function Frame({ bg, label, children, spark }) {
  return (
    <svg viewBox="0 0 240 180" role="img" aria-label={label} className="art">
      <path d={BLOB} fill={bg} />
      {children}
      {spark !== false && <Spark {...spark} />}
    </svg>
  );
}

const Ground = ({ fill = '#9ad77f', y = 140 }) => (
  <path d={`M10 ${y} Q120 ${y - 16} 230 ${y} L226 152 C202 178 62 178 30 160 Z`} fill={fill} {...S} />
);

const ART = {
  nui: (
    <Frame bg="#dff1ff" label="Núi non trùng điệp">
      <Sun x={58} y={46} r={15} />
      <path d="M18 118 L56 62 L84 96 L118 48 L152 92 L186 56 L224 118Z" fill="#b6e0c4" {...S} />
      <path d="M16 140 L52 92 L82 120 L116 82 L150 118 L182 88 L226 140Z" fill="#7fc590" {...S} />
      <path d="M14 162 Q60 104 112 146 Q156 108 228 158 C200 178 60 178 30 160Z" fill="#4fa364" {...S} />
      <rect x="40" y="108" width="54" height="9" rx="4.5" fill="#fff" opacity=".85" />
      <rect x="140" y="124" width="62" height="9" rx="4.5" fill="#fff" opacity=".85" />
    </Frame>
  ),
  'dong-lua': (
    <Frame bg="#dff1ff" label="Cánh đồng lúa bát ngát">
      <Cloud x={70} y={44} face />
      <Cloud x={160} y={56} s={0.7} />
      <path d="M12 92 L228 92 L230 148 C202 178 60 178 26 156 Z" fill="#9edb6f" {...S} />
      {[20, 58, 96, 144, 182, 220].map((x) => (
        <line key={x} x1="120" y1="94" x2={x} y2="170" stroke="#5fae46" strokeWidth="2.5" />
      ))}
      <path d="M24 92 q8 -12 16 0 q8 -10 16 0 M190 92 q8 -12 16 0" fill="#4fa364" {...S} />
    </Frame>
  ),
  thac: (
    <Frame bg="#e3f4ff" label="Thác nước hùng vĩ">
      <path d="M24 34 L92 30 L96 150 L18 150Z" fill="#c9b49a" {...S} />
      <path d="M216 34 L148 30 L144 150 L222 150Z" fill="#c9b49a" {...S} />
      <path
        d="M24 34 Q58 22 92 30 L92 42 Q58 34 24 46Z M216 34 Q182 22 148 30 L148 42 Q182 34 216 46Z"
        fill="#6cc070"
        {...S}
      />
      <rect x="92" y="30" width="56" height="118" fill="#bfe6ff" {...S} />
      {[102, 116, 130, 142].map((x) => (
        <path
          key={x}
          d={`M${x} 34 q4 30 0 56 q-4 30 0 54`}
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
      <ellipse cx="120" cy="152" rx="64" ry="14" fill="#7cc7f2" {...S} />
      {[96, 110, 130, 146].map((x, i) => (
        <circle key={x} cx={x} cy={146 - (i % 2) * 6} r="7" fill="#fff" {...S} strokeWidth="2" />
      ))}
    </Frame>
  ),
  suoi: (
    <Frame bg="#e6f7df" label="Dòng suối róc rách">
      <path
        d="M60 22 C110 40 70 80 120 100 C170 120 140 150 190 172 L140 176 C100 150 120 126 80 110 C34 92 70 50 30 30Z"
        fill="#8fd3f5"
        {...S}
      />
      {[
        [66, 66],
        [104, 108],
        [150, 140],
        [44, 46],
      ].map(([x, y]) => (
        <path key={x} d={`M${x} ${y} q6 -4 12 0`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      ))}
      {[
        [38, 96, '#c7c0b5'],
        [176, 104, '#b8b1a6'],
        [194, 128, '#d4cdc2'],
        [56, 140, '#c7c0b5'],
        [118, 64, '#d4cdc2'],
      ].map(([x, y, f]) => (
        <ellipse key={x} cx={x} cy={y} rx="12" ry="8" fill={f} {...S} />
      ))}
      <path d="M180 70 l4 -14 l4 14 l4 -10 l2 10" fill="none" stroke="#4fa364" strokeWidth="3" strokeLinecap="round" />
      <path d="M30 120 l4 -12 l4 12 l4 -9" fill="none" stroke="#4fa364" strokeWidth="3" strokeLinecap="round" />
    </Frame>
  ),
  bien: (
    <Frame bg="#ffeccc" label="Mặt biển lấp lánh">
      <Sun x={120} y={74} r={24} />
      <path d="M10 96 L230 96 L228 148 C200 178 60 178 26 156 Z" fill="#4fb3e8" {...S} />
      {[
        [52, 116, 7],
        [96, 132, 6],
        [150, 114, 8],
        [186, 138, 6],
        [124, 154, 5],
        [70, 148, 4],
      ].map(([x, y, r]) => (
        <Star key={x} x={x} y={y} r={r} fill={x % 3 ? '#fff' : '#fff6b0'} />
      ))}
    </Frame>
  ),
  rung: (
    <Frame bg="#e6f7df" label="Rừng cây um tùm">
      {[
        [60, 120],
        [120, 126],
        [180, 120],
      ].map(([x, y]) => (
        <rect key={x} x={x - 6} y={y} width="12" height="40" fill="#9a6a3f" {...S} />
      ))}
      {[
        [44, 86, 30, '#4fa364'],
        [92, 70, 34, '#3e8f55'],
        [150, 74, 34, '#58b06b'],
        [196, 92, 28, '#3e8f55'],
        [70, 116, 26, '#6cc070'],
        [124, 108, 30, '#4fa364'],
        [176, 120, 24, '#6cc070'],
        [120, 44, 24, '#6cc070'],
      ].map(([x, y, r, f]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={f} {...S} />
      ))}
      <path
        d="M92 40 C88 70 98 90 92 118 M160 48 C166 76 156 96 162 124"
        fill="none"
        stroke="#2e6b3e"
        strokeWidth="2.5"
      />
      <Face x={124} y={110} s={0.7} />
    </Frame>
  ),
  'bau-troi': (
    <Frame bg="#4f9fe6" label="Bầu trời xanh ngắt">
      <Cloud x={70} y={58} face />
      <Cloud x={168} y={84} s={0.8} />
      <path
        d="M86 40 q5 -5 10 0 q5 -5 10 0 M150 46 q4 -4 8 0 q4 -4 8 0"
        fill="none"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <Ground />
    </Frame>
  ),
  'vuon-hoa': (
    <Frame bg="#fff1f5" label="Vườn hoa rực rỡ">
      <Ground fill="#a6dd84" y={128} />
      {[
        [50, 92, '#ff6b8a'],
        [92, 72, '#ffcf33'],
        [140, 86, '#ff8a3d'],
        [184, 70, '#b07cf0'],
        [72, 118, '#ff4d6d'],
        [164, 116, '#ff9fd0'],
        [118, 120, '#ffd54a'],
      ].map(([x, y, f]) => (
        <g key={x + '-' + y}>
          <line x1={x} y1={y} x2={x} y2={y + 46} stroke="#3e8f55" strokeWidth="4" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle
              key={a}
              cx={x + 11 * Math.cos((a * Math.PI) / 180)}
              cy={y + 11 * Math.sin((a * Math.PI) / 180)}
              r="9"
              fill={f}
              {...S}
              strokeWidth="2.5"
            />
          ))}
          <circle cx={x} cy={y} r="7" fill="#fff3b0" {...S} strokeWidth="2.5" />
        </g>
      ))}
    </Frame>
  ),
  song: (
    <Frame bg="#e6f7df" label="Dòng sông cuồn cuộn">
      <path d="M10 70 C60 56 180 56 230 66 L230 140 C180 150 60 150 10 140Z" fill="#b98a52" {...S} />
      {[
        [50, 96],
        [100, 84],
        [150, 104],
        [196, 88],
        [76, 124],
        [172, 128],
      ].map(([x, y]) => (
        <path
          key={x}
          d={`M${x - 16} ${y + 6} C${x - 14} ${y - 10} ${x + 10} ${y - 12} ${x + 10} ${y} C${x + 10} ${y + 8} ${x - 4} ${y + 8} ${x - 4} ${y}`}
          fill="none"
          stroke="#fff"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      ))}
      <path d="M14 66 C60 52 180 52 226 62" fill="none" stroke="#4fa364" strokeWidth="8" strokeLinecap="round" />
    </Frame>
  ),
  hang: (
    <Frame bg="#efe6dc" label="Lòng hang sâu thăm thẳm">
      <path d="M22 160 C20 60 70 26 120 26 C170 26 220 60 218 160Z" fill="#a08670" {...S} />
      <path d="M58 160 C56 88 88 58 120 58 C152 58 184 88 182 160Z" fill="#3a2a20" {...S} />
      <path d="M92 160 C92 120 106 100 120 100 C134 100 148 120 148 160Z" fill="#1d1410" />
      <path d="M100 58 L140 58 L170 160 L120 160Z" fill="#fff6c9" opacity=".55" />
      <path d="M74 74 l6 16 l6 -14 M150 70 l5 14 l5 -12" fill="#a08670" {...S} />
    </Frame>
  ),
  khieng: (
    <Frame bg="#fff0dc" label="Hai bạn khiêng bàn">
      <rect x="66" y="92" width="108" height="12" rx="3" fill="#d9893b" {...S} />
      <rect x="74" y="104" width="8" height="30" fill="#b86d2a" {...S} />
      <rect x="158" y="104" width="8" height="30" fill="#b86d2a" {...S} />
      <Kid x={46} y={64} s={0.9} />
      <Kid x={194} y={64} s={0.9} girl hair="#3b2416" pants="#e85d75" />
      <Arm d="M58 86 L72 98" />
      <Arm d="M182 86 L168 98" />
    </Frame>
  ),
  vac: (
    <Frame bg="#eaf6dd" label="Bác nông dân vác cuốc">
      <Ground />
      <Kid x={112} y={70} hat shirt="#8ec5ff" pants="#5b3a24" scarf={false} />
      <line x1="66" y1="62" x2="176" y2="118" stroke="#9a6a3f" strokeWidth="7" strokeLinecap="round" />
      <path d="M58 52 L76 48 L74 74 L62 74Z" fill="#b8c2cc" {...S} />
      <Arm d="M124 90 L134 98" />
    </Frame>
  ),
  cong: (
    <Frame bg="#ffe9f0" label="Chị cõng em">
      <Kid x={140} y={52} s={0.72} shirt="#ffe08a" pants="#6ab0ff" scarf={false} />
      <Kid x={110} y={72} girl hair="#3b2416" pants="#e85d75" />
      <Arm d="M126 80 L108 96" />
      <Arm d="M150 72 L130 92" />
    </Frame>
  ),
  doi: (
    <Frame bg="#fff4d6" label="Mẹ đội thúng trên đầu">
      <Kid x={120} y={84} girl hair="#2e1c12" shirt="#ffb3c7" pants="#5b3a24" scarf={false} />
      <ellipse cx="120" cy="52" rx="36" ry="10" fill="#e9b872" {...S} />
      <path d="M86 52 Q120 26 154 52" fill="#fff" {...S} />
      <Arm d="M104 104 L92 58" />
      <Arm d="M136 104 L148 58" />
    </Frame>
  ),
  be: (
    <Frame bg="#ffe9f0" label="Mẹ bế em bé">
      <Kid x={120} y={62} girl hair="#2e1c12" shirt="#ffcf8a" pants="#5b3a24" scarf={false} />
      <ellipse cx="126" cy="102" rx="32" ry="17" fill="#cde8ff" {...S} />
      <circle cx="98" cy="94" r="15" fill={SKIN} {...S} />
      <path d="M84 92 C84 74 112 74 112 90 C104 84 92 84 84 92Z" fill="#6b4226" {...S} strokeWidth="2" />
      <Face x={98} y={97} s={0.55} sleepy />
      <Arm d="M104 84 C92 110 126 124 150 106" />
    </Frame>
  ),
  xach: (
    <Frame bg="#eef7ff" label="Bé xách giỏ">
      <Ground />
      <Kid x={104} y={70} girl hair="#3b2416" pants="#e85d75" />
      <Arm d="M118 90 L130 108" />
      <path d="M124 110 Q134 92 146 110" fill="none" {...S} strokeWidth="4" />
      <path d="M118 110 L152 110 L146 136 L124 136Z" fill="#e9b872" {...S} />
      <path d="M122 120 L148 120 M124 128 L146 128" stroke={INK} strokeWidth="2" />
    </Frame>
  ),
  'lua-chin': (
    <Frame bg="#fff6dc" label="Lúa chín vàng xuộm">
      <Sun x={190} y={46} r={14} />
      <path d="M12 96 L228 96 L230 148 C202 178 60 178 26 156 Z" fill="#f2b705" {...S} />
      {[40, 72, 104, 136, 168, 200].map((x) => (
        <g key={x}>
          <path
            d={`M${x} 150 Q${x} 104 ${x + 16} 92`}
            fill="none"
            stroke="#b07a00"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {[0, 1, 2].map((i) => (
            <ellipse
              key={i}
              cx={x + 6 + i * 4}
              cy={106 - i * 5}
              rx="3.5"
              ry="5"
              fill="#ffd54a"
              {...S}
              strokeWidth="1.8"
            />
          ))}
        </g>
      ))}
    </Frame>
  ),
  nang: (
    <Frame bg="#fffbea" label="Nắng nhạt vàng hoe">
      <path d="M14 20 L120 160 L60 170Z M14 20 L190 140 L150 166Z" fill="#fff0a3" opacity=".8" />
      <Ground fill="#c7e7a5" />
      <rect x="120" y="96" width="70" height="46" fill="#f5deb3" {...S} />
      <path d="M110 100 L155 62 L200 100Z" fill="#e3b04b" {...S} />
      <path
        d="M126 92 L136 82 M146 92 L158 76 M170 92 L178 82"
        stroke="#b07a00"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <rect x="146" y="114" width="18" height="28" rx="3" fill="#b86d2a" {...S} />
    </Frame>
  ),
  'la-mit': (
    <Frame bg="#fff1d6" label="Chiếc lá mít vàng ối">
      <path d="M48 150 C40 90 90 30 190 30 C196 110 140 156 48 150Z" fill="#f5a300" {...S} />
      <path d="M48 150 C90 120 140 80 186 34" fill="none" {...S} />
      {[
        [80, 124, 72, 98],
        [108, 102, 104, 72],
        [136, 80, 138, 52],
        [96, 116, 128, 124],
        [124, 94, 160, 100],
      ].map(([a, b, c, d]) => (
        <line key={a} x1={a} y1={b} x2={c} y2={d} stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      ))}
      <path d="M48 150 L34 166" {...S} strokeWidth="5" />
    </Frame>
  ),
  'qua-xoan': (
    <Frame bg="#f3f8e4" label="Chùm quả xoan vàng lịm">
      <path d="M20 40 C80 30 140 34 220 46" fill="none" stroke="#8a5a33" strokeWidth="6" strokeLinecap="round" />
      <path d="M120 36 L120 62" stroke="#8a5a33" strokeWidth="3" />
      {[
        [100, 72],
        [120, 68],
        [140, 74],
        [92, 92],
        [112, 90],
        [132, 92],
        [152, 94],
        [104, 112],
        [124, 112],
        [144, 114],
        [116, 132],
        [134, 132],
      ].map(([x, y]) => (
        <g key={x + '-' + y}>
          <circle cx={x} cy={y} r="10" fill="#ffcc33" {...S} strokeWidth="2.5" />
          <circle cx={x - 3} cy={y - 3} r="2.5" fill="#fff6c0" />
        </g>
      ))}
      <path
        d="M50 36 q-10 14 6 18 q4 -12 -6 -18 M186 44 q14 6 4 18 q-10 -6 -4 -18"
        fill="#6cc070"
        {...S}
        strokeWidth="2"
      />
    </Frame>
  ),
  'qua-na': (
    <Frame bg="#eaf6dd" label="Quả na mở mắt">
      <path d="M120 40 L120 24 M120 30 q20 -14 34 -2 q-16 10 -34 2" fill="#6cc070" {...S} />
      <circle cx="120" cy="100" r="56" fill="#8bc47a" {...S} />
      {[
        [-30, -30],
        [0, -38],
        [30, -30],
        [-42, 0],
        [-14, -8],
        [14, -8],
        [42, 0],
        [-30, 28],
        [0, 22],
        [30, 28],
        [-12, 46],
        [14, 46],
      ].map(([dx, dy]) => (
        <g key={`${dx}${dy}`}>
          <circle cx={120 + dx} cy={100 + dy} r="11" fill="#a6d68f" {...S} strokeWidth="2.2" />
          {(dx + dy) % 3 === 0 && (
            <path d={`M${114 + dx} ${100 + dy} q6 4 12 0`} fill="#fff" stroke={INK} strokeWidth="1.6" />
          )}
        </g>
      ))}
    </Frame>
  ),
  'chan-nui': (
    <Frame bg="#e3f4ff" label="Chân núi">
      <path d="M24 148 C60 60 92 30 120 30 C150 30 182 64 218 148Z" fill="#7fc590" {...S} />
      <path d="M96 52 C108 40 132 40 144 52 L134 58 L120 50 L106 58Z" fill="#fff" {...S} />
      <path d="M14 148 L226 148 L222 152 C202 178 62 178 30 160 Z" fill="#c9e7a8" {...S} />
      <rect x="44" y="124" width="26" height="22" fill="#fff3d6" {...S} />
      <path d="M38 126 L57 110 L76 126Z" fill="#e85d4a" {...S} />
      <Arrow d="M168 104 L196 132 M196 132 L182 130 M196 132 L194 118" />
    </Frame>
  ),
  thuyen: (
    <Frame bg="#e3f4ff" label="Mũi thuyền">
      <path d="M10 128 Q120 112 230 128 L226 152 C202 178 62 178 30 160 Z" fill="#6ec1ef" {...S} />
      <path d="M40 112 L176 112 L212 96 L184 136 L58 136Z" fill="#c77b3b" {...S} />
      <line x1="110" y1="112" x2="110" y2="40" stroke={INK} strokeWidth="4" />
      <path d="M114 44 L162 104 L114 104Z" fill="#fff" {...S} />
      <Arrow d="M206 58 L212 88 M212 88 L202 78 M212 88 L218 76" />
    </Frame>
  ),
  bat: (
    <Frame bg="#fff4e6" label="Miệng bát">
      <path
        d="M86 70 q-6 -14 0 -26 M120 66 q-6 -16 0 -30 M154 70 q-6 -14 0 -26"
        fill="none"
        stroke="#c9c9c9"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M68 92 Q120 54 172 92Z" fill="#fff" {...S} />
      <path d="M56 92 L184 92 C180 136 150 152 120 152 C90 152 60 136 56 92Z" fill="#dff0ff" {...S} />
      <path
        d="M70 112 q10 -8 20 0 q10 -8 20 0 q10 -8 20 0 q10 -8 20 0 q10 -8 20 0"
        fill="none"
        stroke="#3b82c4"
        strokeWidth="3"
      />
      <ellipse cx="120" cy="92" rx="64" ry="8" fill="none" stroke="#ff6b3d" strokeWidth="4" strokeDasharray="8 6" />
    </Frame>
  ),
  ghe: (
    <Frame bg="#fff0dc" label="Lưng ghế">
      <rect x="86" y="30" width="68" height="70" rx="10" fill="#d9893b" {...S} />
      <path
        d="M100 46 L140 46 M100 62 L140 62 M100 78 L140 78"
        stroke="#a85f22"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="80" y="100" width="80" height="14" rx="4" fill="#e9a259" {...S} />
      <rect x="86" y="114" width="9" height="40" fill="#b86d2a" {...S} />
      <rect x="145" y="114" width="9" height="40" fill="#b86d2a" {...S} />
      <Arrow d="M190 50 L162 62 M162 62 L176 66 M162 62 L170 50" />
    </Frame>
  ),
  'cong-lang': (
    <Frame bg="#eaf6dd" label="Cổng làng">
      <Ground fill="#d8c69a" />
      <circle cx="58" cy="62" r="34" fill="#4fa364" {...S} />
      <circle cx="40" cy="84" r="20" fill="#6cc070" {...S} />
      <rect x="52" y="90" width="14" height="52" fill="#9a6a3f" {...S} />
      <rect x="112" y="72" width="16" height="70" fill="#f0e2c2" {...S} />
      <rect x="180" y="72" width="16" height="70" fill="#f0e2c2" {...S} />
      <path d="M98 72 Q154 46 210 72 L204 60 Q154 34 104 60Z" fill="#c2552d" {...S} />
      <rect x="126" y="80" width="54" height="16" fill="#f7d58a" {...S} />
    </Frame>
  ),
  'hoc-hoi': (
    <Frame bg="#e7f1ff" label="Học hỏi">
      <Kid x={74} y={70} s={0.9} />
      <Kid x={166} y={70} s={0.9} girl hair="#3b2416" pants="#e85d75" />
      <path d="M96 104 L120 96 L144 104 L144 128 L120 120 L96 128Z" fill="#fff" {...S} />
      <line x1="120" y1="96" x2="120" y2="120" stroke={INK} strokeWidth="2.5" />
      <Arm d="M86 92 L98 110" />
      <Arm d="M154 92 L142 110" />
      <circle cx="120" cy="40" r="18" fill="#fff" {...S} />
      <text
        x="120"
        y="48"
        textAnchor="middle"
        fontSize="24"
        fontWeight="900"
        fill="#ff6b3d"
        fontFamily="Nunito, sans-serif"
      >
        ?
      </text>
    </Frame>
  ),
  co: (
    <Frame bg="#fff1e6" label="Lá cờ Tổ quốc">
      <line x1="70" y1="30" x2="70" y2="160" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M72 36 C110 26 140 50 178 40 L178 110 C140 120 110 96 72 106Z" fill="#da251d" {...S} />
      <path d="M125 54 L130 69 L146 69 L133 78 L138 93 L125 84 L112 93 L117 78 L104 69 L120 69Z" fill="#ffde00" />
      <Ground fill="#a6dd84" y={150} />
    </Frame>
  ),
  'sach-tieng-viet': (
    <Frame bg="#fff0de" label="Sách Tiếng Việt 5">
      <path d="M44 40 L120 52 L196 40 L196 146 L120 158 L44 146Z" fill="#fff" {...S} />
      <path d="M50 46 L116 56 L116 150 L50 140Z" fill="#ff8a3d" {...S} />
      <path d="M124 56 L190 46 L190 140 L124 150Z" fill="#4fa364" {...S} />
      <line x1="120" y1="52" x2="120" y2="158" stroke={INK} strokeWidth="3" />
      <text
        x="83"
        y="86"
        textAnchor="middle"
        fontSize="15"
        fontWeight="900"
        fill="#fff"
        fontFamily="Nunito, sans-serif"
      >
        Tiếng
      </text>
      <text
        x="83"
        y="106"
        textAnchor="middle"
        fontSize="15"
        fontWeight="900"
        fill="#fff"
        fontFamily="Nunito, sans-serif"
      >
        Việt
      </text>
      <circle cx="157" cy="96" r="22" fill="#ffd54a" {...S} />
      <text
        x="157"
        y="105"
        textAnchor="middle"
        fontSize="26"
        fontWeight="900"
        fill={INK}
        fontFamily="Nunito, sans-serif"
      >
        5
      </text>
      <Face x={83} y={124} s={0.7} />
    </Frame>
  ),
  'but-chi': (
    <Frame bg="#fff7c9" label="Bút chì">
      <g transform="rotate(-30 120 96)">
        <rect x="58" y="78" width="110" height="36" rx="6" fill="#ffcf33" {...S} />
        <rect x="58" y="78" width="22" height="36" rx="5" fill="#ff9fb0" {...S} />
        <rect x="76" y="78" width="10" height="36" fill="#c9c9c9" {...S} />
        <path d="M168 78 L200 96 L168 114Z" fill="#f7d58a" {...S} />
        <path d="M190 90 L200 96 L190 102Z" fill={INK} />
        <Face x={126} y={94} s={0.8} />
      </g>
      <path d="M40 150 Q70 136 100 150 T160 150" fill="none" stroke="#3b82c4" strokeWidth="4" strokeLinecap="round" />
    </Frame>
  ),
  'quyen-vo': (
    <Frame bg="#e7f1ff" label="Vở ô li viết chữ a ă â">
      <rect x="56" y="30" width="128" height="128" rx="8" fill="#fff" {...S} />
      {[54, 72, 90, 108, 126, 144].map((y) => (
        <line key={y} x1="64" y1={y} x2="176" y2={y} stroke="#9cc3ea" strokeWidth="1.5" />
      ))}
      <line x1="80" y1="34" x2="80" y2="154" stroke="#ff9fb0" strokeWidth="2" />
      <text
        x="128"
        y="104"
        textAnchor="middle"
        fontSize="34"
        fontWeight="800"
        fill="#3b82c4"
        fontFamily="'Patrick Hand', Nunito, sans-serif"
      >
        a ă â
      </text>
      <text
        x="128"
        y="138"
        textAnchor="middle"
        fontSize="22"
        fontWeight="800"
        fill="#e8772e"
        fontFamily="'Patrick Hand', Nunito, sans-serif"
      >
        đ ê ô
      </text>
    </Frame>
  ),
  'bang-chu': (
    <Frame bg="#e9f6e4" label="Bảng con viết chữ">
      <rect x="46" y="38" width="148" height="100" rx="10" fill="#c98b4e" {...S} />
      <rect x="58" y="50" width="124" height="76" rx="4" fill="#2f6b4f" {...S} />
      <text
        x="120"
        y="98"
        textAnchor="middle"
        fontSize="28"
        fontWeight="800"
        fill="#fff"
        fontFamily="'Patrick Hand', Nunito, sans-serif"
      >
        Từ ngữ
      </text>
      <rect x="150" y="140" width="26" height="9" rx="3" fill="#fff" {...S} strokeWidth="2" />
      <Kid x={44} y={112} s={0.55} girl hair="#3b2416" pants="#e85d75" />
    </Frame>
  ),
  'chu-cai': (
    <Frame bg="#ffe9f0" label="Các chữ cái tiếng Việt">
      {[
        ['Ă', 48, 52, '#ff8a3d', -8],
        ['Â', 100, 44, '#4fa364', 6],
        ['Đ', 152, 52, '#3b82c4', -4],
        ['Ê', 70, 106, '#e63946', 8],
        ['Ô', 122, 102, '#f2b705', -6],
        ['Ư', 174, 108, '#ff6fa5', 5],
      ].map(([ch, x, y, fill, r]) => (
        <g key={ch} transform={`rotate(${r} ${x + 20} ${y + 20})`}>
          <rect x={x} y={y} width="40" height="40" rx="8" fill={fill} {...S} />
          <text
            x={x + 20}
            y={y + 30}
            textAnchor="middle"
            fontSize="26"
            fontWeight="900"
            fill="#fff"
            fontFamily="Nunito, sans-serif"
          >
            {ch}
          </text>
        </g>
      ))}
    </Frame>
  ),
  'ban-hoc': (
    <Frame bg="#fff1e6" label="Bạn nhỏ đọc sách">
      <Kid x={120} y={58} s={1} hair="#3b2416" />
      <path d="M78 104 L120 96 L162 104 L162 136 L120 128 L78 136Z" fill="#fff" {...S} />
      <path
        d="M84 108 L116 102 M84 116 L116 110 M124 102 L156 108 M124 110 L156 116"
        stroke="#9cc3ea"
        strokeWidth="2"
      />
      <line x1="120" y1="96" x2="120" y2="128" stroke={INK} strokeWidth="2.5" />
      <Arm d="M100 80 L84 110" />
      <Arm d="M140 80 L156 110" />
      <Star x={44} y={52} r={9} fill="#ffcf33" />
      <Star x={196} y={70} r={7} fill="#ff9fb0" />
      <Star x={60} y={140} r={6} fill="#9cc3ea" />
    </Frame>
  ),
};

// Hình trang trí rải quanh lề trang (chỉ để trang trí, thứ tự và vị trí ngẫu nhiên mỗi lần mở).
const DECOR_POOL = [
  'chu-cai',
  'but-chi',
  'sach-tieng-viet',
  'quyen-vo',
  'bang-chu',
  'ban-hoc',
  'la-cay',
  'mat-trang',
  'nui',
  'vuon-hoa',
  'suoi',
  'hoc-hoi',
  'qua-na',
  'thuyen',
];

export function Decor() {
  const [items] = useState(() =>
    shuffle(DECOR_POOL)
      .slice(0, 8)
      .map((name, i) => ({
        name,
        side: i % 2 ? 'right' : 'left',
        top: 6 + Math.floor(i / 2) * 24 + Math.random() * 8,
        tilt: Math.round(Math.random() * 20 - 10),
      })),
  );
  return (
    <div className="decor" aria-hidden="true">
      {items.map((d) => (
        <span
          key={d.name}
          className={`decor-item ${d.side}`}
          style={{ top: `${d.top}%`, transform: `rotate(${d.tilt}deg)` }}
        >
          <ChibiImage name={d.name} />
        </span>
      ))}
    </div>
  );
}

export function ChibiImage({ name, alt = '', className = '' }) {
  if (!name) return null;
  if (PHOTOS.has(name)) {
    return <img src={`/chibi/${name}.webp`} alt={alt} className={`art ${className}`} loading="lazy" />;
  }
  const art = ART[name];
  return art ? <span className={`art-wrap ${className}`}>{art}</span> : null;
}
