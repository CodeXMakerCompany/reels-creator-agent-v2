# Subir a Drive con rclone (obligatorio en cada trabajo)

`social-media-agent` sube el video final y la miniatura de cada trabajo a Drive y guarda sus enlaces en `payload.json`. Remote y carpeta: `clientes/<cliente>/redes.config` → `drive`.

## Por qué rclone

El conector MCP de Drive solo sube archivos de hasta 10 MB; un reel 1080×1920 pesa 40–50 MB.

## Configuración

| Dato | Valor |
|---|---|
| Binario | `~/.local/bin/rclone` |
| Remote | `gdrive:` (`type = drive`, `scope = drive.file`: solo ve lo que él mismo subió) |
| Visibilidad | "Cualquier persona con el enlace" (la activa `rclone link`) |

## Flujo

```bash
# 1. Subir (video y miniatura, a la carpeta del trabajo)
rclone copyto "<trabajo>/video/<slug>.mp4" "gdrive:codexmaker/reels/<trabajo>/<slug>.mp4"

# 2. Compartir por enlace y obtener el ID
rclone link "gdrive:codexmaker/reels/<trabajo>/<slug>.mp4"
#  → https://drive.google.com/open?id=<ID>

# 3. Comprobar la URL directa: debe responder video/mp4 (o image/png) y el tamaño del archivo
curl -sIL "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t" \
  | grep -iE '^(content-type|content-length)'
```

**URL directa** (la que va en `payload.json`): `https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t`. `confirm=t` salta el aviso de antivirus de Drive en archivos de más de 25 MB. Los links `drive.google.com/file/d/<ID>/view` y `open?id=` son páginas, no el archivo.

**Si un paso falla:** se detiene el trabajo y se avisa con el error literal. No se arma el payload sin la subida comprobada.

## Pendiente: client_id propio

rclone usa el client_id compartido, que dejará de funcionar en 2026. Para evitarlo: crea un client_id OAuth propio (https://rclone.org/drive/#making-your-own-client-id) y ejecuta `rclone config` → edita `gdrive` → pega `client_id` y `client_secret` → vuelve a autorizar. Si rclone empieza a fallar al autenticar, la causa es esta.
