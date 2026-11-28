// ─────────────────────────────────────────────────────────────
//  TODO EL CONTENIDO DEL JUEGO ESTÁ AQUÍ.
//  Para cambiar textos, preguntas, tiempos o equipos, edita solo este archivo.
//  Fuente: documento "La Misión de las Emociones" y su presentación en Canva.
//
//  OJO CON LA VOZ: las frases que se escuchan están grabadas en public/voz.
//  Si cambias una frase hablada, hay que volver a grabarla; mientras tanto
//  el juego la lee con la voz del navegador.
// ─────────────────────────────────────────────────────────────

export type Emo = 'alegria' | 'tristeza' | 'ira' | 'miedo' | 'sorpresa' | 'asco' | 'calma';

export const EMOCIONES: Record<Emo, { nombre: string; dicho: string; color: string; fondo: string }> = {
  alegria: { nombre: 'Alegría', dicho: 'La alegría.', color: '#FFC93C', fondo: '#FFEFB8' },
  tristeza: { nombre: 'Tristeza', dicho: 'La tristeza.', color: '#4D7CFE', fondo: '#D6E2FF' },
  ira: { nombre: 'Ira', dicho: 'La ira.', color: '#FF6B6B', fondo: '#FFD6D0' },
  miedo: { nombre: 'Miedo', dicho: 'El miedo.', color: '#7A8BA8', fondo: '#DDE3EE' },
  sorpresa: { nombre: 'Sorpresa', dicho: 'La sorpresa.', color: '#FF8FB1', fondo: '#FFDCE8' },
  asco: { nombre: 'Asco', dicho: 'El asco.', color: '#5CC86A', fondo: '#DBF3DD' },
  calma: { nombre: 'Calma', dicho: 'La calma.', color: '#1FC8B0', fondo: '#CFF3E8' },
};

export const ORDEN_EMOS: Emo[] = ['alegria', 'tristeza', 'ira', 'miedo', 'sorpresa', 'asco', 'calma'];

// Tiempos en segundos
export const TIEMPOS = {
  nivel1: 180, // 3 minutos
  reto1: 300, // 5 minutos
  presentarHabitante: 60, // 1 minuto por equipo
  prepararTeatro: 300, // 5 minutos
  actuarTeatro: 120, // 2 minutos por equipo
};

// Equipos (de 2 a 4). El docente puede cambiar el nombre en el juego.
export const EQUIPOS_BASE = [
  { nombre: 'Equipo 1', color: '#FF9F1C', icono: 'estrella' },
  { nombre: 'Equipo 2', color: '#C4A5FF', icono: 'luna' },
  { nombre: 'Equipo 3', color: '#5CCBFF', icono: 'nube' },
  { nombre: 'Equipo 4', color: '#7ADB6B', icono: 'hoja' },
] as const;

export const TEXTOS = {
  titulo1: 'La Misión de las',
  titulo2: 'EMOCIONES',
  lema: 'Un juego para imaginar, crear y entender lo que sentimos',
};

// Un paso del "cómo se juega": un dibujo y una frase corta.
// arte: 'cara:<emoción>', 'ilus:<dibujo>', 'icono:<nombre>' o 'abc'
export interface Paso {
  arte: string;
  texto: string;
}

