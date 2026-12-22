import Link from 'next/link';

export const metadata = { title: 'página não encontrada' };

export default function NaoEncontrada() {
  return (
    <div className="ficha">
      <h1>Essa página não existe.</h1>
      <p className="lead">
        O link pode ter vindo cortado. A música que você procura deve estar{' '}
        <Link href="/">no acervo</Link>, e as análises ficam <Link href="/analises">aqui</Link>.
      </p>
    </div>
  );
}
