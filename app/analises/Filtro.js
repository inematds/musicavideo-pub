'use client';
import { useEffect, useRef, useState } from 'react';
import { gravarNoEndereco } from '@/lib/endereco';
import { semAcento } from '@/lib/textos';

// Busca sobre cards que o SERVIDOR já desenhou: esconde os que não batem, em vez
// de mandar os dados das análises de novo para o navegador desenhar outra vez.
export default function Filtro({ total, children }) {
  const caixa = useRef(null);
  const [q, setQ] = useState('');
  const [n, setN] = useState(total);

  // Voltar de uma análise traz a busca de volta.
  useEffect(() => {
    const veio = new URLSearchParams(window.location.search).get('q');
    if (veio) setQ(veio);
  }, []);

  function muda(texto) {
    setQ(texto);
    gravarNoEndereco({ q: texto.trim() });
  }

  useEffect(() => {
    const termos = semAcento(q).split(/\s+/).filter(Boolean);
    let vivos = 0;
    for (const el of caixa.current.querySelectorAll('[data-busca]')) {
      const fica = termos.every((t) => el.dataset.busca.includes(t));
      el.hidden = !fica;
      if (fica) vivos += 1;
    }
    setN(vivos);
  }, [q]);

  return (
    <>
      <div className="busca">
        <input
          type="search"
          value={q}
          onChange={(e) => muda(e.target.value)}
          placeholder="buscar vídeo, canal ou clima"
          aria-label="buscar análises"
        />
        <span className="conta" aria-live="polite">{n === 1 ? '1 análise' : `${n} análises`}</span>
      </div>
      <div className="grade" ref={caixa}>{children}</div>
      {n ? null : (
        <p className="vazio">
          Nada com essa busca.{' '}
          <button className="limpar" onClick={() => muda('')}>ver todas de novo</button>
        </p>
      )}
    </>
  );
}
