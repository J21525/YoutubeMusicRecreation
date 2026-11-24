# Music — interfaz web para Navidrome

Interfaz en React (estilo YouTube Music / Feishin) que consume la API de tu servidor
[Navidrome](https://www.navidrome.org/).

## Cómo ejecutarlo

```bash
npm install
npm run dev        # desarrollo (http://localhost:5173)
npm run build      # compilación de producción
npm run lint       # revisión de código
docker compose up -d --build   # contenedor siempre activo (nginx)
```

Las credenciales van en un archivo `.env` (no se sube a GitHub):

```
VITE_NAVIDROME_USER=tu_usuario
VITE_NAVIDROME_PASSWORD=tu_clave
```

La dirección del servidor se configura en `vite.config.js` (desarrollo) y `nginx.conf` (Docker).

## Qué hay de nuevo en esta versión

### Portada tipo feed infinito
Al bajar en el inicio se van generando secciones nuevas: *Selección rápida*, *Dado que escuchaste X*,
*Recomendados para ti*, *Artistas más escuchados*, *Mixes para ti* (colas automáticas), *Lanzamientos
recientes*, *Redescubre tus favoritas*, *Música de los 2000*, etc. Cada sección **solo pide sus datos
cuando aparece en pantalla**. El catálogo está en `src/config/feedSections.js`: para añadir una sección
nueva basta con agregar un objeto a esa lista.

### Listas dinámicas
Pistas, álbumes, artistas, géneros, listas y favoritos muestran **50 elementos** y cargan más al llegar
al final. Todas se pueden **filtrar** y **ordenar** (en las pistas también haciendo clic en los
encabezados de columna). El filtrado y el orden ocurren en el navegador, sin pedir nada al servidor.

### Datos precargados
Lo ya descargado se reutiliza hasta que pulses **Recargar** (icono ↻ de la barra superior) o refresques
la página. Se puede desactivar en Configuración; entonces cada pantalla vuelve a pedir sus datos y el
botón de recargar desaparece. Se implementa con [TanStack Query](https://tanstack.com/query).

### Configuración (icono ⚙ arriba a la derecha)
Paleta de colores (5 predefinidas), tamaño del texto, tamaño de las listas, tamaño de las tarjetas,
datos precargados y cola automática. Se guarda en el navegador.

### Barra de reproducción y pantalla de reproducción
- La barra es un **pie permanente**: el contenido y la barra lateral terminan encima de ella, nunca debajo.
- Pista y portada a la izquierda; el volumen se despliega hacia arriba con el mouse y un clic lo silencia
  (también responde a la rueda del mouse).
- Botón de **pantalla completa** con portada grande, datos de la pista y letra sincronizada
  (alterna con la cola). `Esc` la cierra.
- Soporta las teclas multimedia del sistema (Media Session API).

## Estructura (Atomic Design)

```
src/
├── Components/
│   ├── Atoms/       botones, iconos, inputs, selects, sliders, toggles
│   ├── Molecules/   combinaciones simples (fila de pista, control de volumen, barra de progreso…)
│   └── Organisms/   bloques completos (PlayerBar, TrackList, SettingsDialog, HomeFeed…)
├── pages/           una por ruta (Home, Albums, Tracks, Artists…)
├── context/         estado global: reproductor, reproducción (audio), ajustes, interfaz
├── hooks/           lógica reutilizable (useRemoteData, useCollectionView, useFullCollection…)
├── services/        llamadas a Navidrome (musicService.js) y caché (queryClient.js)
├── config/          opciones fijas: menú, ajustes, secciones del feed
└── themes.css       paletas de color (variables CSS)
```

Pistas para orientarte:
- **¿Cambiar una paleta?** `src/themes.css` (cada tema es un bloque de variables).
- **¿Cambiar el tamaño de texto/listas disponibles?** `src/config/settingsOptions.js`.
- **¿Cambiar el layout general?** `src/layout.css` (una cuadrícula: lateral | contenido | panel, y la barra abajo).
- **¿Cargar datos en una pantalla?** `useRemoteData(funcion, argumento)`; la función debe estar
  definida fuera del componente.
