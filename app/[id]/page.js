import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  acharMusica,
  acharProducao,
  analiseDe,
  capaDeitada,
  carregarAcervo,
  langDaLetra,
  mb,
  musicas,
  slugDoMvd,
} from '@/lib/acervo';
import { ativo as contador } from '@/lib/likes';
import { instrumental, letraDe, linguaDe, outrosClipes, pedidoDe, raizDe } from '@/lib/producao';
import { SITE, previa } from '@/lib/site';
import { cortar, nomeDoIdioma, partesDaLetra } from '@/lib/textos';
import Compartilhar from '../Compartilhar';
import Like from '../Like';

export const revalidate = 3600;

export async function generateStaticParams() {
  const acervo = await carregarAcervo();
  // As duas rotas convivem: uma por MÚSICA (o que os cards abrem) e a antiga
  // por PRODUÇÃO, que continua de pé para não quebrar link já compartilhado.
  return [
    ...musicas(acervo).map((m) => ({ id: m.id })),
    ...acervo.musicavideo.map((x) => ({ id: slugDoMvd(x) })),
  ];
}

// A música que uma página mostra. A rota antiga (`/mvd-013`) cai na versão
// aprovada, ou na primeira; o `canonical` diz ao buscador que as duas são uma só.
function escolher(acervo, id) {
  const m = acharMusica(acervo, id);
  if (m) return { m, x: m.producao };
  const x = acharProducao(acervo, id);
  if (!x) return {};
  const desta = musicas(acervo).filter((o) => o.producao.slug === x.slug);
  return { m: desta.find((o) => o.faixa.aprovada) || desta[0], x };
}

