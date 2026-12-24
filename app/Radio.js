'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { PEDE, andar, avisar, embaralhar } from '@/lib/radio';

const DEMORA = 8000; // ms carregando sem tocar até avisar

// Três seguidas sem tocar é a internet ou o Hugging Face, não a música: parar e
// dizer é melhor que correr a fila inteira em silêncio.
const DESISTE = 3;

export default function Radio() {
  const som = useRef(null);
  const falhas = useRef(0);
  const play = useRef(null);
  const quemPediu = useRef(null);
  const espera = useRef(0);
  const [r, setR] = useState(null); // { fila, i, nome }
  const [tocando, setTocando] = useState(false);
  const [aviso, setAviso] = useState('');
  const [pedidos, setPedidos] = useState(0);
  const atual = r?.fila[r.i];

  useEffect(() => {
    const aoPedir = (e) => {
      falhas.current = 0;
      quemPediu.current = document.activeElement;
      setAviso('');
      setR({ fila: e.detail.fila, i: 0, nome: e.detail.nome });
      setPedidos((n) => n + 1);
    };
    window.addEventListener(PEDE, aoPedir);
    return () => window.removeEventListener(PEDE, aoPedir);
  }, []);

  // A barra nasce no fim da página: sem levar o foco até ela, quem usa o teclado teria
  // de atravessar todos os cards para achar a pausa.
  useEffect(() => {
    if (pedidos) play.current?.focus({ preventScroll: true });
  }, [pedidos]);

  const pular = (passo) => setR((v) => v && { ...v, i: andar(v.i, v.fila.length, passo) });

  // Trocar de música é trocar o `src` do MESMO elemento: criar outro perderia a
  // permissão de tocar que o clique da pessoa deu, e o celular ficaria mudo.
  useEffect(() => {
    const a = som.current;
    if (!a || !atual) return;
    a.src = atual.som;
    a.play().catch((e) => {
      // Pulou antes de carregar: a troca seguinte já está a caminho.
      if (e.name === 'NotAllowedError') setAviso('Toque em ▶ para começar.');
    });
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: atual.titulo,
      artist: 'INEMA MUSICAVIDEO',
      artwork: atual.capa ? [{ src: atual.capa }] : [],
    });
    navigator.mediaSession.setActionHandler('nexttrack', () => pular(1));
    navigator.mediaSession.setActionHandler('previoustrack', () => pular(-1));
  }, [atual]);

  // A barra é fixa: sem este espaço, ela cobriria o fim da página.
  useEffect(() => {
    document.body.classList.toggle('com-radio', Boolean(r));
  }, [r]);

  // O card aceso é o que está tocando AQUI: pausou, ou outra música da página tomou a
  // vez, apaga. Lento demais para começar também se diz, sem esperar o erro.
  function tocou() {
    clearTimeout(espera.current);
    falhas.current = 0;
    setAviso('');
    setTocando(true);
    avisar(atual.id);
  }

  function parou() {
    clearTimeout(espera.current);
    setTocando(false);
    avisar('');
  }

  function carregando() {
    clearTimeout(espera.current);
    espera.current = setTimeout(() => setAviso('A música está demorando para carregar.'), DEMORA);
  }

  function fechar() {
    clearTimeout(espera.current);
    som.current?.pause();
    som.current?.removeAttribute('src');
    som.current?.load(); // solta a conexão: só pausar deixaria a faixa baixando
    setR(null);
    setAviso('');
    avisar('');
    if (quemPediu.current?.isConnected) quemPediu.current.focus({ preventScroll: true });
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.setActionHandler('nexttrack', null);
      navigator.mediaSession.setActionHandler('previoustrack', null);
    }
  }

  function falhou() {
    if (!som.current?.getAttribute('src')) return; // foi o próprio fechar
    falhas.current += 1;
    if (falhas.current >= Math.min(DESISTE, r?.fila.length || 1)) {
      parou();
      setAviso('Não consegui tocar agora. Confira a internet e toque em ▶.');
      return;
    }
    pular(1);
  }

  return (
    <section className="radio" aria-label="rádio" hidden={!r}>
      <audio
        ref={som}
        preload="none"
        onPlaying={tocou}
        onPause={parou}
        onWaiting={carregando}
        onEnded={() => pular(1)}
        onError={falhou}
      />
      <p className="aviso" role="status">{aviso}</p>
      <span className="so-leitor" aria-live="polite">
        {atual ? `${atual.titulo}, ${r.i + 1} de ${r.fila.length}` : ''}
      </span>
      {atual ? (
        <>
          <Link className="quem" href={`/${atual.id}`} prefetch={false}>
            {atual.capa ? <img src={atual.capa} alt="" /> : null}
            <span>
              <b>{atual.titulo}</b>
              <i>{`${r.i + 1} de ${r.fila.length}${r.nome ? ` · ${r.nome}` : ''}`}</i>
            </span>
          </Link>
          <div className="teclas">
            <button aria-label="embaralhar" title="embaralhar"
              onClick={() => setR((v) => ({ ...v, fila: embaralhar(v.fila, v.i), i: 0 }))}>⇄</button>
            <button aria-label="música anterior" onClick={() => pular(-1)}>⏮</button>
            <button ref={play} className="play" aria-label={tocando ? 'pausar' : 'tocar'}
              onClick={() => {
                const a = som.current;
                if (!a.paused) return a.pause();
                falhas.current = 0;
                if (a.error) a.load();
                return a.play().catch(() => {});
              }}>{tocando ? '⏸' : '▶'}</button>
            <button aria-label="próxima música" onClick={() => pular(1)}>⏭</button>
            <button aria-label="fechar a rádio" onClick={fechar}>✕</button>
          </div>
        </>
      ) : null}
    </section>
  );
}