// Paradas del mapa (en orden fijo)
export const PARADAS: { id: string; titulo: string; sub: string; dicho: string; guia: string; pasos: Paso[] }[] = [
  {
    id: 'nivel1',
    titulo: 'Nivel 1',
    sub: 'Conoce a los habitantes',
    dicho: '¡Nivel uno! Conoce a los habitantes.',
    guia: '¡Bienvenidos, exploradores! Primera parada: conozcan a los habitantes.',
    pasos: [
      { arte: 'ilus:sC', texto: 'Miren cada dibujo.' },
      { arte: 'cara:alegria', texto: 'Arrastren la carita que va con él.' },
      { arte: 'icono:estrella', texto: '¡Cada acierto gana un punto!' },
    ],
  },
  {
    id: 'reto1',
    titulo: 'Reto creativo 1',
    sub: 'Inventa un habitante',
    dicho: '¡Reto creativo! Inventa un habitante.',
    guia: '¡Muy bien! Ahora inventen un nuevo habitante de Emocionlandia.',
    pasos: [
      { arte: 'cara:sorpresa', texto: 'Inventen un habitante nuevo.' },
      { arte: 'ilus:h3', texto: 'Dibújenlo en su hoja.' },
      { arte: 'icono:estrella', texto: '¡Muéstrenlo y ganen estrellas!' },
    ],
  },
  {
    id: 'nivel2',
    titulo: 'Nivel 2',
    sub: '¿Qué harías tú?',
    dicho: '¡Nivel dos! ¿Qué harías tú?',
    guia: '¡Qué creativos! La próxima parada es el nivel dos.',
    pasos: [
      { arte: 'icono:voz', texto: 'Escuchen la historia.' },
      { arte: 'abc', texto: 'Toquen la mejor idea.' },
      { arte: 'icono:estrella', texto: '¡Cada acierto gana un punto!' },
    ],
  },
  {
    id: 'nivel3',
    titulo: 'Nivel 3',
    sub: 'Herramientas mágicas',
    dicho: '¡Nivel tres! Herramientas mágicas.',
    guia: '¡Van muy bien! Ahora descubran las herramientas mágicas.',
    pasos: [
      { arte: 'cara:ira', texto: 'Elijan una carita.' },
      { arte: 'ilus:h5', texto: 'Llévenla a la herramienta que le ayuda.' },
      { arte: 'icono:voz', texto: 'Cuenten por qué la eligieron.' },
    ],
  },
  {
    id: 'retoFinal',
    titulo: 'Reto final',
    sub: 'Teatro de las emociones',
    dicho: '¡Reto final! El teatro de las emociones.',
    guia: '¡Última parada! El teatro de las emociones los espera.',
    pasos: [
      { arte: 'ilus:h3', texto: 'Preparen una historia con su habitante.' },
      { arte: 'ilus:h4', texto: 'Actúenla para todos.' },
      { arte: 'icono:estrella', texto: '¡Ganen estrellas y aplausos!' },
    ],
  },
];

// Nivel 1 · Tabla 3 del documento
export const SITUACIONES: { letra: string; texto: string; emo: Emo }[] = [
  { letra: 'A', texto: 'Te organizan una fiesta que no esperabas', emo: 'sorpresa' },
  { letra: 'B', texto: 'Alguien rompe tu trabajo', emo: 'ira' },
  { letra: 'C', texto: 'Ganas el concurso de dibujo', emo: 'alegria' },
  { letra: 'D', texto: 'Abres la lonchera y la comida está dañada', emo: 'asco' },
  { letra: 'E', texto: 'Tu mejor amigo se muda de ciudad', emo: 'tristeza' },
  { letra: 'F', texto: 'Respiras profundo bajo un árbol', emo: 'calma' },
  { letra: 'G', texto: 'Oyes un ruido extraño en la noche', emo: 'miedo' },
];

// Reto creativo 1: una pregunta a la vez
export const RETO1_PASOS: { titulo: string; voz: string; arte: 'nombre' | 'caras' | 'formas' | 'poder' | 'dibujo' }[] = [
  { titulo: '¿Cómo se llama?', voz: 'Primero, pónganle un nombre a su habitante.', arte: 'nombre' },
  { titulo: '¿Qué emoción siente?', voz: '¿Qué emoción siente su habitante?', arte: 'caras' },
  { titulo: '¿Cómo se ve?', voz: '¿Qué forma tiene? ¿De qué color es? ¿Qué gesto hace?', arte: 'formas' },
  { titulo: '¿Cuál es su poder?', voz: '¿Cuál es su poder creativo? ¿Qué sabe hacer?', arte: 'poder' },
  { titulo: '¡A dibujar!', voz: '¡Ahora dibújenlo en su hoja!', arte: 'dibujo' },
];

// Nivel 2 · Tabla 4 del documento (opciones tomadas de la presentación de Canva)
export const LETRAS = ['A', 'B', 'C'];
export const leerOpcion = (i: number, texto: string) => `Opción ${LETRAS[i]}. ${texto}`;

