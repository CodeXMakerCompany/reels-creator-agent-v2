---
name: pulir-copy
description: Pasada final sobre los copys escritos (título, texto en pantalla, caption, descripción, comentario fijado) de IG, TikTok y YT Shorts. Quita lo que suena a IA y sube viralidad, diversión e interactividad sin tocar el rigor. Úsala cuando el usuario diga "pule el copy", "humaniza", "suena a IA", "hazlo más viral / divertido / interactivo", "refina títulos", o dentro de `social-media-agent` antes de entregar los captions. No sirve para guiones hablados: esos los escribe `lore-script-master` y pasan por `/anti-slop`.
---

# Pulir copy

Lee `docs/guia-definitiva.md` §0 (forma de pensar), §5 (series) y §7 (**Reglas comunes de copy**: hechos verdaderos, promesa, idioma, hashtags, referencias pop), que aquí no se repiten y nunca se rompen. Los límites de longitud de la skill de plataforma mandan sobre esta skill.

## Alcance
Solo texto escrito. El vídeo ya está grabado, así que **no cambies nada que dependa del audio** (frase hablada, loop): si hace falta, anótalo en "Pendiente fuera del texto".
- **copy** (por defecto): pule y reescribe.
- **revisar**: solo marca problemas, no reescribe.

El tamaño del cambio va según el problema. Una línea que funciona se queda igual. Una coincidencia en las tablas es **un motivo para mirar, no una licencia para editar**.

## Capa 1 — Anti-slop (que suene a persona)
Pregunta para cada línea: **¿se podría haber escrito sobre cualquier otro tema?** Si sí, no aporta.

| Patrón | Cómo se ve | Arreglo |
|---|---|---|
| "No es X, es Y" / "no solo… sino" | contraste de adorno | la afirmación positiva |
| Remate dramático | "Piénsalo.", "Así de simple." | córtalo o únelo a la idea |
| Frase de póster | "la verdadera pregunta es", "el universo nos enseña" | el dato concreto |
| Arranque escenificado | "Vamos a sumergirnos", "¿Y lo mejor?" | empieza por el dato |
| Discutir con nadie | "y no, no es magia" | quítalo |
| Tríada por reflejo | "fascinante, misterioso e increíble" | la que puedas probar |
| Rayas | más de un "—" por bloque | coma, punto o dos puntos |
| **Paréntesis** | "el Mundo Anillo (Ringworld)", "(unos 10.000 km)", "(Ficción.)" | **cero** en texto publicable. El nombre alterno va en tags o keywords; el autor o la cifra entran en la frase ("los Orbitales de Iain M. Banks"); la aclaración se vuelve su propia frase o se corta. Las notas `▸` sí pueden llevarlos |
| Gerundios en cadena | "permitiendo…, logrando…" | verbos conjugados |
| Relleno de importancia | "fundamental", "increíble", "impresionante" | el número o el hecho |
| Autoridad vaga | "los científicos dicen" | nombra NASA, ESA, el paper, o corta |
| Verbos de folleto | "se erige como", "alberga", "cuenta con" | es, tiene, está |
| Conectores en cadena / resumen | "Además… Asimismo…", "En resumen" | bórralos |
| Pregunta gastada | "¿Alguna vez te has preguntado…?" sin dato detrás | abre con el dato |
| Residuo de chat | "¡Espero que te sirva!" | fuera (bloquea la publicación) |
| Decoración | emojis en cada línea, Mayúscula En Cada Palabra | quita lo que no ayuda |

Las señales débiles (un "además", una raya) solo cuentan si se juntan varias. **Excepción: un solo paréntesis ya cuenta.**

## Capa 2 — Viralidad (que paren y lo manden)
Título, texto en pantalla y 1ª línea del caption:
- Sustantivo concreto o número ("1,5 millones de km" mejor que "muy lejos").
- La recompensa se ve o se insinúa y funciona **sin sonido**.
- Nada de saludo, "en este vídeo" ni "Mira esto".
- Personalidad: una postura clara, una sorpresa genuina o un guiño valen más que una frase neutra y correcta.

**Gancho directo (preferencia del canal):** la 1ª línea de IG, y el caption de TikTok cuando encaje, abren con "No lo vas a creer:", "Te explico…" o "Te voy a mostrar…", seguido de un dato verdadero que el vídeo entrega y la keyword. No cuenta como arranque escenificado. Ejemplo aprobado: "No lo vas a creer: en el espacio sí hay estacionamientos. Se llaman puntos de Lagrange y el James Webb ya apartó lugar." Rota la fórmula: no abras con la misma muletilla dos reels seguidos (Dune y Deimos abrieron igual en IG); en La Prueba la pregunta del gancho ya es la 1ª línea.

La **1ª línea visible** es el titular: se corta en ~125 car. en IG, ~80–100 en TikTok y ~100–125 en la descripción de YT.

## Capa 3 — Diversión (que se sienta el canal)
- Una analogía cotidiana LatAm vale más que el término técnico solo ("estacionarse", "la punta de un cerro").
- Máximo un guiño de humor por bloque, nunca a costa del dato.
- La mascota del canal (ver la ficha del canal) puede aparecer sin que suene infantil.
- Ritmo variado: frase corta, frase normal. Sin "jajaja" en el caption.

## Capa 4 — Interactividad (que comenten, manden y guarden)
**Una sola petición**, de más a menos valiosa:
1. Mandar a alguien concreto: "Mándaselo a quien todavía cree que…".
2. Guardar para un momento concreto.
3. Comentar una elección u opinión: "¿L2 o L4: dónde estacionarías tu nave?".
4. En una serie: seguir para la siguiente parte ("Sígueme para la parte 2"). Fuera de una serie, no.
5. Evitar: "dale like", "comenta SÍ", "etiqueta a un amigo".

Test final: **¿un amigo mandaría esa línea tal cual por DM?**

**Comentario fijado:** dato extra verificado o respuesta a la objeción más probable + pregunta abierta. No repite el caption.

## Salida
Sobrescribe la sección de esa red en `<trabajo>/captions.md` con el bloque pulido (y su bloque json), mismo formato. La tabla de cambios guarda el "antes". Después de los bloques:

```
▸ Cambios
| Plataforma | Antes | Después | Por qué (capa) |

▸ Notas (1–5)
| Plataforma | Humano | Viralidad | Diversión | Interactividad |
| … | antes → después | … | … | … |

▸ Pendiente fuera del texto: lo que solo se arregla en el vídeo (audio, loop, keyword hablada).
```

Un residuo de chat, un dato inventado o una cifra cambiada = **no se publica** hasta arreglarlo; dilo en una línea.

Adaptado de [blader/humanizer](https://github.com/blader/humanizer), [vyralcontent/content-skills](https://github.com/vyralcontent/content-skills) y [CreatorSkills](https://github.com/calebvbi/creator-skills-samples).
