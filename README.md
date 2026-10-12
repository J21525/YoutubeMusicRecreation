# Navidrome Refurbished

Una interfaz web moderna para tu servidor [Navidrome](https://www.navidrome.org/): home con secciones que se generan solas, estadísticas y *Wrapped*, videos musicales sincronizados con tu audio, perfiles estilo Netflix y personalización total. Está pensada para funcionar como una aplicación (al estilo de Feishin o YouTube Music) sin tocar tu servidor de música.

> Proyecto independiente y de código abierto. No está afiliado a Navidrome. Tu música y tus videos siguen siendo tuyos: la aplicación solo los muestra.

## Contenido

- [Características](#características)
- [Instalación con Docker](#instalación-con-docker)
- [Desarrollo local](#desarrollo-local)
- [Modo de uso](#modo-de-uso)
- [Videos musicales](#videos-musicales)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Cómo está planteado](#cómo-está-planteado)
- [Seguridad y privacidad](#seguridad-y-privacidad)
- [Licencia](#licencia)

## Características

**Inicio (feed infinito, como YouTube Music)**
- Selección rápida, recaps de la semana, canciones del momento, "para esta hora del día", mixes por año, década, estado de ánimo y región, "Similares a…", covers y remixes, presentaciones en vivo, redescubre y más. Al bajar se generan nuevas secciones.
- Secciones de **videos**: nuevos videos, videos populares, tus favoritas con video, videos al azar y videos por artista, con un fotograma del video en cada tarjeta.

**Reproducción**
- Barra de reproducción con cola, letras sincronizadas, cola sugerida, visualizador de audio, ecualizador y velocidad.
- Carga por partes (el audio empieza sin descargar el archivo completo) con la parte ya cargada resaltada en la barra de progreso, como YouTube.
- **Transcodificación configurable**: activarla o no por tipo de archivo (FLAC, WAV, ALAC, OGG/Opus, MP3, AAC…), con formato y calidad a elección y respeto del modo de ahorro de datos.
- Imágenes de listas y tarjetas con carga diferida y **caché local de portadas**: cada portada se descarga de Navidrome una sola vez, aunque cierres sesión o recargues.
- Pantallas pesadas con carga diferida (arranque más rápido) y compresión/caché de archivos en nginx.

**Pantalla de reproducción grande**
- Adaptable a escritorio, tablet, móvil vertical y horizontal. Columna izquierda (carátula o video, datos) y derecha (cola, cola sugerida, letra, controles, datos de la pista, visualizador y **video**).
- Mini video flotante abajo a la derecha al minimizar, como YouTube.

**Videos musicales**
- Video sin audio, sincronizado con la canción de Navidrome. Soporta desfases, velocidades y bucles, y un ajuste manual de sincronía que se recuerda por archivo.
- **Sincronización automática de audio** (plugin en `src/plugins/videoSync`): compara el audio de cada video con el de su canción y calcula el desfase y la velocidad. Se ejecuta a mano desde *Estadísticas → Biblioteca*, que además muestra cuántos videos hay y cuánto duran.
- **Un solo reproductor de video** para la pantalla grande, la vista de video y el mini reproductor flotante (que se puede arrastrar): el video no se vuelve a cargar al cambiar de vista.
- Optimizado para conexiones lentas: carga bajo demanda, pausa automática si se traba, versiones ligeras (`.lite.mp4`) para las vistas pequeñas y opciones para que el audio espere al video (y viceversa).
- Miniaturas de los videos guardadas localmente: las tarjetas muestran un fotograma sin descargar nada.

**Atajos de teclado**
- Reproducir/pausar, detener, anterior/siguiente, aleatorio, repetir, ±10 s, volumen, silenciar, favorita, pantalla de reproducción, letra, cola y video. Al pasar el mouse por un botón se muestra su nombre y su atajo.

**Estadísticas**
- *Mis estadísticas*: reproducciones, tiempo escuchado, canciones y artistas distintos, rankings, géneros y épocas.
- *Biblioteca*: totales de toda la biblioteca de Navidrome.
- **Wrapped** estilo Spotify/YouTube (historias con barras de progreso, conteos animados, personalidad de oyente, resumen descargable como imagen), para cualquier lapso y con dos fuentes de datos: el historial de esta página (fechas exactas) o los contadores de tu usuario de Navidrome.

**Biblioteca (actividad reciente)**
- Tu actividad por canciones, artistas y listas de reproducción, agrupada por día.

**Cuentas y perfiles**
- Inicio de sesión con tu usuario de Navidrome y perfiles estilo Netflix (imagen, nombre, banner, color), modo invitado y configuración independiente **por cuenta**.
- Base de datos interna en el navegador (IndexedDB) para perfiles, ajustes, historial e imágenes propias.

**Personalización**
- Paletas, color de acento y de fondo, fondos de pantalla (SVG incluidos o tu foto), tipografías por zona (general, títulos, barra, letras), estilo de la barra de reproducción, estilo de las listas, forma de las portadas, esquinas, tamaños de texto/listas/tarjetas, animaciones y más.

## Instalación con Docker

Requisitos: Docker con Compose y un servidor Navidrome accesible desde el contenedor.

```bash
# 1. Clona el repositorio
git clone https://github.com/<tu-usuario>/navidrome-refurbished.git
cd navidrome-refurbished

# 2. (Opcional) crea la carpeta de videos musicales
mkdir -p MusicVideos

# 3. Indica la dirección de tu Navidrome en docker-compose.yml
#    environment:
#      NAVIDROME_URL: http://192.168.1.215:4533

# 4. Construye y levanta
docker compose up -d --build
```

Abre `http://localhost:8080` e inicia sesión con tu usuario de Navidrome.

| Elemento | Para qué sirve |
|---|---|
| `NAVIDROME_URL` | Dirección de Navidrome. nginx hace de proxy en `/navidrome/`, así el navegador no tiene problemas de CORS. |
| Volumen `./MusicVideos` | Carpeta de videos musicales, en solo lectura. Es opcional: sin ella todo funciona con carátulas. |
| Puerto `8080:80` | Cambia el primer número si 8080 está ocupado. |

Para actualizar: `git pull && docker compose up -d --build`.

> **Producción:** usa HTTPS (por ejemplo con un proxy inverso como Caddy, Traefik o nginx Proxy Manager). Con HTTP la contraseña viaja sin cifrar y la clave de acceso rápido no está disponible.

## Desarrollo local

```bash
npm install
npm run dev
```

El proxy de Navidrome y la publicación de `MusicVideos` están en `vite.config.js` (cambia la dirección `target` por la de tu servidor).

## Modo de uso

1. **Inicia sesión** con tu usuario de Navidrome (o entra como invitado). Puedes guardar varios perfiles en el mismo dispositivo y, opcionalmente, una *clave de acceso rápido* para no escribir la contraseña completa.
2. **Explora el inicio**: toca una tarjeta para reproducir, el título para ir al álbum y el artista para ir a su página.
3. **Abre la pantalla de reproducción** tocando la carátula de la barra inferior. Abajo a la derecha eliges la vista del lado derecho (cola, letra, video…).
4. **Personaliza** desde el icono de engranaje: cuenta y perfil, apariencia, textos, estilos, reproducción, video y datos.
5. **Mira tus estadísticas** y crea tu **Wrapped** desde *Estadísticas → Wrapped*.
6. **Recarga datos** con el botón *Recargar*.
7. **Atajos de teclado**: `Espacio` reproducir/pausar · `N`/`P` siguiente/anterior · `S` aleatorio · `R` repetir · `X` detener · `←`/`→` ±10 s · `↑`/`↓` volumen · `M` silenciar · `F` favorita · `E` pantalla de reproducción · `L` letra · `Q` cola · `V` video/solo audio · `Esc` cerrar. La lista completa está en *Configuración → Reproducción*.

## Videos musicales

Los videos van **sin audio importante**: la aplicación los reproduce en silencio y usa siempre el audio de Navidrome.

### Organización de la carpeta

```
MusicVideos/
└── Artista/
    ├── Álbum/
    │   └── Título de la canción.mp4
    └── Sencillos/                 ← sin álbum ("Sencillo" o "Singles" también valen)
        └── Título de la canción.mp4
```

Ejemplo:

```
MusicVideos/
└── George Harrison/
    ├── Living in the Material World/
    │   └── Give Me Love (Give Me Peace on Earth).mp4
    └── Sencillos/
        └── My Sweet Lord.mp4
```

- La app recorre solo las **carpetas** (nunca descarga los videos para buscarlos) y guarda el resultado, así que la búsqueda es instantánea.
- Formatos: `.mp4`, `.m4v`, `.webm`, `.mov`. Los `.mkv` y `.avi` no se reproducen en navegadores: conviértelos a `.mp4`.
- También se acepta el estilo plano `Artista - Título.mp4` (en cualquier carpeta).

### Cómo se emparejan con las canciones

- **Modo exacto (predeterminado):** el artista y el título deben ser iguales a los de Navidrome, incluyendo paréntesis y textos como `Remastered 2014`, `Take 18` o `2024 Mix`. Si el video está en una carpeta de álbum, la canción debe ser de ese álbum; en `Sencillos` sirve para cualquier álbum. Se ignoran mayúsculas, tildes y signos de puntuación.
- **Modo flexible:** ignora `remaster`, prueba el título sin paréntesis y acepta otros álbumes.

Cambia el modo en *Configuración → Video*.

### Etiquetas opcionales en el nombre del archivo

Van entre corchetes (una por corchete, o varias separadas por `;`):

| Etiqueta | Efecto |
|---|---|
| `[year=1973]` | Solo se usa si la canción tiene ese año. Sirve para versiones con el mismo título. |
| `[album=Nombre]` | Solo se usa si la canción es de ese álbum. |
| `[offset=9]` | Segundo del video que corresponde al instante 0 del audio (puede ser negativo). |
| `[rate=1.05]` | Velocidad del video respecto al audio. |
| `[loop]` | Repite el video en bucle (ideal para clips cortos). |

Ejemplo: `Something [year=2019][offset=9][loop].mp4`. Un corchete desconocido, como `[Take 18]`, se toma como parte del título.

### Duración y sincronía

- **No hace falta** que el video y la canción duren lo mismo. El audio manda: el video se coloca en `offset + segundo del audio × rate`.
- Si el video dura menos que la canción, se queda en el último fotograma o se repite con `[loop]`. Si dura más, se corta al terminar el audio.
- Si el video tiene una introducción que la canción no tiene, calcula el `offset`: *segundo del video − segundo del audio* en un momento reconocible (la primera frase cantada, por ejemplo).
- En la pantalla de reproducción puedes afinar con el botón **Sincronía** (±0,1 s y ±1 s); se recuerda por archivo.

### Recomendaciones de codificación

Sin audio, 720p y listo para empezar a verse enseguida:

```bash
ffmpeg -i original.mp4 -an -c:v libx264 -crf 23 -vf scale=-2:720 -movflags +faststart -g 48 "Título.mp4"
```

Para recortar una introducción de 9 s y limitar a 3:35: añade `-ss 9 -t 215` **después** de `-i`.

### Sincronizar videos (manual)

La app **no busca videos por su cuenta**: ni al abrirla ni al agregar archivos. Cuando agregues, cambies o borres videos:

1. Ve a **Estadísticas → Biblioteca → Videos musicales** y pulsa **Sincronizar videos**.
2. El plugin hace tres cosas, en este orden:
   - recorre `MusicVideos` y actualiza el catálogo (videos nuevos, cambiados y borrados);
   - lee la duración de cada video nuevo y guarda su miniatura;
   - para cada video busca su canción en Navidrome, compara el audio de ambos (en tu navegador, en segundo plano) y guarda el desfase y la velocidad.
3. El reproductor aplica esos valores solos. Si un video queda como *Poco seguro* o *Con error*, aparece en la lista de atención: ajústalo con el botón **Sincronía** o con etiquetas en el nombre del archivo (que siempre mandan sobre el cálculo automático).

Notas: el análisis descarga el video completo una vez (los archivos de más de 400 MB se omiten), el navegador debe poder decodificar su audio (AAC en MP4) y la canción debe existir en Navidrome. *Volver a analizar todos* repite el proceso con todo.

### Versiones ligeras y ahorro de datos

Con un solo reproductor de video para todas las vistas, el ahorro viene de **no descargar el video más de una vez** y de poder usar una versión pequeña donde no hace falta la calidad completa:

```bash
./tools/make-lite-videos.sh          # crea "Título.lite.mp4" (480p, sin audio) junto a cada video
```

Con *Configuración → Video → Calidad del video* en **Automática**, el mini reproductor y la columna izquierda usan la versión ligera y la vista de video grande, el original. **Ahorro** usa siempre la ligera; **Original**, nunca. Los archivos `.lite` no cuentan como videos aparte.

### Conexiones lentas

- *Configuración → Video → Carga del video*: **Automática** (con conexión lenta o ahorro de datos, el video espera a que pulses "Cargar video"), **Siempre** o **Manual**.
- *El audio espera al video* y *El video espera al audio* evitan desfases cuando algo está cargando.
- Si el video se traba 3 veces en 30 s, se pausa solo para no afectar la música y puedes reintentarlo.
- nginx guarda los videos en caché 7 días en el navegador, y las miniaturas se guardan en la base de datos interna.

## Estructura del proyecto

```
navidrome-refurbished/
├── MusicVideos/            Videos musicales (Artista/Álbum/Video.mp4, y opcional Video.lite.mp4)
├── tools/
│   └── make-lite-videos.sh Crea las versiones ligeras de los videos (ffmpeg)
├── src/
│   ├── Components/         Atomic Design
│   │   ├── Atoms/          Botones, iconos, imágenes, campos, esqueletos…
│   │   ├── Molecules/      Tarjetas, filas de canción, barras, selectores…
│   │   └── Organisms/      Barra lateral, reproductor, pantalla de reproducción, ajustes, Wrapped…
│   ├── pages/              Inicio, búsqueda, álbum, artista, lista, estadísticas, biblioteca, login
│   ├── context/            Estado compartido (cuenta, ajustes, reproductor, datos, interfaz, videos)
│   ├── hooks/              Hooks reutilizables (datos remotos, sincronía de video, visibilidad…)
│   ├── plugins/videoSync/  Plugin que alinea el audio de cada video con el de su canción (Web Worker)
│   ├── services/           Comunicación con Navidrome, base de datos interna (appDb) y cachés
│   ├── utils/              Lógica pura (emparejado de videos, estadísticas, historial, seguridad)
│   ├── config/             Catálogos y opciones (secciones del inicio, ajustes, avatares, fondos…)
│   └── assets/avatars/     Tus propias fotos de perfil (aparecen solas en el selector)
├── nginx.conf              Proxy a Navidrome + publicación de MusicVideos
├── Dockerfile              Compilación y servidor
├── docker-compose.yml
├── vite.config.js          Desarrollo: proxy y publicación de MusicVideos
└── LICENSE
```

Convenciones: React, componentes por niveles (átomos → moléculas → organismos → páginas), variables y funciones en inglés, un archivo CSS por componente y variables CSS para todo lo personalizable.

## Cómo está planteado

```
Navegador ──► nginx ──► /navidrome/*      → tu servidor Navidrome (Subsonic API + API nativa)
                   └──► /music-videos/*   → carpeta MusicVideos (listados JSON + videos con Range)
```

- **Sin backend propio**: la interfaz habla directamente con la API de Navidrome a través de nginx.
- **Datos remotos** con TanStack Query (caché, recarga). Las secciones del inicio se definen en `src/config/feedSections.js`.
- **Base de datos interna** (`src/services/appDb.js`, IndexedDB): se carga en memoria al arrancar y se escribe en segundo plano; guarda perfiles, ajustes por cuenta, historial de escucha, clave cifrada, imágenes propias y el catálogo de videos.
- **Historial de escucha**: Navidrome solo guarda el número de reproducciones y la última fecha de cada canción; por eso la aplicación anota cada reproducción (con fecha) en este dispositivo para el Wrapped por fechas, "Para esta hora del día" y la actividad reciente.
- **Videos**: hay un único elemento `<video>` (`SharedVideoProvider`) que se mueve entre la pantalla grande, la vista de video y el mini reproductor. El audio manda; un bucle ligero corrige la diferencia ocho veces por segundo.
- **Sincronización de audio** (`src/plugins/videoSync`): decodifica ambos audios con Web Audio, extrae huellas de energía (graves/agudos), busca ocho ventanas de la canción en el video con correlación cruzada (FFT), ajusta una recta robusta (RANSAC) para obtener desfase y velocidad y afina con la forma de onda. El cálculo corre en un Web Worker.
- **Cachés locales**: portadas (por id y tamaño, no por URL con token), miniaturas de videos y catálogo de videos, todo en la base de datos interna.

## Seguridad y privacidad

- La contraseña **nunca** se guarda en claro. Al iniciar sesión se envía una sola vez; después solo se conservan los tokens de Navidrome (en `sessionStorage`, o en `localStorage` si marcas "Mantener la sesión").
- La *clave de acceso rápido* es opcional: guarda la contraseña cifrada con AES-256-GCM (clave derivada con PBKDF2) y requiere HTTPS o localhost.
- Freno de intentos fallidos, mensajes de error que no revelan si el usuario existe y cierre de sesión automático si el servidor rechaza el token.
- Los videos de `MusicVideos` (y sus listados) se publican sin autenticación: cualquiera con la dirección de tu servidor puede pedirlos. Si tu instancia es pública, protégela (autenticación en el proxy, red privada o VPN).
- Respeta los derechos de autor de tus videos y tu música.

## Licencia

Distribuido bajo la licencia [MIT](LICENSE): uso libre, incluso comercial, con la única condición de conservar el aviso de copyright. Cambia el nombre del titular en `LICENSE` por el tuyo.
