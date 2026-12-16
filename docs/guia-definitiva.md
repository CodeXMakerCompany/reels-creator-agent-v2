# Guía definitiva: publicar Reels, TikToks y Shorts (nicho sci‑fi / espacio, LatAm)

> Investigación de tendencias: diciembre 2026. Las cifras vienen de blogs de marketing, no de documentación oficial: son **hipótesis de partida**. La verdad la da la tabla `formulas` de Airtable. Revisa esta guía cada mes con `/analizar-formulas`.

## 0. Principios que comparten todas las redes

1. **Retención > todo.** Las tres plataformas premian el tiempo de visualización, el % de vídeo completado y los rewatches. Los metadatos ayudan a clasificar el vídeo, pero no lo salvan si nadie lo ve completo.
2. **Hook en 1–2 s.** Debe llegar en tres capas a la vez:
   - **Visual:** la imagen más impactante va primero, no al final.
   - **Texto en pantalla:** 3–7 palabras.
   - **Voz:** la primera frase ya es el hook. Nada de "Hola, hoy les traigo…".
3. **Búsqueda social.** TikTok, IG y YouTube leen el audio (transcripción), el texto en pantalla y el caption. La keyword principal tiene que **decirse**, **mostrarse** y **escribirse**.
4. **Hashtags = clasificación, no alcance.** Usa 3–5 específicos. Nada de muros de hashtags.
5. **Compartidos y guardados** pesan más que los likes. Diseña cada vídeo para que alguien diga "tienes que ver esto" o "lo guardo para después".
6. **Un vídeo, tres copys.** Se sube el mismo archivo, pero el título, el caption, los hashtags y el CTA se adaptan a cada plataforma. No subas el vídeo con la marca de agua de otra red.

### Reglas comunes de copy (todas las redes)
Las skills `reel-instagram`, `reel-tiktok`, `short-youtube`, `reel-facebook`, `post-threads` y `pulir-copy` remiten aquí; no las repiten.
- **Idioma:** español LatAm neutro, de tú. Prohibido "vosotros", voseo, "flipar", "mola", "Hola, hoy les traigo…".
- **Rigor:** cada cifra sale de `fuentes.md` (verificada o corregida). Lo especulativo va con "podría" o "según una hipótesis", y la ficción se nombra como ficción ("en la novela…", "en el lore de…").
- **La promesa se cumple:** el título, el texto en pantalla y el caption solo prometen lo que el vídeo entrega.
- **Sin episodios:** nunca "EP.02", "parte 2" ni "sígueme para la siguiente parte". El seguimiento es una pregunta abierta ("¿Qué quieres que te explique después?"). Si el tema da para más, se anota como idea a futuro.
- **Un solo CTA** por plataforma.
- **Hashtags:** 3–5, de categoría. Sin #fyp, #parati, #viral, #foryou, #explore. **En español**, salvo nombres propios (#Halo, #Ringworld, #JamesWebb) o términos que el público LatAm busca en inglés. Motivo: TikTok e IG funcionan como buscadores y tu público busca en español; un tag en inglés atrae a quien no entiende el audio, la retención baja y el vídeo se distribuye menos. En los **tags de YouTube** (pesan poco) se puede añadir la variante en inglés del nombre propio como extra.
- **Referencias pop** ("como en Halo"): solo las que estén en `fuentes.md`, con la redacción segura que indica. Nunca se dice que una obra copió a otra o se inspiró en ella, salvo que esté confirmado. Van en caption, hashtags, tags y comentario fijado, no en el hook hablado si el vídeo no las menciona.
- **Sin paréntesis** en texto publicable (ver `pulir-copy`).

## 1. El nicho: ciencia real + ficción

Cada pieza declara su **eje** (campo `Eje` en Airtable):

| Eje | Qué es | Regla de rigor |
|---|---|---|
| Ciencia real | Noticias espaciales, astronomía, física | Cada cifra se verifica (NASA, ESA, JAXA, arXiv o paper). Si no se puede verificar, no se publica. |
| Ficción | Lore, cine, libros, juegos, worldbuilding | Se marca claramente como ficción. Sin spoilers en el hook salvo aviso. |
| Ciencia vs ficción | "¿Es posible X de [película]?" | El mejor formato del nicho. Separa siempre qué es real, qué es especulativo y qué es ficción. |

Lo especulativo se dice como especulativo: "según una hipótesis…", "podría…". **Nunca** se presenta como hecho. Un error científico en los comentarios destruye la credibilidad del canal.

