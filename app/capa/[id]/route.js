import sharp from 'sharp';
import { acharMusica, carregarAcervo } from '@/lib/acervo';

// A capa DEITADA (16:9, JPEG, ~100 KB), feita na hora a partir da quadrada que já
// está no Hugging Face. Serve para dois lugares que a quadrada servia mal:
//
// - a prévia do link no WhatsApp e no Telegram, que quer imagem larga e desiste
//   de arquivo grande — a capa cheia é um PNG de 1 a 1,6 MB;
// - o pôster do clipe, que é 16:9 e recebia a quadrada de 1,4 MB com duas barras.
//
// Nada é gravado: a CDN guarda o resultado, e a mídia continua morando só no HF.
const L = 1280;
const A = 720;
const LADO = 664; // sobra uma margem em cima e embaixo: quem corta para 1,91:1 não corta a capa

export async function GET(_req, { params }) {
  const { id } = await params;
  const m = acharMusica(carregarAcervo(), id.replace(/\.jpe?g$/i, ''));
  if (!m?.faixa.capa) return new Response('capa não encontrada', { status: 404 });
  try {
    const r = await fetch(m.faixa.capa, { signal: AbortSignal.timeout(9000), cache: 'no-store' });
    if (!r.ok) throw new Error(`capa: HTTP ${r.status}`);
    const crua = Buffer.from(await r.arrayBuffer());
    // O fundo é a própria capa, ampliada e borrada — o mesmo desenho das capas de
    // YouTube do motor. Borrar pequeno e ampliar dá o mesmo efeito em menos tempo.
    // Só a metade de CIMA dela: embaixo mora o título, e letra borrada atrás de
    // letra parece defeito de impressão. São DOIS passos: o sharp aceita um
    // `resize` por passada, e o segundo apagava o primeiro em silêncio.
    const mini = await sharp(crua)
      .resize(L / 8, A / 8, { fit: 'cover', position: 'top' })
      .blur(9)
      .toBuffer();
    const fundo = await sharp(mini).resize(L, A).modulate({ brightness: 0.6 }).toBuffer();
    const quadro = await sharp(crua).resize(LADO, LADO, { fit: 'cover' }).toBuffer();
    const jpg = await sharp(fundo)
      .composite([{ input: quadro, gravity: 'centre' }])
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();
    return new Response(jpg, {
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400',
      },
    });
  } catch {
    // HF lento ou fora do ar: a miniatura quadrada, sem guardar o tropeço.
    return new Response(null, {
      status: 302,
      headers: { Location: m.faixa.thumb, 'Cache-Control': 'no-store' },
    });
  }
}
