---
name: short-youtube
description: Genera el copy completo de un YouTube Short en español LatAm (título 40–70 caracteres con keyword al inicio, descripción con fuente, 3 hashtags, tags, comentario fijado, vídeo relacionado e idioma). Úsala cuando el usuario pida "título para Shorts", "descripción de YouTube", "short de YouTube", o cuando `social-media-agent` escriba los captions. Requiere el guion aprobado.
---

# YouTube Short

Lee `docs/guia-definitiva.md` §0 (forma de pensar), §5 (series) y §7 (**Reglas comunes de copy**, que aquí no se repiten, y **YouTube Shorts**).

## Entrada
La carpeta del trabajo: `guion.md` (gancho recomendado y líneas), `fuentes.md` (cifras verificadas y URL), `frames/` y `miniaturas/`, y la ficha `clientes/<cliente>/canales/<canal>.md`. Si falta alguno, no inventes: dilo y detente.

## Reglas propias de YT
1. **Título: 40–70 caracteres**, keyword en la primera mitad, curiosidad sin mentir. Si el gancho es una pregunta o apuesta (canales con La Prueba / El Contador), la pregunta abre y el término técnico va después ("¿De qué luna escapas en bici? Velocidad de escape", no "Velocidad de escape: …"). Sin MAYÚSCULAS completas salvo siglas.
2. **Descripción de 300–500 caracteres**, agradable:
   - 1ª línea: gancho directo con la keyword y el dato más fuerte. No copia el título.
   - 1–2 frases con una analogía cotidiana.
   - **Fuentes en una línea, sin URL** (`Fuentes: NASA, ESA…`) cuando el video afirma hechos reales, sea del tema que sea. Las URL quedan en `fuentes.md` para responder comentarios. Sin fuente verificable, la cifra no se publica como hecho.
   - CTA de seguimiento con pregunta abierta.
   - Al final, exactamente **3 hashtags**.
3. **Tags**: 5–10, con variantes y errores ortográficos comunes ("agujero negro, hoyo negro, black hole").
4. **Loop**: si el final puede enlazar con el inicio, dilo con la frase de cierre.
5. **Vídeo relacionado**: en una serie, la parte anterior; si no, sugiérelo, y si no conoces el catálogo, "elegir: <tipo de vídeo ideal>".
6. **Comentario fijado**: dato extra o corrección + pregunta abierta. El usuario lo fija a mano.

## Salida (exacta, lista para copiar)

```
▶️ YOUTUBE SHORT — <Canal>

▸ Título:
<40–70 car.>

▸ Descripción:
<1ª línea con keywords>
<contexto>

Fuentes: <instituciones, sin URL>

<CTA>

#hashtag1 #hashtag2 #hashtag3

▸ Tags: <tag1, tag2, ...>
▸ Comentario fijado: <dato extra + pregunta>
▸ Vídeo relacionado: <sugerencia>
▸ Idioma del vídeo: Español (Latinoamérica)
▸ Loop: <sí — frase de cierre: "…" / no>
▸ Texto de portada (miniatura): <2–5 palabras>
▸ Fórmula de título: <plantilla abstracta>
```

Después del bloque, en 1 línea: longitud del título en caracteres.
