'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
// Só `textos`: importar `acervo` aqui mandaria o manifesto inteiro ao navegador.
import { gravarNoEndereco } from '@/lib/endereco';
import { AVISA, agora, filaDe, tocarFila } from '@/lib/radio';
import { NOME_DA_FAMILIA, ORDEM_DAS_FAMILIAS, semAcento } from '@/lib/textos';
import Like from './Like';

// Quantos cards por vez. Com mais de 100 de uma vez, a página tinha quase 60 mil
// pixels de altura no celular.
const PASSO = 24;
const TUDO = { q: '', familia: '', uma: false, ate: PASSO };

// O card é a MÚSICA, não a produção. O Suno entrega duas faixas por pedido e
// cada uma é uma música diferente — mesma letra e mesmo material de vídeo,
// outra interpretação. Empilhar as duas dentro de um card só obrigava a
// escolher antes de ouvir, e escondia o clipe atrás de um segundo clique.
function Card({ m, contador, tocando }) {
  return (
    <div className={`card${tocando ? ' no-ar' : ''}`}>
      {/* `prefetch={false}`: cada página de música leva os prompts dela (uns 40
          KB). Com a prévia ligada, só rolar a grade baixava todas. */}
      <Link className="capa" href={`/${m.id}`} prefetch={false}>
        {m.capa ? <img loading="lazy" src={m.capa} alt={`capa de ${m.titulo} · versão ${m.n}`} /> : null}
        <span className={`n${m.ok ? ' ok' : ''}`}>
          v{m.n}
          {m.ok ? ' ✓' : ''}
        </span>
        {m.clipe ? <span className="temclipe">▶ clipe</span> : null}
      </Link>
      <div className="b">
        <h3>
          <Link href={`/${m.id}`} prefetch={false}>{m.titulo}</Link>
        </h3>
        {m.mvd ? <span className="pill mvd">{m.mvd}</span> : null}
        {/* O PLAYER VEM ANTES DA DESCRIÇÃO. A linha de gênero/bpm/tom muda de
            tamanho de card para card (e quebra em duas linhas em alguns), então
            com o player embaixo ele aparecia numa altura diferente em cada
            card. Ancorado logo abaixo do MVD, fica na mesma altura em todos —
            e é o botão que a pessoa procura primeiro. */}
        <audio controls preload="none" src={m.som} aria-label={`ouvir ${m.titulo}, versão ${m.n}`} />
        <div className="meta">{m.meta}</div>
        {/* A chave do like continua sendo `<mvd>:<versão>` — mudar o formato
            zeraria as curtidas que o público já deu. */}
        <Like mvd={m.chave} versao={m.n} rotulo="curtir" nome={m.titulo} contador={contador} />
      </div>
    </div>
  );
}

export default function Acervo({ musicas, contador }) {
  const [f, setF] = useState(TUDO);
  const [noAr, setNoAr] = useState('');

  useEffect(() => {
    const ouvir = (e) => setNoAr(e.detail);
    setNoAr(agora());
    window.addEventListener(AVISA, ouvir);
    return () => window.removeEventListener(AVISA, ouvir);
  }, []);

  // O filtro mora no endereço: dá para mandar "só as de sertanejo" para alguém,
  // e voltar da página de uma música não perde o que se estava procurando.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const estilo = p.get('estilo') || '';
    const ate = Number(p.get('ate')) || PASSO;
    if (![...p.keys()].length) return;
    setF({
      q: p.get('q') || '',
      familia: ORDEM_DAS_FAMILIAS.includes(estilo) ? estilo : '',
      uma: p.get('versoes') === 'uma',
      ate: Math.min(Math.max(ate, PASSO), musicas.length),
    });
  }, [musicas.length]);

  function muda(parte) {
    const novo = { ...f, ate: PASSO, ...parte };
    setF(novo);
    gravarNoEndereco({
      q: novo.q.trim(),
      estilo: novo.familia,
      versoes: novo.uma ? 'uma' : '',
      ate: novo.ate > PASSO ? String(novo.ate) : '',
    });
  }

  // A conta de cada estilo segue a busca, mas não o próprio estilo escolhido:
  // é o que deixa ver que "gospel" tem 4 sem precisar clicar para descobrir.
  const { base, contas, lista } = useMemo(() => {
    const termos = semAcento(f.q).split(/\s+/).filter(Boolean);
    const b = musicas.filter((m) => (!f.uma || m.unica) && termos.every((t) => m.busca.includes(t)));
    const c = {};
    for (const m of b) c[m.familia] = (c[m.familia] || 0) + 1;
    return { base: b, contas: c, lista: f.familia ? b.filter((m) => m.familia === f.familia) : b };
  }, [musicas, f.q, f.uma, f.familia]);

  const fila = useMemo(() => filaDe(lista), [lista]);
  const visiveis = lista.slice(0, f.ate);
  const faltam = lista.length - visiveis.length;

  return (
    <section aria-labelledby="acervo">
      <h2 id="acervo" className="so-leitor">Músicas e clipes</h2>
      <div className="busca">
        <input
          type="search"
          value={f.q}
          onChange={(e) => muda({ q: e.target.value })}
          placeholder="buscar música, estilo ou idioma"
          aria-label="buscar músicas"
        />
        <label className="so">
          <input type="checkbox" checked={f.uma} onChange={(e) => muda({ uma: e.target.checked })} />
          uma versão por música
        </label>
        <span className="conta" aria-live="polite">
          {lista.length === 1 ? '1 música' : `${lista.length} músicas`}
        </span>
        {fila.length > 1 ? (
          <button className="tocar-tudo" onClick={() => tocarFila(fila, NOME_DA_FAMILIA[f.familia] || '')}>
            <span aria-hidden="true">▶</span> tocar em sequência
          </button>
        ) : null}
        <div className="chips" role="group" aria-label="filtrar por estilo">
          <button className="chip" aria-pressed={!f.familia} onClick={() => muda({ familia: '' })}>
            todas <i>{base.length}</i>
          </button>
          {ORDEM_DAS_FAMILIAS.filter((id) => contas[id] || f.familia === id).map((id) => (
            <button
              key={id}
              className="chip"
              aria-pressed={f.familia === id}
              onClick={() => muda({ familia: f.familia === id ? '' : id })}
            >
              {NOME_DA_FAMILIA[id]} <i>{contas[id] || 0}</i>
            </button>
          ))}
        </div>
        <p className="legenda">✓ é a versão que escolhemos · MVD é o número da produção</p>
      </div>

      {lista.length ? (
        <div className="grade musicas">
          {visiveis.map((m) => (
            <Card key={m.id} m={m} contador={contador} tocando={m.id === noAr} />
          ))}
        </div>
      ) : (
        <p className="vazio">
          Nada com esses filtros.{' '}
          <button className="limpar" onClick={() => muda(TUDO)}>ver todas de novo</button>
        </p>
      )}

      {faltam > 0 ? (
        <p className="mais">
          <button onClick={() => muda({ ate: f.ate + PASSO })}>
            mostrar mais {Math.min(PASSO, faltam)} <i>de {lista.length}</i>
          </button>
        </p>
      ) : null}
    </section>
  );
}
