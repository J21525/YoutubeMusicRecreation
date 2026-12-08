#!/usr/bin/env bash
# Crea la versión LIGERA de cada video de MusicVideos: "Título.mp4" → "Título.lite.mp4" (480p, sin audio, ~1/3 del peso).
# Refurbished la usa en el mini reproductor y en la columna izquierda (Configuración → Video → Calidad del video),
# y deja el original solo para la vista de video grande. Si ya existe la versión ligera, se omite.
#
# Uso:     ./tools/make-lite-videos.sh [carpeta]        (por defecto: ./MusicVideos)
# Requiere ffmpeg. Sin ffmpeg instalado, con Docker:
#   docker run --rm -v "$PWD:/work" -w /work --entrypoint bash jrottenberg/ffmpeg:6-alpine ./tools/make-lite-videos.sh
set -euo pipefail

ROOT="${1:-MusicVideos}"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "No se encontró ffmpeg. Instálalo o usa la variante con Docker (ver el inicio de este archivo)." >&2
  exit 1
fi

created=0
skipped=0

while IFS= read -r -d '' file; do
  lite="${file%.*}.lite.mp4"
  if [[ -f "$lite" ]]; then
    skipped=$((skipped + 1))
    continue
  fi
  echo "→ $file"
  # -an: sin audio (la app usa el de la canción) · 480p máximo · 30 fps máximo · +faststart: empieza a verse sin esperar
  if ffmpeg -nostdin -loglevel error -y -i "$file" -an \
      -vf "scale=-2:'min(480,ih)',fps=fps=30:round=down" \
      -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -g 48 -movflags +faststart "$lite.part.mp4"; then
    mv "$lite.part.mp4" "$lite"
    created=$((created + 1))
  else
    rm -f "$lite.part.mp4"
    echo "  ✗ No se pudo convertir: $file" >&2
  fi
done < <(find "$ROOT" -type f \( -iname '*.mp4' -o -iname '*.m4v' -o -iname '*.mov' -o -iname '*.webm' \) ! -iname '*.lite.*' -print0)

echo "Listo: $created versiones ligeras creadas, $skipped ya existían."
echo "Después, en la app: Estadísticas → Biblioteca → Sincronizar videos."
