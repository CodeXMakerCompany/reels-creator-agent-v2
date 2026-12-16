# Esquema de Airtable — base `social_media` (`apphExwytkb1WOmSS`)

Los nombres de campo se escriben **exactamente** así (con tildes y mayúsculas). Si un `singleSelect` recibe un valor que no está en la lista, Airtable lo rechaza o crea una opción nueva: usa solo los valores listados.

## Tabla `canales` (`tblu0p8KdIaZwSgYl`)

| Campo | Tipo | Notas |
|---|---|---|
| Canal | texto (primario) | Nombre tal como lo dice el usuario. Búsqueda sin distinguir mayúsculas. |
| Nicho | texto largo | Qué cubre el canal y qué **no** cubre. |
| Plataformas | selección múltiple | `Instagram`, `TikTok`, `YouTube Shorts`, `Facebook Reels`, `Threads` |
| Handles | texto largo | Un handle por línea: `IG: @...`, `TT: @...`, `YT: @...` |
| Pilares de contenido | texto largo | 3–5 pilares, uno por línea. |
| Tono y voz | texto largo | Registro, palabras prohibidas, muletillas propias. |
| Público | texto largo | Edad, países, nivel de conocimiento. |
| formulas | enlace inverso | Lo llena Airtable solo. No se escribe. |

## Tabla `formulas` (`tblcH9I63d4QQD4Nu`)

Una fila **por plataforma** por publicación (un vídeo en 5 redes = 5 filas).

| Campo | Tipo | Valores / formato |
|---|---|---|
| Título | texto (primario) | IG: 1ª línea del caption · TT: 1ª frase del caption · YT: título |
| ID | autonumérico | No se escribe. |
| Canal | enlace a `canales` | Array con el record ID del canal: `["rec..."]` |
| Plataforma | selección | `Instagram` · `TikTok` · `YouTube Shorts` · `Facebook Reels` · `Threads` |
| Estado | selección | `Aprobado` · `Publicado` · `Métricas 24h` · `Métricas 7d` · `Analizado`  |
| Fecha publicación | fecha y hora | ISO 8601, zona America/Mexico_City (p. ej. `2026-12-08T19:30:00-06:00`) |
| Tema | texto | 3–8 palabras. |
| Eje | selección | `Ciencia real` · `Ficción` · `Ciencia vs ficción` |
| Tipo de hook | selección | `Dato imposible` · `Pregunta directa` · `¿Qué pasaría si...?` · `Mito vs realidad` · `Misterio / curiosity gap` · `Escala / comparación` · `Advertencia / amenaza` · `Lista / cuenta regresiva` · `POV / narrativa` · `Noticia de última hora` |
| Hook elegido | texto largo | Hook hablado + texto en pantalla. |
| Variantes descartadas | texto largo | Las otras 2 variantes con su tipo: `[Tipo] texto`. |
| Texto en pantalla | texto | 3–7 palabras. |
| Fórmula de título | texto | Plantilla abstracta, p. ej. `[Keyword]: [dato imposible] + [pregunta]`. |
| Caption / descripción | texto largo | Copy final tal como se publicó. |
| Hashtags | texto largo | Separados por espacio. |
| Keywords SEO | texto largo | Separadas por coma; la principal primero. |
| CTA | texto | |
| Comentario fijado | texto largo | Texto para fijar o pegar como primer comentario. |
| Duración (s) | número | Entero. |
| URL | url | URL pública del post. |
| Publicado vía | selección | `Meta Business Suite` · `Manual (app)` |
| Vistas 24h · Vistas 7d · Likes · Comentarios · Compartidos · Guardados · Seguidores ganados | número | Enteros. Métricas de 7 días salvo `Vistas 24h`. |
| Retención promedio % | porcentaje | Decimal: 45 % → `0.45`. |
| Resultado | selección | `Ganadora` · `Normal` · `Floja` (lo pone `analizar-formulas`) |
| Aprendizaje | texto largo | 1–2 frases: qué se aprende de esta fila. |

## Ciclo de vida de `Estado`
`Aprobado` (captions aprobados, aún sin URL) → `Publicado` (con URL y fecha) → `Métricas 24h` → `Métricas 7d` → `Analizado`.

## Campos en desuso
Desde 2026-12-12 Buffer salió del flujo. En Airtable siguen existiendo `Herramienta de publicación`, `Buffer org ID`, `Buffer channel IDs` (en `canales`) y `Buffer post ID`, `Programado para`, `Alcance`, `Impresiones`, `Prompt miniatura` y el estado `Programado` (en `formulas`). No se escriben. Borrarlos de Airtable queda a decisión del usuario.
