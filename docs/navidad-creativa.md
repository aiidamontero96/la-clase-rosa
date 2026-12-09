# Navidad creativa

Dos tarjetas nuevas en el catálogo de Navidad: **Mi árbol y mi nombre** y **Coloreamos la Navidad**.

- Árbol con catorce adornos, letras españolas en bolas de cuatro colores, arrastre y colocación por toque. El nombre se distribuye en filas sin perder tildes o Ñ. Permite ajustar tamaño, quitar, deshacer, rehacer y exportar PNG.
- Seis láminas ilustradas: Papá Noel, nieve, reno, duende, regalo y árbol. El cubo rellena una región conectada; el pincel rellena las regiones que recorre y la goma las devuelve a blanco. Las regiones exteriores no se colorean. Las líneas se componen sobre el color para conservar los contornos.
- Todo funciona con recursos locales. Se reutiliza Nunito desde `public/fonts/local/nunito.woff`, con su licencia ya incluida. Los borradores se conservan solo en el almacenamiento del navegador. Las acciones de limpiar también se pueden deshacer.

## Ilustraciones nuevas

Generadas con la herramienta integrada de imágenes, conservando el alfa de los adornos y convirtiendo a WebP para su uso en la web. El archivo de láminas usa compresión sin pérdida.

- `public/assets/christmas-games/adornos-nuevos.webp`: lámina de seis adornos pintados (lazo, luna, corazón, manopla, pájaro, casita).
- `public/assets/christmas-games/laminas-colorear.webp`: seis dibujos en una cuadrícula de 3 × 2, recortados y encuadrados por la aplicación con margen de seguridad.

Prompts de generación:

> Use case: illustration-story. Asset: six new cutout Christmas ornaments for a preschool tree decorating game. Style reference is the existing hand-painted classic storybook shiny gold bell, traditional delicate brush texture, warm red / gold / berry pink / ivory / soft turquoise. Create ONE sprite sheet, exactly 3 columns by 2 rows, equal-sized cells, on a genuinely transparent background. Each subject centered in its cell with generous 18% safety margin, NO overlap, no shadows beyond its cell. Row 1: rich burgundy velvet bow with tiny gold hanging loop; golden crescent moon ornament with small rosy cheek; pink and gold heart-shaped glass bauble. Row 2: ivory knitted mitten ornament with red cuff and gold loop; small blue songbird ornament with gold loop; detailed miniature red-and-cream gingerbread house ornament with gold loop. All six full isolated objects, cohesive hand-painted vintage Christmas illustration, elegant and clearly recognizable to a four-year-old. Colorful and bright, no gray muted filters. No text, no letters, no watermark, no frame. This is supplementary art, not a UI screenshot.

> Use case: scientific-educational. Asset: Christmas coloring-book sprite sheet for a digital fill-bucket painting activity for children aged 3-4. Create ONE image in a precisely regular 3-column 2-row grid, each cell square, white background, no visible grid lines, no captions. Six different adorable drawings, full subject completely inside own cell with 14% white safety margin and no overlapping subjects. Top row: friendly Santa Claus face with fluffy beard and floppy Christmas hat; smiling full-body snowman in a scarf and hat; adorable full-body reindeer with large antlers and scarf. Bottom row: friendly full-body Christmas elf wearing a bell hat and tunic; a big wrapped Christmas present with a beautiful bow; a Christmas fir tree with big round baubles, star and garlands. Style: professional charming preschool coloring book, cute balanced faces, thick smooth uniform black vector-style contour line, clean pure WHITE interiors, absolutely NO grayscale shading, hatching, textures, color or solid-black areas except tiny pupils. EVERY contour must be CLOSED, all sections fully enclosed and separated by continuous thick black lines so a paint-bucket fill cannot leak. Large simple colorable zones: hat / trim / face / beard; snowballs / scarf sections; antlers / ears / face / body / hoof sections. Avoid tiny details, use round flowing lines. Drawings should have the same confident consistent line weight and high-quality storybook character design throughout. Black on white, crisp contours. No border boxes, text, letters or watermarks.

## Validación

`node scripts/check-christmas-art.cjs` prueba regiones aisladas, protección exterior, sellado de pequeñas discontinuidades, historial, nombres y escalado. `check-christmas.cjs` verifica las nueve tarjetas y sus rutas; `check-christmas-games.cjs` comprueba los seis juegos previos.

Comprobación real en navegador: arrastre de un corazón desde la paleta, movimiento de una letra, colocación automática de ÁLVARO, cubo y pincel sobre zonas separadas, deshacer/rehacer y descarga de ambos tipos de dibujo. Revisión de encuadres del reno y botones inferiores. El tacto físico de la PDI debe verificarse en el dispositivo del aula.
