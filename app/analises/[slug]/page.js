import Link from 'next/link';
import { notFound } from 'next/navigation';
import { acharAnalise, analises, carregarAcervo, musicasDa } from '@/lib/acervo';
import { pedacos, secoesDoDoc } from '@/lib/documento';
import { previa } from '@/lib/site';
import { cortar } from '@/lib/textos';
import Miniatura from '../Miniatura';

export async function generateStaticParams() {
  return analises(carregarAcervo()).map((a) => ({ slug: a.id }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const a = acharAnalise(carregarAcervo(), slug);
  if (!a) return { title: 'não encontrada' };
  const title = `${cortar(a.nome, 70)} · análise`;
  const description = cortar(a.resumo, 155);
  const imagem = a.yt ? { url: `https://img.youtube.com/vi/${a.yt}/hqdefault.jpg` } : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/analises/${a.id}` },
    ...previa({ title, description, url: `/analises/${a.id}`, imagem, type: 'article' }),
  };
}

function Linha({ s }) {
  return pedacos(s).map((p, i) =>
    p.forte ? <b key={i}>{p.forte}</b> : p.codigo ? <code key={i}>{p.codigo}</code> : <span key={i}>{p.texto}</span>
  );
}

function Bloco({ b }) {
  if (b.tipo === 'subtitulo') return <h3>{b.texto}</h3>;
  if (b.tipo === 'codigo') return <pre>{b.texto}</pre>;
  if (b.tipo === 'citacao') return <pre>{b.texto}</pre>;
  if (b.tipo === 'lista') return <ul>{b.itens.map((t, i) => <li key={i}><Linha s={t} /></li>)}</ul>;
  if (b.tipo === 'passos') return <ol>{b.itens.map((t, i) => <li key={i}><Linha s={t} /></li>)}</ol>;
  return <p><Linha s={b.texto} /></p>;
}

function duracao(s) {
  const t = Math.round(Number(s) || 0);
  return t ? `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` : '';
}

export default async function Analise({ params }) {
  const { slug } = await params;
  const acervo = carregarAcervo();
  const a = acharAnalise(acervo, slug);
  if (!a) notFound();
  const secoes = secoesDoDoc(a.doc);
  const nasceram = musicasDa(acervo, a);
  return (
    <div className="ficha">
      <p className="meta"><Link href="/analises">← as análises</Link></p>
      <h1>{a.nome}</h1>
      <p className="meta">
        {[a.canal, a.tipo, duracao(a.duracao_s), a.bpm && `${a.bpm} bpm`, a.mood].filter(Boolean).join(' · ')}
      </p>
      {/* Miniatura com link, e não o player embutido: muito clipe de gravadora
          proíbe a incorporação, e a página abria com "Este vídeo não está
          disponível" no lugar mais nobre dela. */}
      {a.yt ? (
        <a className="original" href={a.casa.url} target="_blank" rel="noopener">
          <Miniatura yt={a.yt} paleta={a.paleta} alt={`miniatura de ${a.nome}`} />
          <span>▶ assistir no YouTube</span>
        </a>
      ) : a.casa ? (
        <p className="acoes">
          <a className="acao" href={a.casa.url} target="_blank" rel="noopener">
            ver o original · {a.casa.nome} ↗
          </a>
        </p>
      ) : null}
      {a.resumo ? <p className="lead">{a.resumo}</p> : null}
      {nasceram.length ? (
        <p className="acoes">
          <span>{nasceram.length === 1 ? 'Esta análise virou música:' : 'Esta análise virou músicas:'}</span>
          {nasceram.map((m) => (
            <Link className="acao" key={m.id} href={`/${m.id}`} prefetch={false}>
              ♪ {m.producao.titulo} →
            </Link>
          ))}
        </p>
      ) : null}
      <p className="meta">
        Abaixo, como o vídeo foi feito: luz, câmera, cortes, som e texto na tela. No fim, os passos e
        os prompts para você refazer algo parecido.
      </p>
      {(a.paleta || []).length ? (
        <div className="pal grande">
          {a.paleta.map((c, i) => <i key={i} title={c} style={{ background: c }} />)}
        </div>
      ) : null}
      {(a.tags || []).length ? (
        <p>{a.tags.map((t) => <span className="pill" key={t}>{t}</span>)}</p>
      ) : null}
      <div className="doc">
        {secoes.map((s, i) => (
          <section key={i}>
            <h2>{s.titulo}</h2>
            {s.blocos.map((b, j) => <Bloco key={j} b={b} />)}
          </section>
        ))}
      </div>
    </div>
  );
}
