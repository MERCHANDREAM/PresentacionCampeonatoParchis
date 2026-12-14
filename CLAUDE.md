# Presentación Campeonato de Parchís (MERCHANDREAM → El Corte Inglés)

Web estática de una sola página, sin build ni dependencias: `index.html` + `styles.css` + `main.js` + `fichas.js`. Se publica en GitHub Pages con `.github/workflows/pages.yml` al hacer push a `main` (solo copia esos ficheros, `favicon.ico` y `assets/`).

- Contenido sacado del PDF de la propuesta (`E:\BLIMENET\05.Proyectos\Merchandream\Clientes\El Corte Inglés\CAMPEONATO DE PARCHÍS INTERCLUBS1.pdf`). Los clubes solo van por nombre (sin logos de terceros). En contacto solo se ponen la web y el email (repo público).
- Estilo: el de Jeton (`C:/Temp/Parchis.txt`), con el azul corporativo `#1C76F8` como único acento. `--blue-ink #0f5fd6` para texto pequeño y botones (contraste AA). Los 4 colores del parchís solo van en el tablero y en las fases.
- Fuente Inter 400/500 en local (`assets/fonts`, licencia OFL). Nada de Google Fonts.
- Diapositivas: cada una es una `section.slide` con scroll-snap (`mandatory` en escritorio, `proximity` en móvil). Los elementos con `.a` y `style="--i:n"` aparecen escalonados al recibir `.is-in`. `.count[data-count]` anima cifras y `.bar span[--v]` las barras. Al añadir una diapositiva, añade también su punto en `nav.dots`.
- Animaciones: solo `transform`/`opacity`, todo con IntersectionObserver y sin listeners de scroll. Se respeta `prefers-reduced-motion`.
- Probar en local: `python -m http.server 5173`.
- Fichas 3D de fondo (`fichas.js`, inspiradas en la portada de jeton.com): 12 fichas con CSS 3D en una capa fija (`.fichas`, z-index 0) que va tras `<main>`; el contenido (`.wrap`) va encima con z-index 1. `forms` define una formación por diapositiva (en orden) y con el scroll se interpola entre una y la siguiente. Si añades una diapositiva, añade también su formación. El bucle rAF solo corre mientras se mueven.
