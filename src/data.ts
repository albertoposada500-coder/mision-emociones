// ─────────────────────────────────────────────────────────────
//  TODO EL CONTENIDO DEL JUEGO ESTÁ AQUÍ.
//  Para cambiar textos, preguntas, tiempos o equipos, edita solo este archivo.
//  Fuente: documento "La Misión de las Emociones" y su presentación en Canva.
// ─────────────────────────────────────────────────────────────

export type Emo = 'alegria' | 'tristeza' | 'ira' | 'miedo' | 'sorpresa' | 'asco' | 'calma';

export const EMOCIONES: Record<Emo, { nombre: string; color: string; fondo: string }> = {
  alegria: { nombre: 'Alegría', color: '#FFC93C', fondo: '#FFEFB8' },
  tristeza: { nombre: 'Tristeza', color: '#4D7CFE', fondo: '#D6E2FF' },
  ira: { nombre: 'Ira', color: '#FF6B6B', fondo: '#FFD6D0' },
  miedo: { nombre: 'Miedo', color: '#7A8BA8', fondo: '#DDE3EE' },
  sorpresa: { nombre: 'Sorpresa', color: '#FF8FB1', fondo: '#FFDCE8' },
  asco: { nombre: 'Asco', color: '#5CC86A', fondo: '#DBF3DD' },
  calma: { nombre: 'Calma', color: '#1FC8B0', fondo: '#CFF3E8' },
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
  bienvenida:
    '¡Bienvenidos a Emocionlandia! Sus habitantes están confundidos con sus emociones. Necesitan equipos de exploradores creativos que les regalen ideas nuevas. ¿Aceptan la misión?',
  equipos: 'Formen sus equipos, de tres a seis exploradores, y elijan un nombre.',
};

// Paradas del mapa (en orden fijo)
export const PARADAS = [
  {
    id: 'nivel1',
    titulo: 'Nivel 1',
    sub: 'Conoce a los habitantes',
    descripcion: 'Relacionen cada emoción con la situación que la provoca. Cada pareja correcta suma 1 punto.',
    tiempo: '3 minutos',
    guia: '¡Bienvenidos, exploradores! Primera parada: conozcan a los habitantes.',
  },
  {
    id: 'reto1',
    titulo: 'Reto creativo 1',
    sub: 'Inventa un habitante',
    descripcion: 'Creen un nuevo habitante de Emocionlandia. Luego dibújenlo y preséntenlo en un minuto.',
    tiempo: '5 minutos',
    guia: '¡Muy bien! Ahora inventen un nuevo habitante de Emocionlandia.',
  },
  {
    id: 'nivel2',
    titulo: 'Nivel 2',
    sub: '¿Qué harías tú?',
    descripcion: 'Escuchen cada situación y elijan la mejor opción. Después inventen una opción D que no esté en la lista.',
    tiempo: '6 situaciones',
    guia: '¡Qué creativos! La próxima parada es el Nivel 2: ¿qué harías tú?',
  },
  {
    id: 'nivel3',
    titulo: 'Nivel 3',
    sub: 'Herramientas mágicas',
    descripcion: 'Unan cada emoción con una herramienta creativa que ayude a manejarla y expliquen por qué la eligieron.',
    tiempo: '5 parejas',
    guia: '¡Van muy bien! Ahora descubran las herramientas mágicas.',
  },
  {
    id: 'retoFinal',
    titulo: 'Reto final',
    sub: 'Teatro de las emociones',
    descripcion: 'Preparen una historia corta y actúenla. Su habitante del Reto 1 debe usar una herramienta mágica para manejar su emoción.',
    tiempo: '5 minutos para preparar · 2 para actuar',
    guia: '¡Última parada! El teatro de las emociones los espera.',
  },
] as const;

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

// Reto creativo 1
export const PISTAS_RETO1 = [
  { titulo: 'Nombre', pista: '¿Cómo se llama?', color: '#FF8FB1' },
  { titulo: 'Emoción que siente', pista: '¿Cuál de las siete?', color: '#5CCBFF' },
  { titulo: 'Forma, color y gesto', pista: '¿Cómo se ve?', color: '#7ADB6B' },
  { titulo: 'Poder creativo', pista: '¿Qué sabe hacer?', color: '#C4A5FF' },
];

// Nivel 2 · Tabla 4 del documento (opciones tomadas de la presentación de Canva)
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

export const OPCION_D = {
  titulo: 'Opción D: ¡inventen su propia solución!',
  texto: 'Elijan una de las seis situaciones e inventen una opción que no esté en la lista.',
  regla: 'Suma 2 puntos si es segura, respetuosa y original.',
  puntos: 2,
};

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
  { id: 'fluidez', nombre: 'Fluidez', niveles: ['Una sola idea', 'Dos o tres ideas', 'Más de tres ideas en el tiempo'] },
  { id: 'flexibilidad', nombre: 'Flexibilidad', niveles: ['Ideas del mismo tipo', 'Dos enfoques distintos', 'Combina varios enfoques'] },
  { id: 'originalidad', nombre: 'Originalidad', niveles: ['Idea común o repetida', 'Algún elemento novedoso', 'Única y sorprende al grupo'] },
  { id: 'elaboracion', nombre: 'Elaboración', niveles: ['Sin detalles', 'Algunos detalles', 'Con detalles y ejemplos'] },
] as const;

// Reto final
export const TEATRO = [
  { arte: 'h3', texto: 'El habitante que inventaron en el Reto 1' },
  { arte: 'sorpresa', texto: 'Una emoción que enfrenta' },
  { arte: 'h5', texto: 'Una herramienta mágica para manejarla' },
] as const;

// Cierre y reflexión
export const REFLEXION: { emo: Emo; texto: string }[] = [
  { emo: 'calma', texto: '¿Qué emoción conoces mejor ahora?' },
  { emo: 'alegria', texto: '¿Qué herramienta quieres probar en tu vida diaria?' },
  { emo: 'sorpresa', texto: '¿Qué idea de otro equipo te sorprendió?' },
];
