---
name: post-threads
description: Genera el post de Threads en español LatAm para acompañar el video (texto conversacional ≤500 caracteres, una etiqueta de tema, pregunta para responder y una respuesta propia de seguimiento). Úsala cuando el usuario pida "copy para Threads", "post de Threads", o cuando `social-media-agent` escriba los captions. Requiere el guion aprobado.
---

# Threads

Lee `docs/guia-definitiva.md` §0 (forma de pensar) y §7 (**Reglas comunes de copy**, que aquí no se repiten).

## Entrada
La carpeta del trabajo: `guion.md`, `fuentes.md`, `frames/` y `miniaturas/`, y la ficha `clientes/<cliente>/canales/<canal>.md`. Si falta alguno, no inventes: dilo y detente.

## Reglas propias de Threads
1. **Threads es conversación, no caption.** El texto se lee como algo que una persona le cuenta a sus amigos, en primera persona del canal. El video acompaña al texto.
2. **≤500 caracteres** (límite de la red). Mejor 150–300.
3. **1ª línea**: la afirmación más sorprendente, sin "No lo vas a creer" (eso es de IG). Puede ser una opinión clara sobre el dato.
4. **Cierra con una pregunta fácil de responder**: lo que cuenta en Threads son las respuestas. Usa la pregunta A/B del guion o una variante.
5. **Una sola etiqueta de tema** (Threads solo admite una por post), sin "#" en el texto: se elige en la app. Escríbela en español.
6. **Sin hashtags ni enlaces** en el post.
7. **Respuesta propia**: un segundo post corto (≤300 car.) que el usuario publica como respuesta al suyo, con la fuente (`Fuente: <institución o autor, año>`) o un dato extra de `fuentes.md`.

## Salida (exacta, lista para copiar)

```
🧵 THREADS — <Canal>

▸ Post (con el video):
<texto ≤500 car., cierra con pregunta>

▸ Etiqueta de tema: <una, en español>

▸ Respuesta propia (publicar como respuesta):
<≤300 car., fuente o dato extra>
```

Después del bloque, en 1 línea: caracteres del post y de la respuesta.
