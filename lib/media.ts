const fallbackSvg = (label: string) => {
  const safe = label.slice(0, 18).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="#111118"/>
          <stop offset="100%" stop-color="#050508"/>
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#g)"/>
      <circle cx="1040" cy="160" r="220" fill="#7c3aed" fill-opacity="0.12"/>
      <circle cx="240" cy="560" r="260" fill="#f97316" fill-opacity="0.10"/>
      <text x="80" y="140" fill="#9ca3af" font-family="Arial, sans-serif" font-size="34" font-weight="700" letter-spacing="3">GARIMPO GAMER</text>
      <text x="80" y="620" fill="#ffffff" font-family="Arial, sans-serif" font-size="54" font-weight="800">${safe}</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

export function mediaSrc(src: string | undefined | null, fallbackLabel = 'Sem imagem') {
  if (src && src.trim()) return src;
  return fallbackSvg(fallbackLabel);
}

export function fallbackCoverForTitle(title: string) {
  return fallbackSvg(title);
}
