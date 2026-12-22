import Link from 'next/link';
import { capaDeitada, carregarAcervo, cartao, musicas } from '@/lib/acervo';
import { ativo as contador } from '@/lib/likes';
import { GUIA } from '@/lib/site';
import Acervo from './Acervo';

export const revalidate = 3600;
export const metadata = { alternates: { canonical: '/' } };

// O que é este lugar, dito antes de qualquer capa. O site abria direto na grade
// e nada contava que tudo ali saiu de um pedido em texto — que é a única coisa
// que faz a pessoa olhar de novo. O número sai do manifesto: não envelhece.
function Abertura({ lista, destaque }) {
  const clipes = lista.filter((m) => m.faixa.clipe).length;
  const { producao: x, faixa: f } = destaque;
  return (
    <section className="abertura">
      <div>
        <h1>
          Nenhum cantor gravou estas músicas. <b>Nenhuma câmera filmou estes clipes.</b>
        </h1>
        <p>
          Cada uma nasceu de um pedido em texto: a IA compôs, cantou, desenhou a capa e gerou o
          clipe. Abra qualquer um dos {clipes} clipes e leia a letra e o pedido que deu origem a ele.
        </p>
        <p className="chamada">
          <a className="botao" href={GUIA} target="_blank" rel="noopener">Quero fazer a minha</a>
          <span>
            O passo a passo é grátis, direto na internet. Para gerar, você paga só a música: uns
            US$ 0,08 por pedido.
          </span>
        </p>
      </div>
      <Link className="destaque" href={`/${destaque.id}`}>
        <img
          src={capaDeitada(destaque)}
          alt={`capa de ${x.titulo}`}
          width="1280"
          height="720"
          fetchPriority="high"
        />
        <span className="faixa">
          <b>▶ {x.titulo}</b>
          <i>{x.mvd} · versão {f.n} · a mais nova do acervo</i>
        </span>
      </Link>
    </section>
  );
}

export default async function Home() {
  const acervo = await carregarAcervo();
  const lista = musicas(acervo);
  if (!lista.length) {
    return (
      <p className="vazio">
        O acervo ainda não chegou aqui. As produções aparecem depois de aprovadas
        no painel local e publicadas no acervo.
        {acervo.erro ? <><br />({acervo.erro})</> : null}
      </p>
    );
  }
  const destaque =
    lista.find((m) => m.faixa.aprovada && m.faixa.clipe && m.faixa.capa) || lista[0];
  return (
    <>
      <Abertura lista={lista} destaque={destaque} />
      <Acervo musicas={lista.map((m) => cartao(acervo, m))} contador={contador} />
    </>
  );
}
