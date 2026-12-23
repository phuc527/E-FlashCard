import { useEffect, useRef, useState } from 'react';

const COLORS = [
  ['#5b3a24', 'Nâu'],
  ['#e63946', 'Đỏ'],
  ['#ff8a3d', 'Cam'],
  ['#f2b705', 'Vàng'],
  ['#4fa364', 'Xanh lá'],
  ['#3b82c4', 'Xanh dương'],
  ['#b07cf0', 'Tím'],
  ['#ff9fd0', 'Hồng'],
];

// Bảng vẽ cho thẻ "Từ điển của em" (hình ảnh do học sinh vẽ). canvasRef dùng để xuất ảnh.
export default function DrawPad({ canvasRef, onDraw }) {
  const [color, setColor] = useState(COLORS[0][0]);
  const [size, setSize] = useState(6);
  const last = useRef(null);

  const clear = () => {
    const c = canvasRef.current;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    onDraw(false);
  };

  useEffect(clear, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pos = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return [
      ((e.clientX - r.left) / r.width) * canvasRef.current.width,
      ((e.clientY - r.top) / r.height) * canvasRef.current.height,
    ];
  };

  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = pos(e);
    move(e);
  };
  const move = (e) => {
    if (!last.current) return;
    const ctx = canvasRef.current.getContext('2d');
    const p = pos(e);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(...last.current);
    ctx.lineTo(...p);
    ctx.stroke();
    last.current = p;
    onDraw(true);
  };
  const up = () => {
    last.current = null;
  };

  return (
    <div className="drawpad">
      <canvas
        ref={canvasRef}
        width="480"
        height="360"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        aria-label="Bảng vẽ hình minh hoạ"
      />
      <div className="drawpad-tools">
        {COLORS.map(([c, name]) => (
          <button
            key={c}
            type="button"
            className={`swatch ${c === color ? 'is-on' : ''}`}
            style={{ background: c }}
            onClick={() => setColor(c)}
            aria-label={`Màu ${name}`}
          />
        ))}
        <label className="size">
          Nét
          <input type="range" min="2" max="20" value={size} onChange={(e) => setSize(+e.target.value)} />
        </label>
        <button type="button" className="btn ghost small" onClick={clear}>
          Xoá hình
        </button>
      </div>
    </div>
  );
}
