# musicavideo-pub — INEMA MUSICAVIDEO V2.x.x

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

A **vitrine** do acervo do [musicavideo](https://github.com/inematds/musicavideo):
os clipes, as faixas e as capas servidos do Hugging Face, o painel na Vercel.

## 📖 Guia de uso

Guia completo (landing + passo a passo): **https://inematds.github.io/musicavideo-pub/guia/**

Não confundir com **o painel** — esse é o local (`musicavideo painel`,
`INEMA MUSICAVIDEO V1.x.x`), onde se ouve, se compara, se manda para a lixeira e
onde se **aprova o que sobe para cá**. Aqui é só leitura, com uma exceção: o
**like** do público.

## O processo, do início ao fim

🧠 = sessão com o Nei · ⚙️ = script ou serviço (zero token)

| # | Passo | Comando / o que acontece | Quem |
|---|---|---|---|
| 1 | Produzir | o [musicavideo](https://github.com/inematds/musicavideo) faz música, capa e clipe a partir do pedido | 🧠 + ⚙️ |
| 2 | Escolher | no painel local (`musicavideo painel`, :5400), ouvir as versões e aprovar a que sobe | 🧠 |
| 3 | Subir a mídia | o botão do painel (ou `musicavideo publica-hf`) manda clipe, faixa e capas para o Hugging Face | ⚙️ |
| 4 | Gravar o texto | o mesmo comando reescreve `data/manifest.json` neste repo, faz o commit e o `git push` | ⚙️ |
| 5 | Publicar | o push vira deploy na Vercel; a página de cada música e de cada análise nasce do manifesto | ⚙️ |
| 6 | Mexer no site | editar aqui, `npm test`, `npm run build`, conferir em `npm run start` e só então `git push` | 🧠 |

Título, letra, busca, estilos, sitemap e capa de compartilhamento saem do
manifesto sozinhos: produção nova não pede nenhum ajuste à mão neste repo.

## Como funciona

```
painel local  --aprova-->  publica-hf  --mídia-->  dataset no Hugging Face
                               |                             |
                               | data/manifest.json          | <video>, <audio>, capas
                               v                             v
                        este repo  --push-->  esta app (Vercel)
                                                 |  like
                                                 v
                                   musicavideo likes  -->  painel local
```

- **Arquivos:** dataset público `Inematds/musicavideo-acervo`. Os `<video>` e
  `<audio>` buscam direto lá — o `resolve/main` do HF serve range request
  (verificado: HTTP 206 com `Content-Range` num mp4 de 101 MB), então a barra do
  vídeo navega sem proxy nenhum. Esta app não guarda mídia. A única imagem que ela
  faz é a capa deitada (`/capa/<id>.jpg`), montada na hora a partir da quadrada do
  HF: é o pôster do clipe e a prévia do link no WhatsApp e no Telegram.
- **Metadados:** `data/manifest.json`, escrito pelo `musicavideo publica-hf` a
  partir do MESMO coletor que o painel local usa. Mora aqui no repo e viaja no build.
- **Identidade:** cada música é `MVD-000` + versão, e é a URL da página
  (`/mvd-014-v1`). A forma antiga (`/mvd-014`) continua abrindo a versão aprovada.
- **Tocar em sequência:** o botão da home monta a fila com tudo o que a busca e o estilo
  acharam (também o que está atrás do "mostrar mais"), uma versão por música. O player
  mora no `layout`, que não é desmontado ao trocar de página, e por isso não para
  (`app/Radio.js`, `lib/radio.js`).
- **De que vídeo a música nasceu:** produção nova traz o `slug` da análise no manifesto
  (`analise`). As antigas estão em `data/inspiracoes.json`, ligadas pelo texto, e o
  `npm test` confere que o prompt de cada análise está mesmo no pedido.
- **Letra:** sai do plano que já vem no manifesto. Produção derivada, sem plano
  próprio, usa a da produção-mãe.
- **Estilos da busca:** os gêneros são texto livre do planejador; `lib/textos.js`
  agrupa em famílias. Gênero novo que não cair em nenhuma aparece como "outras", e
  o `npm test` avisa.

## O que NÃO está aqui

- **`fonte.mp4` das análises.** É vídeo de terceiros baixado do YouTube:
  re-hospedar seria redistribuição. Cada análise tem a sua página, com o TEXTO e a
  miniatura que leva ao vídeo original.
- **`raw/`, pastas de teste, `clipe.mp4` duplicado.** Ficam na máquina.
- **Lixeira e aprovação.** São gestos de trabalho — vivem no painel local.

## O like

A única escrita do público, e a razão de a app não ser HTML estático puro.
Guardado num Redis REST (Vercel KV / Upstash), onde `INCR` é atômico. Variáveis:

| variável | para quê |
|---|---|
| `KV_REST_API_URL` / `UPSTASH_REDIS_REST_URL` | endpoint do KV |
| `KV_REST_API_TOKEN` / `UPSTASH_REDIS_REST_TOKEN` | token |
| `HF_REPO` | dataset, se não for o padrão |

**Sem essas variáveis a app continua de pé** — o contador some e o clique não
persiste. Vitrine sem contador é vitrine; vitrine que não abre não é nada. É
assim que ela está hoje: o like ficou para depois, de propósito.

O caminho curto para ligar: no projeto da Vercel, **Storage → Create Database →
Upstash Redis**, conectar ao projeto e reimplantar. A Vercel injeta as duas
variáveis sozinha — não se digita nada. Criando direto na Upstash, os valores
estão na aba **REST API** do banco (o token tem que ser o de escrita; o
read-only não serve, porque o like escreve).

As contagens voltam para o painel local com `musicavideo likes`
(`MUSICAVIDEO_PUB_URL` apontando para cá), e viram um ♥ em cada card. Sem esse
retorno, o único sinal de público que o projeto tem morreria aqui.

## Deploy

Importar **este repo** na Vercel com *Root Directory* `./` (o default). Depois
disso, publicar é `git push` — o webhook faz o resto.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # as funções de texto, contra o manifesto de verdade
npm run build
```
