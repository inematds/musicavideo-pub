# musicavideo-pub — INEMA MUSICAVIDEO V2.x.x

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

La **vitrina** del acervo de [musicavideo](https://github.com/inematds/musicavideo):
los clips, las pistas y las portadas servidos desde Hugging Face; el panel, en Vercel.

## 📖 Guía de uso

Guía completa (landing + paso a paso): **https://inematds.github.io/musicavideo-pub/guia/es/**

No confundir con **el panel** — ese es el local (`musicavideo painel`,
`INEMA MUSICAVIDEO V1.x.x`), donde se escucha, se compara, se envía a la papelera y
donde se **aprueba lo que se publica aquí**. Aquí solo se puede leer, con una excepción: el
**like** del público.

## El proceso, de principio a fin

🧠 = sesión con Nei · ⚙️ = script o servicio (cero tokens)

| # | Paso | Comando / qué sucede | Quién |
|---|---|---|---|
| 1 | Producir | [musicavideo](https://github.com/inematds/musicavideo) crea la música, la portada y el clip a partir del pedido | 🧠 + ⚙️ |
| 2 | Elegir | en el panel local (`musicavideo painel`, :5400), escuchar las versiones y aprobar la que se va a publicar | 🧠 |
| 3 | Subir los archivos | el botón del panel (o `musicavideo publica-hf`) envía el clip, la pista y las portadas a Hugging Face | ⚙️ |
| 4 | Guardar el texto | el mismo comando reescribe `data/manifest.json` en este repo, hace el commit y ejecuta `git push` | ⚙️ |
| 5 | Publicar | el push activa el despliegue en Vercel; la página de cada canción y de cada análisis se genera a partir del manifiesto | ⚙️ |
| 6 | Modificar el sitio | editar aquí, ejecutar `npm test` y `npm run build`, verificar con `npm run start` y solo entonces ejecutar `git push` | 🧠 |

El título, la letra, la búsqueda, los estilos, el sitemap y la portada para compartir salen
automáticamente del manifiesto: cada nueva producción se incorpora sin ajustes manuales en este repo.

## Cómo funciona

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

- **Archivos:** dataset público `Inematds/musicavideo-acervo`. Los elementos `<video>` y
  `<audio>` cargan los archivos directamente desde allí — el `resolve/main` de HF admite solicitudes de rango
  (verificado: HTTP 206 con `Content-Range` en un mp4 de 101 MB), así que se puede avanzar o retroceder
  en el video sin ningún proxy. Esta app no almacena archivos multimedia. La única imagen que genera
  es la portada horizontal (`/capa/<id>.jpg`), que se crea al momento a partir de la portada cuadrada
  de HF: sirve como póster del clip y como vista previa del enlace en WhatsApp y Telegram.
- **Metadatos:** `data/manifest.json`, escrito por `musicavideo publica-hf` a
  partir del MISMO colector que usa el panel local. Se guarda en este repo y se incluye en el build.
- **Identidad:** cada canción se identifica con `MVD-000` + versión, y ese identificador forma la URL de la página
  (`/mvd-014-v1`). El formato anterior (`/mvd-014`) sigue abriendo la versión aprobada.
- **Reproducir en secuencia:** el botón de la página de inicio arma la cola con todo lo que coincide con la búsqueda y el estilo
  (incluido lo que está detrás de "mostrar mais"), con una versión por canción. El reproductor está en el `layout`, que sigue montado
  al cambiar de página, así que la reproducción continúa (`app/Radio.js`, `lib/radio.js`).
- **En qué video se inspiró la canción:** cada producción nueva incluye el `slug` del análisis en el manifiesto
  (`analise`). Las producciones anteriores están en `data/inspiracoes.json`, vinculadas por el texto, y
  `npm test` comprueba que el prompt de cada análisis figure en la solicitud.
- **Letra:** se obtiene del plan incluido en el manifiesto. Si una producción derivada no tiene
  un plan propio, usa la letra de la producción madre.
- **Estilos de búsqueda:** el planificador escribe los géneros como texto libre; `lib/textos.js`
  los agrupa en familias. Si un género nuevo no encaja en ninguna, aparece como "outras" (otras) y
  `npm test` avisa.

## Qué NO está aquí

- **`fonte.mp4` de los análisis.** Es un video de terceros descargado de YouTube:
  volver a alojarlo sería redistribuirlo. Cada análisis tiene su propia página con el TEXTO y
  una miniatura que lleva al video original.
- **`raw/`, carpetas de prueba, `clipe.mp4` duplicado.** Se quedan en la máquina.
- **Papelera y aprobación.** Son acciones de trabajo: están en el panel local.

## El like

La única escritura del público, y la razón por la que la app no es HTML estático puro.
Se guarda en un Redis REST (Vercel KV / Upstash), donde `INCR` es atómico. Variables:

| variable | para qué |
|---|---|
| `KV_REST_API_URL` / `UPSTASH_REDIS_REST_URL` | endpoint del KV |
| `KV_REST_API_TOKEN` / `UPSTASH_REDIS_REST_TOKEN` | token |
| `HF_REPO` | dataset, si no es el predeterminado |

**Sin estas variables la app sigue funcionando** — el contador desaparece y el clic no
se guarda. Una vitrina sin contador sigue siendo una vitrina; una vitrina que no abre no es nada. Así
está hoy: el like quedó para después, a propósito.

La forma rápida de activarlo: en el proyecto de Vercel, **Storage → Create Database →
Upstash Redis**, conectarlo al proyecto y volver a desplegar. Vercel inyecta las dos
variables automáticamente — no hay que escribir nada. Si se crea directamente en Upstash, los valores
están en la pestaña **REST API** de la base de datos (el token debe ser el de escritura; el
de solo lectura no sirve, porque el like escribe).

Los conteos vuelven al panel local con `musicavideo likes`
(`MUSICAVIDEO_PUB_URL` apuntando aquí), y se convierten en un ♥ en cada tarjeta. Sin ese
retorno, la única señal del público que tiene el proyecto desaparecería aquí.

## Deploy

Importar **este repo** en Vercel con *Root Directory* `./` (el valor predeterminado). Después
de eso, publicar es `git push` — el webhook hace el resto.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # prueba las funciones de texto con el manifiesto real
npm run build
```