function descrever(acervo, x, f) {
  const lista = acervo.musicavideo;
  const semVoz = instrumental(lista, x);
  const lingua = linguaDe(lista, x);
  // Só o começo do gênero: "épico chinês cinematográfico (instrumentos Ming + …)".
  const estilo = cortar(String(x.genero || '').split(/\s*[(/—]/)[0], 70);
  const falta = lingua && !estilo.includes(lingua);
  const que = [estilo, semVoz ? 'instrumental' : falta && `em ${lingua}`].filter(Boolean).join(', ');
  const partes = ['Música', !semVoz && 'voz', 'capa', f?.clipe && 'clipe'].filter(Boolean);
  const feitos = `${partes.slice(0, -1).join(', ')} e ${partes[partes.length - 1]}`;
  return `${que ? `${que.charAt(0).toUpperCase()}${que.slice(1)}. ` : ''}${feitos} por IA a partir de um pedido em texto.`;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const acervo = await carregarAcervo();
  const { m, x } = escolher(acervo, id);
  if (!x) return { title: 'não encontrado' };
  if (!m) return { title: x.titulo };
  const title = `${x.titulo} · versão ${m.faixa.n}`;
  const description = descrever(acervo, x, m.faixa);
  const imagem = m.faixa.capa
    ? { url: capaDeitada(m), width: 1280, height: 720, alt: `capa de ${x.titulo}` }
    : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/${m.id}` },
    ...previa({ title, description, url: `/${m.id}`, imagem }),
  };
}

// O clipe dito em dados, para o buscador saber que a página É um vídeo.
function DadosDoClipe({ m, descricao }) {
  const { producao: x, faixa: f } = m;
  if (!f.clipe) return null;
  const dados = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: `${x.titulo} · versão ${f.n}`,
    description: descricao,
    thumbnailUrl: [`${SITE}${capaDeitada(m)}`],
    uploadDate: x.quando,
    contentUrl: f.clipe,
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(dados).replace(/</g, '\\u003c') }}
    />
  );
}

// A letra, com a parte (refrão, ponte…) em cima de cada bloco. As marcações do
// Suno que são direção de palco ficam só com o nome: quem lê quer cantar junto.
function Letra({ letra, semVoz }) {
  if (!letra) {
    return (
      <section className="letra">
        <h2>Letra</h2>
        <p className="meta">
          {semVoz ? 'Esta é instrumental: não tem letra.' : 'A letra desta música não foi registrada.'}
        </p>
      </section>
    );
  }
  const lingua = nomeDoIdioma(letra.idioma);
  return (
    <section className="letra" lang={langDaLetra(letra)}>
      <h2 lang="pt-BR">
        Letra {lingua ? <span className="v">· {lingua}</span> : null}
      </h2>
      {partesDaLetra(letra.texto).map((b, i) => (
        <div className="bloco" key={i}>
          {b.parte ? <h3>{b.parte}</h3> : null}
          {b.linhas.length ? <p>{b.linhas.join('\n')}</p> : null}
        </div>
      ))}
    </section>
  );
}

// O pedido que deu origem à música. Vários são o texto de uma análise inteira,
// com quatro mil letras: o começo basta para entender, o resto abre no clique.
function Pedido({ texto }) {
  if (!texto) return null;
  const curto = cortar(texto, 280);
  if (curto === texto.replace(/\s+/g, ' ').trim()) {
    return <blockquote className="pedido">{texto}</blockquote>;
  }
  return (
    <details className="pedido-longo">
      <summary>
        <span className="curto">{curto}</span> <span className="ver">ler inteiro</span>
      </summary>
      <blockquote className="pedido">{texto}</blockquote>
    </details>
  );
}

// O texto que as duas versões dividem. Ele se repete de propósito: cada página
// tem de se bastar sozinha, e o pedido/prompts são o que explicam o que se
// está ouvindo. Duplicar texto é barato; obrigar a voltar para entender, não.
function Texto({ x }) {
  const P = x.prompts;
  return (
    <>
      {P ? (
        <details className="prompts">
          <summary>ver os prompts que foram para os provedores</summary>
          <div className="corpo">
            {P.conceito ? (<><h4>conceito da capa</h4><p>{P.conceito}</p></>) : null}
            {P.tagline ? (<><h4>tagline</h4><p>{P.tagline}</p></>) : null}
            {P.estilo ? (<><h4>estilo da música (Suno)</h4><p>{P.estilo}</p></>) : null}
            {P.imagem ? (<><h4>capa</h4><p>{P.imagem}</p></>) : null}
            {P.negativo ? (<><h4>capa · negativo</h4><p>{P.negativo}</p></>) : null}
            {(P.shots || []).length ? (
              <>
                <h4>decupagem · {P.shots.length} planos</h4>
                {P.shots.map((sh, i) => (
                  <div className="shot" key={i}>
                    <span className="meta">
                      {sh.n}. {sh.secao}
                      {sh.camera ? ` · ${sh.camera}` : ''}
                    </span>
                    <p>{sh.prompt}</p>
                    {sh.alt ? <p className="alt">alt: {sh.alt}</p> : null}
                  </div>
                ))}
              </>
            ) : null}
          </div>
        </details>
      ) : null}
      {(x.docs || []).length ? (
        <p>
          {x.docs.map((d) => (
            <a className="pill" key={d} href={d} target="_blank" rel="noopener">
              abrir {d.split('/').pop()} ↗
            </a>
          ))}
        </p>
      ) : null}
    </>
  );
}

function Cabeca({ x, sufixo }) {
  return (
    <>
      <p className="meta">
        <Link href="/">← o acervo</Link>
      </p>
      <h1>
        {x.titulo}
        {sufixo ? <span className="v"> · {sufixo}</span> : null}
      </h1>
      <p className="meta">
        {[x.mvd, x.genero, x.bpm && `${x.bpm} bpm`, x.tom].filter(Boolean).join(' · ')}
      </p>
    </>
  );
}

// UMA MÚSICA POR PÁGINA: o clipe dela em cima, tocando inteiro, e o resto
// embaixo. A outra versão fica a um link de distância, para quem quiser
// comparar — que era o que a página empilhada fazia por todo mundo.
function Musica({ acervo, m, irmas }) {
  const { producao: x, faixa: f } = m;
  const lista = acervo.musicavideo;
  const raiz = raizDe(lista, x);
  const pedido = pedidoDe(lista, x);
  const inspirou = analiseDe(acervo, x);
  const virou = ['a música', 'a capa', f.clipe && 'o clipe'].filter(Boolean);
  // O mesmo canto com outro clipe: cada produção leva à versão que ela aprovou.
  const outros = outrosClipes(lista, x)
    .map((o) => escolher(acervo, slugDoMvd(o)).m)
    .filter((o) => o?.faixa.clipe);
  return (
    <div className="ficha">
      <DadosDoClipe m={m} descricao={descrever(acervo, x, f)} />
      <Cabeca x={x} sufixo={`versão ${f.n}${f.aprovada ? ' · aprovada\u00a0✓' : ''}`} />

      {f.clipe ? (
        <video
          className="palco"
          controls
          playsInline
          preload="metadata"
          poster={f.capa ? capaDeitada(m) : undefined}
          src={f.clipe}
        />
      ) : (
        <div className="semclipe">
          {x.estados?.clipe === 'erro'
            ? 'O clipe desta versão falhou na geração e ainda não foi refeito.'
            : 'O clipe desta versão ainda não ficou pronto.'}
        </div>
      )}

      <div className="acoes">
        <Compartilhar titulo={x.titulo} />
        <Like mvd={slugDoMvd(x)} versao={f.n} rotulo={`curtir a versão ${f.n}`} nome={x.titulo} contador={contador} />
        {irmas.map((o) => (
          <Link className="acao" key={o.id} href={`/${o.id}`} prefetch={false}>
            ouvir a versão {o.faixa.n} →
          </Link>
        ))}
        {pedido ? <a className="acao" href="#pedido">ver o pedido ↓</a> : null}
      </div>
      {irmas.length ? (
        <p className="meta">
          {instrumental(lista, x)
            ? 'As versões são duas interpretações da mesma peça.'
            : 'As versões têm a mesma letra, em outra interpretação.'}
        </p>
      ) : null}
      {outros.length ? (
        <p className="meta">
          Outro clipe para esta música:{' '}
          {outros.map((o) => (
            <Link className="pill" key={o.id} href={`/${o.id}`} prefetch={false}>
              {o.producao.mvd} →
            </Link>
          ))}
        </p>
      ) : null}

      <div className="colunas">
        <Letra letra={letraDe(lista, x)} semVoz={instrumental(lista, x)} />
        <aside>
          <h2>Só a música</h2>
          {/* A miniatura, não a capa cheia: são 30 KB contra 1,4 MB, e o clique
              abre a de verdade em tamanho real. */}
          {f.capa ? (
            <a href={f.capa} target="_blank" rel="noopener" title="abrir a capa em tamanho real">
              <img src={f.thumb} alt={`capa da versão ${f.n}`} width="480" height="480" loading="lazy" />
            </a>
          ) : null}
          <audio controls preload="none" src={f.url} aria-label={`ouvir ${x.titulo}, versão ${f.n}`} />
          <p className="meta">
            <a href={`${f.url}?download=true`}>
              baixar a música{f.bytes ? ` · ${mb(f.bytes)}` : ''}
            </a>
          </p>
          {pedido ? (
            <>
              <h2 id="pedido">O pedido</h2>
              <p className="meta">
                {raiz.slug === x.slug
                  ? `Foi este texto que virou ${virou.slice(0, -1).join(', ')} e ${virou[virou.length - 1]}.`
                  : `A música veio de ${raiz.mvd}, e este foi o pedido dela. O clipe daqui é outro.`}
              </p>
              {inspirou ? (
                <p className="meta">
                  Ele saiu da análise de um vídeo:{' '}
                  <Link href={`/analises/${inspirou.id}`} prefetch={false}>{cortar(inspirou.nome, 90)} →</Link>
                </p>
              ) : null}
              <Pedido texto={pedido} />
            </>
          ) : null}
        </aside>
      </div>

      <Texto x={x} />
    </div>
  );
}

export default async function Pagina({ params }) {
  const { id } = await params;
  const acervo = await carregarAcervo();
  const { m, x } = escolher(acervo, id);
  if (!x) notFound();
  if (m) {
    const irmas = musicas(acervo).filter((o) => o.producao.slug === x.slug && o.id !== m.id);
    return <Musica acervo={acervo} m={m} irmas={irmas} />;
  }
  return (
    <div className="ficha">
      <Cabeca x={x} />
      <div className="semclipe">Esta produção ainda não tem nenhuma faixa publicada.</div>
      <Pedido texto={x.solicitacao} />
      <Texto x={x} />
    </div>
  );
}
