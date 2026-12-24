// Thu nhỏ ảnh (vẽ hoặc tải lên) trước khi gửi: tối đa `max` px, webp (jpeg nếu trình duyệt không hỗ trợ).
export async function shrink(source, max = 600) {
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

export const blobToDataUrl = (b) =>
  new Promise((r) => {
    const fr = new FileReader();
    fr.onload = () => r(fr.result);
    fr.readAsDataURL(b);
  });
