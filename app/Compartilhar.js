'use client';
import { useState } from 'react';

// No celular abre a folha do sistema (WhatsApp, Telegram…); no computador, onde
// ela quase nunca existe, copia o link. O endereço vai sem os filtros da busca.
export default function Compartilhar({ titulo }) {
  const [aviso, setAviso] = useState('');

  async function vai() {
    const url = window.location.origin + window.location.pathname;
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, url });
        return;
      } catch (e) {
        // A pessoa fechou a folha: não é erro. Qualquer outra falha copia o link.
        if (e?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setAviso('link copiado ✓');
    } catch {
      setAviso('copie o endereço lá em cima');
    }
    setTimeout(() => setAviso(''), 2500);
  }

  return (
    <button className="acao" onClick={vai} aria-live="polite">
      {aviso || 'compartilhar'}
    </button>
  );
}
