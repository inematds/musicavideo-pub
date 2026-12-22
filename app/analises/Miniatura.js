'use client';
import { useEffect, useRef, useState } from 'react';

// A miniatura oficial do YouTube, com reserva. Vídeo que saiu do ar não dá erro
// de imagem: o YouTube responde 404 com um quadradinho cinza de 120 px, e o
// navegador o estica como se fosse a capa. Aí entra a paleta do próprio vídeo —
// a mesma que as análises de outros sites já usam.
export default function Miniatura({ yt, paleta, alt = '' }) {
  const img = useRef(null);
  const [sumiu, setSumiu] = useState(!yt);
  const conferir = () => {
    const i = img.current;
    if (i?.complete && i.naturalWidth <= 120) setSumiu(true);
  };
  // A imagem pode ter chegado antes do React: `onLoad` sozinho perderia essa.
  useEffect(conferir, []);

  if (sumiu) {
    return (
      <span className="paleta">
        {(paleta || []).map((c, i) => <i key={i} style={{ background: c }} />)}
        <b>paleta do vídeo</b>
      </span>
    );
  }
  return (
    <img
      ref={img}
      loading="lazy"
      src={`https://img.youtube.com/vi/${yt}/hqdefault.jpg`}
      alt={alt}
      onLoad={conferir}
      onError={() => setSumiu(true)}
    />
  );
}
