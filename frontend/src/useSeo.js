import { useEffect } from 'react';

const BRAND = 'Song Nguyên Trầm';
function setMeta(attr, key, value) {
  if (!value) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', value);
}

// Đặt tiêu đề, mô tả, ảnh chia sẻ và dữ liệu có cấu trúc (JSON-LD) cho từng trang.
export function useSeo({ title, description, image, jsonLd } = {}) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';
  useEffect(() => {
    const full = title ? `${title} | ${BRAND}` : `${BRAND} - Trầm hương Nha Trang`;
    document.title = full;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', full);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', image);
    let script;
    if (ld) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = ld;
      document.head.appendChild(script);
    }
    return () => { if (script) script.remove(); };
  }, [title, description, image, ld]);
}
