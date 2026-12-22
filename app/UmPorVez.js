'use client';
import { useEffect } from 'react';

// Um som por vez. Dar play numa música com outra tocando deixava as duas juntas.
// `play` não sobe pela árvore (não borbulha), então quem escuta é a FASE DE
// CAPTURA do documento: um ouvinte só, para todo áudio e vídeo de todas as
// páginas, inclusive os cards que ainda nem foram desenhados.
export default function UmPorVez() {
  useEffect(() => {
    const aoTocar = (e) => {
      for (const m of document.querySelectorAll('audio, video')) {
        if (m !== e.target && !m.paused) m.pause();
      }
    };
    document.addEventListener('play', aoTocar, true);
    return () => document.removeEventListener('play', aoTocar, true);
  }, []);
  return null;
}
