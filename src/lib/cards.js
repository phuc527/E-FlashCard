import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { blobToDataUrl, shrink } from './image.js';
import { BUCKET, supabase } from './supabase.js';

const KEY = ['student-cards'];

async function fetchCards({ signal }) {
  const { data, error } = await supabase
    .from('student_cards')
    .select('id, word, meaning, sentence, related, image_path, author, class_name, created_at')
    .order('created_at', { ascending: false })
    .limit(200)
    .retry(false) // react-query đã thử lại; để cả hai cùng thử thì mất mạng phải chờ rất lâu mới báo lỗi
    .abortSignal(signal);
  if (error) throw error;
  return data;
}

async function sendCard({ form, source }) {
  const id = crypto.randomUUID();
  let image_path = null;
  let thumb = null;
  if (source) {
    const blob = await shrink(source);
    image_path = `${id}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
    const up = await supabase.storage.from(BUCKET).upload(image_path, blob, { contentType: blob.type });
    if (up.error) throw up.error;
    thumb = await blobToDataUrl(await shrink(blob, 200));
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
  return { row, thumb };
}

// Tủ thẻ của lớp: tự tải lại mỗi phút, khi quay lại tab và khi có mạng lại (xem main.jsx).
// Mỗi thẻ giữ một số ngẫu nhiên suốt lần mở trang, nên tải lại không làm các thẻ nhảy chỗ.
export function useCards() {
  const [rank] = useState(() => new Map());
  const query = useQuery({ queryKey: KEY, queryFn: fetchCards, refetchInterval: 60_000 });
  const cards = useMemo(() => {
    const list = query.data || [];
    for (const c of list) {
      if (c.justSent && !(rank.get(c.id) < 0)) rank.set(c.id, -Date.now());
      else if (!rank.has(c.id)) rank.set(c.id, Math.random());
    }
    return [...list].sort((a, b) => rank.get(a.id) - rank.get(b.id));
  }, [query.data, rank]);
  return { ...query, cards };
}

// `onSent` chạy cả khi học sinh đã rời trang lúc đang gửi, nên thẻ vẫn được lưu vào "Thẻ của em".
export function useSendCard(onSent) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: sendCard,
    onSuccess: (sent) => {
      onSent(sent);
      // Hiện thẻ ngay ở đầu tủ, rồi tải lại để khớp với máy chủ.
      client.setQueryData(
        KEY,
        (old) => old && [{ ...sent.row, justSent: true }, ...old.filter((c) => c.id !== sent.row.id)],
      );
      client.invalidateQueries({ queryKey: KEY });
    },
  });
}