### Guardia de nicho (obligatoria)
Antes de generar nada, el agente compara el tema del vídeo con el nicho del canal (tabla `canales`). Si el tema se sale del nicho, **avisa y pregunta** antes de seguir. No inventa un puente forzado.

## 2. Biblioteca de hooks (fórmulas)

Cada hook se etiqueta con su tipo. Ese valor va al campo `Tipo de hook` y permite medir qué fórmula gana.

| Tipo | Plantilla | Ejemplo |
|---|---|---|
| Dato imposible | "[Cosa] [hace algo absurdo pero real]." | "Hay una estrella que gira 716 veces por segundo." |
| Pregunta directa | "¿Sabías que…?" / "¿Por qué…?" | "¿Por qué nunca vemos el otro lado de la Luna?" |
| ¿Qué pasaría si…? | "¿Qué pasaría si [escenario]?" | "¿Qué pasaría si la Tierra dejara de girar 1 segundo?" |
| Mito vs realidad | "[Película] te mintió sobre [X]." | "Interstellar te mintió… pero solo en una cosa." |
| Misterio / curiosity gap | "Esto no debería existir." | "La NASA detectó una señal que repite cada 16 días." |
| Escala / comparación | "Si [objeto] fuera del tamaño de [cosa cotidiana]…" | "Si el Sol fuera una pelota de playa, la Tierra estaría a 30 m." |
| Advertencia / amenaza | "Hay algo que viene hacia nosotros." | "Hay un asteroide con fecha: 2029." |
| Lista / cuenta regresiva | "3 [cosas] que [promesa]." | "3 planetas donde llueve algo que no es agua." |
| POV / narrativa | "POV: eres el último astronauta en…" | "POV: despiertas en una nave generacional." |
| Noticia de última hora | "Acaba de pasar: [hecho]." | "Acaban de encontrar agua en…" |

**Reglas para escribir hooks:**
- Máximo ~12 palabras habladas y 3–7 en pantalla.
- Un número concreto le gana a un adjetivo: "716 veces por segundo" funciona mejor que "muy rápido".
- No prometas lo que el vídeo no entrega. El clickbait falso hunde la retención y el canal.
- Español LatAm neutro. Evita "vosotros", "flipar", "mola".
- Cada publicación lleva **3 variantes de hook**, cada una con una fórmula distinta. El usuario elige y las descartadas también se guardan.

## 3. Instagram Reels

