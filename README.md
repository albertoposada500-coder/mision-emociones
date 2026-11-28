# La Misión de las Emociones

Juego didáctico para potenciar la creatividad a partir de la educación emocional
en niños de 5 a 10 años. Se juega en equipos, proyectado en el aula, con el docente como moderador.

## Probar en el computador

```
npm install
```

```
npm run dev
```

Abre http://localhost:5173. Para verlo en el celular usa la dirección "Network" que muestra la consola
(el celular va acostado).

## Publicar en Vercel

Es un proyecto de Vite: Vercel lo detecta solo. Comando de compilación `npm run build`, carpeta de salida `dist`.

## Dónde se cambia cada cosa

- `src/data.ts`: todo el contenido (emociones, situaciones, preguntas, herramientas, rúbrica, tiempos y textos).
- `src/arte.tsx`: las ilustraciones en vector (caras, situaciones y herramientas).
- `src/audio.ts`: efectos de sonido, música y voz.
- `public/voz/`: las grabaciones de la voz.
- `src/pantallas/`: una pantalla por archivo.
- `src/styles.css`: colores, tamaños y animaciones.

## Sonido y voz

- Los efectos y la música se generan en el navegador; no hay archivos para ellos.
- La voz es una voz femenina grabada: un archivo por frase en `public/voz` (la lista está en `src/voces.json`).
- Si cambias una frase hablada en `src/data.ts`, esa frase se queda sin grabación y el juego la lee con la voz
  del navegador hasta que se vuelva a grabar.
- El navegador solo deja sonar después del primer toque: por eso la intro empieza con un botón.
