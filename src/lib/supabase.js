import { createClient } from '@supabase/supabase-js';

// Publishable key is meant to be public (it ships in the browser bundle anyway);
// access is enforced by RLS + PIN-checked RPCs in supabase/schema.sql.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://pxfhjqrhuscuknfiasrg.supabase.co';
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_Z5AKV8rbrDbP5nQPZ1zTuQ_KowEhTSs';

export const supabase = createClient(url, key, { auth: { persistSession: false } });

export const BUCKET = 'card-images';

export const imageUrl = (path) => (path ? supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : null);

// Turns Supabase/network errors into a message a teacher can act on.
export function explain(error) {
  if (!error) return '';
  const m = `${error.message || error}`;
  if (/Sai mã PIN/.test(m)) return 'Sai mã PIN.';
  if (/schema cache|does not exist|Could not find/.test(m))
    return 'Cơ sở dữ liệu chưa được cài đặt: hãy chạy file supabase/schema.sql trong Supabase SQL Editor.';
  if (/Failed to fetch|NetworkError|Load failed/.test(m))
    return 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
  return m;
}