| Elemento | Recomendación |
|---|---|
| Duración | 15–60 s para alcance; hasta 90 s si la retención aguanta. Los vídeos de hasta 3 min se publican como Reel. |
| Formato | 9:16, 1080×1920. Deja libres los ~250 px de abajo y la franja derecha, donde va la UI. |
| Caption | La **1ª línea** (~125 caracteres) es lo único que se ve sin tocar "más": ahí va un mini‑hook con la keyword. Después, 2–4 líneas de valor y el CTA. Total recomendado: 150–400 caracteres. |
| Keywords | El caption y el texto en pantalla pesan más que los hashtags en la búsqueda de IG. Usa la keyword principal de forma natural en la 1ª línea. |
| Hashtags | 3–5 al final: 1 amplio (#espacio), 2–3 de nicho (#astronomia, #cienciaficcion) y 0–1 de tema (#jameswebb). |
| Portada | Imagen propia 1080×1920. El grid de perfil la recorta a **3:4 centrado**, así que el texto clave va en el centro. |
| CTA | Para crecer seguidores, lo que más funciona es pedir que **lo envíen**: "Mándaselo a quien todavía cree que…". También sirve guardar. No se prometen partes ni episodios numerados (decisión del canal, dic 2026). |
| Trial Reels | Úsalos para probar hooks con gente que no te sigue antes de publicarlos al feed. Es nuestro A/B test nativo. |
| Colaboraciones | Los "Collab" con otra cuenta del nicho duplican la audiencia inicial. |
| Audio | El trending audio ayuda poco en vídeos con voz en off. Si se usa, ponlo a volumen bajo bajo la voz. |
| Ubicación | Opcional: ciudad/país LatAm para la señal local. |

## 4. TikTok

| Elemento | Recomendación |
|---|---|
| Duración | 30–90 s es la zona fuerte. TikTok empuja vídeos de 1–3 min **si la retención se sostiene**; si no, recorta. |
| Formato | 9:16. Zonas seguras: deja libres ~150 px arriba, ~400 px abajo y ~150 px a la derecha. |
| Título/caption | TikTok funciona como buscador. La keyword principal va en los **primeros 80 caracteres**. Recomendado: 80–220 caracteres, escrito como frase que alguien buscaría ("por qué Plutón ya no es planeta"). |
| Texto en pantalla | Obligatorio en los primeros 2 s y con la keyword. TikTok lo lee (OCR). |
| Keywords habladas | Di la keyword en la primera frase del voice‑over. |
| Hashtags | 3–5. En cuentas pequeñas importan poco; úsalos como etiqueta de categoría. Evita #fyp/#parati: no aportan señal. |
| Portada | Elige un frame o sube una portada con un texto de 3–5 palabras. Las portadas se ven en el perfil en 3:4. |
| CTA | Una pregunta polémica pero sana que active comentarios ("¿Tú vivirías en Marte? Sí o no"). |
| Comentarios | Responde comentarios con vídeo: es contenido nuevo y lo empuja el algoritmo. Sin series numeradas (ver Reglas comunes). |
| Formato extra | Los carruseles de foto en TikTok tienen buen alcance para datos y listas: son reutilizables. |

## 5. YouTube Shorts

| Elemento | Recomendación |
|---|---|
| Duración | Hasta 3 min cuentan como Short. 30–60 s es lo más seguro; los loops perfectos (el final enlaza con el inicio) suben los rewatches. |
| Título | **Sí importa** (búsqueda y sugeridos). Que tenga 40–70 caracteres, la keyword al inicio y curiosidad sin mentir. Opcional: 1 hashtag al final. |
| Descripción | En la 1ª línea, reformula la promesa con keywords. Después, 1–3 frases de contexto, la fuente si es ciencia real y el CTA. Hashtags: 3 (los 3 primeros se muestran sobre el título). |
| Tags | Poco peso. Pon 5–10 variantes y errores ortográficos comunes del tema. |
| Vídeo relacionado | Enlaza el Short a un vídeo largo o a otro Short del canal (función "Vídeo relacionado"). Así los Shorts funcionan como embudo. |
| Miniatura | Elige el frame o sube una portada desde la app móvil si tu cuenta lo permite. En el feed casi no se ve, pero en búsqueda, el canal y los sugeridos sí. |
| CTA | Pregunta abierta de seguimiento ("¿Qué quieres que explique después?"), sin prometer partes. Fija un comentario con un dato extra y una pregunta. |
| Idioma | Configura el idioma del vídeo como Español (Latinoamérica) para los subtítulos automáticos y la búsqueda. |

## 6. Cuándo publicar

La hora y el día no cambian las vistas (estudio de 3,098 Shorts, dic 2026; ver `.claude/skills/guion-short/references/research.md`). Publica cuando esté listo.

## 7. Checklist de publicación

- [ ] El tema encaja en el nicho del canal (guardia de nicho).
- [ ] El hook entra en ≤2 s con imagen, texto y voz.
- [ ] La keyword aparece hablada, en pantalla y en el caption o título.
- [ ] Los datos de ciencia real están verificados y la fuente va en la descripción de YT.
- [ ] El usuario aprobó idea, guion, propuesta, video y captions (5 puertas).
- [ ] Copy adaptado por plataforma: IG, TikTok y YT.
- [ ] 3–5 hashtags por plataforma.
- [ ] La portada respeta las zonas seguras y el recorte 3:4.
- [ ] El vídeo no tiene la marca de agua de otra red.
- [ ] "aprobado" → registro en Airtable (`formulas`, `Aprobado`).
- [ ] Video y miniatura en Drive, comprobados (`docs/subir-videos-drive.md`), y `payload.json` armado.
- [ ] Comentario fijado pegado a mano.
- [ ] Publicado → `Publicado` con URL.
- [ ] A las 24 h y a los 7 días: métricas en Airtable.

## Fuentes de la investigación (dic 2026)
- [Later – Reels algorithm](https://later.com/blog/instagram-reels-algorithm/) · [Hootsuite – Reels 2026](https://blog.hootsuite.com/instagram-reels/) · [SocialPilot – Reels algorithm sept 2026](https://www.socialpilot.co/blog/instagram-reels-algorithm)
- [MetadataReactor – TikTok algorithm 2026](https://metadatareactor.com/blog/tiktok-algorithm-guide-2026/) · [TheContentLabs – SEO captions test](https://thecontentlabs.app/blog/do-seo-captions-work-on-tiktok-instagram-2026) · [Voqusa – TikTok SEO 2026](https://www.voqusa.com/en/blog/tiktok-seo-guide-2026)
- [HashtagTools – Shorts limits 2026](https://hashtagtools.io/blog/youtube-shorts-character-limits-title-description-hashtags-2026) · [Miraflow – Shorts best practices 2026](https://miraflow.ai/blog/youtube-shorts-best-practices-2026-complete-guide)