export const PREGUNTAS: { emo: Emo; quien: string; texto: string; opciones: [string, string, string]; correcta: 0 | 1 | 2 }[] = [
  {
    emo: 'ira',
    quien: 'Mateo siente ira',
    texto: 'Mateo siente ira porque su equipo perdió el partido. ¿Qué puede hacer?',
    opciones: ['Gritar a sus compañeros.', 'Respirar, tomar una pausa y hablar después.', 'Irse sin decir nada.'],
    correcta: 1,
  },
  {
    emo: 'miedo',
    quien: 'Sara siente miedo',
    texto: 'Sara siente miedo de presentar su exposición frente al curso. ¿Qué puede hacer?',
    opciones: ['Practicar con alguien y respirar antes de empezar.', 'Fingir que está enferma.', 'Leer muy rápido sin mirar a nadie.'],
    correcta: 0,
  },
  {
    emo: 'tristeza',
    quien: 'Luis está triste',
    texto: 'Luis está triste porque su perro está enfermo. ¿Qué puede hacer?',
    opciones: ['Ignorar lo que siente.', 'Enojarse con todos.', 'Hablar con alguien y acompañar a su perro.'],
    correcta: 2,
  },
  {
    emo: 'sorpresa',
    quien: 'Ana siente sorpresa',
    texto: 'Ana siente sorpresa porque cambiaron el juego del recreo. ¿Qué puede hacer?',
    opciones: ['Preguntar las reglas y probar el juego nuevo.', 'Decir que todo está mal.', 'No participar nunca más.'],
    correcta: 0,
  },
  {
    emo: 'asco',
    quien: 'A Pedro le da asco',
    texto: 'A Pedro le da asco probar una comida nueva en el almuerzo. ¿Qué puede hacer?',
    opciones: ['Burlarse de la comida.', 'Probar una pequeña porción y describir lo que siente.', 'Tirarla al suelo.'],
    correcta: 1,
  },
  {
    emo: 'alegria',
    quien: 'Valentina está muy alegre',
    texto: 'Valentina está tan alegre que no deja hablar a sus amigos. ¿Qué puede hacer?',
    opciones: ['Seguir hablando más fuerte.', 'Irse del grupo.', 'Compartir su alegría y luego escuchar a los demás.'],
    correcta: 2,
  },
];

export const PUNTOS_OPCION_D = 2;

// Nivel 3 · Tabla 5 del documento
export const HERRAMIENTAS: { n: number; texto: string; emo: Emo }[] = [
  { n: 1, texto: 'Escribir una carta o un poema', emo: 'tristeza' },
  { n: 2, texto: 'Rincón de la calma', emo: 'calma' },
  { n: 3, texto: 'Dibujar la emoción y transformarla', emo: 'ira' },
  { n: 4, texto: 'Crear una canción o un baile', emo: 'alegria' },
  { n: 5, texto: 'Escudo o amuleto de valentía', emo: 'miedo' },
];

export const EMOS_NIVEL3: Emo[] = ['ira', 'tristeza', 'miedo', 'alegria', 'calma'];

// Rúbrica · Tabla 6 del documento (Torrance, 1974)
export const CRITERIOS = [
  { id: 'fluidez', nombre: 'Fluidez', pregunta: '¿Cuántas ideas dieron?', niveles: ['Una sola idea', 'Dos o tres ideas', 'Más de tres ideas'] },
  { id: 'flexibilidad', nombre: 'Flexibilidad', pregunta: '¿Fueron ideas diferentes?', niveles: ['Ideas del mismo tipo', 'Dos enfoques distintos', 'Combina varios enfoques'] },
  { id: 'originalidad', nombre: 'Originalidad', pregunta: '¿Es una idea nueva?', niveles: ['Idea común o repetida', 'Algún elemento novedoso', 'Única y sorprende al grupo'] },
  { id: 'elaboracion', nombre: 'Elaboración', pregunta: '¿Tiene muchos detalles?', niveles: ['Sin detalles', 'Algunos detalles', 'Con detalles y ejemplos'] },
] as const;

// Reto final: lo que debe tener la historia
export const TEATRO: Paso[] = [
  { arte: 'ilus:h3', texto: 'Su habitante' },
  { arte: 'cara:sorpresa', texto: 'siente una emoción' },
  { arte: 'ilus:h5', texto: 'y usa una herramienta mágica' },
];

