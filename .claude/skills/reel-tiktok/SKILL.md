---
name: reel-tiktok
description: Genera el copy completo de un TikTok en español LatAm con enfoque de búsqueda (caption SEO con keyword en los primeros 80 caracteres, texto en pantalla, hashtags, pregunta para comentarios, portada). Úsala cuando el usuario pida "copy para TikTok", "caption de TikTok", o cuando `social-media-agent` escriba los captions. Requiere el guion aprobado.
---

# TikTok

Lee `docs/guia-definitiva.md` §0 (forma de pensar), §5 (series) y §7 (**Reglas comunes de copy**, que aquí no se repiten, y **TikTok**).

## Entrada
La carpeta del trabajo: `guion.md` (gancho recomendado y líneas), `fuentes.md` (cifras verificadas y URL), `frames/` y `miniaturas/`, y la ficha `clientes/<cliente>/canales/<canal>.md`. Si falta alguno, no inventes: dilo y detente.

## Reglas propias de TikTok
1. **TikTok es un buscador.** Escribe el caption como la frase que alguien teclearía. La **keyword principal va en los primeros 80 caracteres**, pero no abre el caption si el gancho es una pregunta o apuesta: primero la pregunta, luego la keyword.
2. Caption: 80–220 caracteres sin hashtags.
3. **Texto en pantalla** obligatorio en 0–2 s, con la keyword (TikTok lo lee por OCR). 3–7 palabras.
4. **Keyword hablada**: comprueba en `guion.md` que se dice en la 1ª frase. Si no, avísalo y sugiere el término que sí se dice o una regrabación.
5. **CTA = pregunta de comentarios**: polémica sana, de respuesta fácil ("¿Tú vivirías en Marte? Sí o no"). Si el video es parte de una serie, el CTA puede ser la siguiente parte ("Parte 2 en mi perfil").
6. **Duración**: si pasa de 90 s, señala dónde se podría recortar.
7. **Comentario fijado**: el usuario lo pega a mano como primer comentario.

## Salida (exacta, lista para copiar)

```
🎵 TIKTOK — <Canal>

▸ Texto en pantalla (0–2 s):
<3–7 palabras>

▸ Caption:
<caption con keyword en los primeros 80 car.> <pregunta CTA>

<#hashtag1 #hashtag2 #hashtag3>

▸ Texto de portada: <3–5 palabras>
▸ Keywords: <principal>, <secundarias>
▸ Keyword hablada en la 1ª frase: <sí / no → sugerencia>
▸ Comentario fijado sugerido: <dato extra o pregunta>
▸ Serie: <"Parte N" y de qué trata la siguiente, o "no es serie"> · Idea a futuro: <tema para otro vídeo, o "no aplica">
▸ Recorte sugerido: <"no hace falta" o "cortar 0:45–1:05 porque…">
▸ Fórmula de título: <plantilla abstracta del caption>
```

Después del bloque, en 1 línea: posición donde termina la keyword y longitud del caption.