// Cierre y reflexión
export const REFLEXION: { emo: Emo; texto: string }[] = [
  { emo: 'calma', texto: '¿Qué emoción conoces mejor ahora?' },
  { emo: 'alegria', texto: '¿Qué herramienta quieres probar en tu vida diaria?' },
  { emo: 'sorpresa', texto: '¿Qué idea de otro equipo te sorprendió?' },
];

// Frases que dice la voz (además de los textos de arriba)
export const VOZ = {
  bienvenida:
    '¡Bienvenidos a Emocionlandia! Sus habitantes están confundidos con sus emociones. Necesitan exploradores creativos que les regalen ideas nuevas. ¿Aceptan la misión?',
  equipos: '¡Formen sus equipos y elijan un nombre!',
  mapaFin: '¡Lo lograron! Vamos a celebrar la misión cumplida.',
  bien: ['¡Muy bien!', '¡Excelente!', '¡Eso es!', '¡Súper bien!'],
  casi: ['¡Casi! Prueben con otra.', '¡Uy! Inténtenlo otra vez.'],
  tiempo: '¡Se acabó el tiempo!',
  resultado: '¡Muy bien, exploradores! Miren sus puntos.',
  turno: ['¡Equipo uno, es su turno!', '¡Equipo dos, es su turno!', '¡Equipo tres, es su turno!', '¡Equipo cuatro, es su turno!'],

  // Nivel 1
  n1Guia: 'Arrastren cada carita hasta su dibujo.',
  n1Soluciones: 'Así va cada emoción con su dibujo.',

  // Reto creativo 1
  r1Mostrar: [
    'Equipo uno, ¡muestren su habitante!',
    'Equipo dos, ¡muestren su habitante!',
    'Equipo tres, ¡muestren su habitante!',
    'Equipo cuatro, ¡muestren su habitante!',
  ],

  // Nivel 2
  n2Escuchar: 'Escuchen la historia.',
  n2Elegir: [
    'Equipo uno, toquen su respuesta.',
    'Equipo dos, toquen su respuesta.',
    'Equipo tres, toquen su respuesta.',
    'Equipo cuatro, toquen su respuesta.',
  ],
  n2Mejor: '¡La mejor idea es esta!',
  dGuia: '¡Ahora inventen su propia idea! Elijan un personaje y cuenten otra solución.',

  // Nivel 3
  n3Guia: 'Lleven cada carita a la herramienta que le ayuda.',
  n3Porque: '¡Buena pareja! ¿Por qué le ayuda? Cuéntenlo a todos.',
  n3Otra: '¡Es otra idea! ¿Por qué le ayuda? Cuéntenlo a todos.',
  n3Volver: 'Prueben con otra herramienta.',

  // Reto final
  rfGuia: 'Preparen una historia corta. Su habitante siente una emoción y usa una herramienta mágica.',
  rfEscena: ['¡Al escenario, equipo uno!', '¡Al escenario, equipo dos!', '¡Al escenario, equipo tres!', '¡Al escenario, equipo cuatro!'],
  rfAplauso: '¡Un aplauso para el equipo!',

  // Cierre
  cierre: '¡Misión cumplida! ¡Un aplauso para todos los exploradores!',
};

export const alAzar = (lista: string[]) => lista[Math.floor(Math.random() * lista.length)];

// Lista de todas las frases que deben estar grabadas (la usa el script de voz).
export function frasesGrabadas(): string[] {
  const todo: string[] = [];
  const meter = (x: unknown) => {
    if (typeof x === 'string') todo.push(x);
    else if (Array.isArray(x)) x.forEach(meter);
  };
  Object.values(VOZ).forEach(meter);
  ORDEN_EMOS.forEach((e) => todo.push(EMOCIONES[e].dicho));
  PARADAS.forEach((p) => {
    todo.push(p.dicho, p.guia);
    p.pasos.forEach((s) => todo.push(s.texto));
  });
  SITUACIONES.forEach((s) => todo.push(s.texto));
  RETO1_PASOS.forEach((p) => todo.push(p.voz));
  PREGUNTAS.forEach((p) => {
    todo.push(p.texto);
    p.opciones.forEach((o, i) => todo.push(leerOpcion(i, o)));
  });
  HERRAMIENTAS.forEach((h) => todo.push(h.texto));
  REFLEXION.forEach((r) => todo.push(r.texto));
  return [...new Set(todo)];
}
