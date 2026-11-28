// Estado del juego, puntajes y guardado en el navegador.
import { EQUIPOS_BASE } from './data';

export type Col = 'n1' | 'r1' | 'n2' | 'd' | 'n3' | 'rf';

// Columnas de la tabla de puntos (Tabla 7 del documento)
export const COLS: { id: Col; nombre: string }[] = [
  { id: 'n1', nombre: 'Nivel 1' },
  { id: 'r1', nombre: 'Reto 1' },
  { id: 'n2', nombre: 'Nivel 2' },
  { id: 'd', nombre: 'Opción D' },
  { id: 'n3', nombre: 'Nivel 3' },
  { id: 'rf', nombre: 'Reto final' },
];

// Qué columnas llena cada parada del mapa
export const COLS_ETAPA: Col[][] = [['n1'], ['r1'], ['n2', 'd'], ['n3'], ['rf']];

export interface Equipo {
  nombre: string;
  color: string;
  icono: string;
  puntos: Record<Col, number>;
  orig: { r1: number; rf: number }; // puntos de originalidad (desempate)
}

export interface Juego {
  equipos: Equipo[];
  avance: number; // 0 a 5: cuántas paradas se han completado
}

export type Pantalla = 'portada' | 'equipos' | 'mapa' | 'nivel1' | 'reto1' | 'nivel2' | 'nivel3' | 'retoFinal' | 'cierre';

export interface Api {
  equipos: Equipo[];
  avance: number;
  sumar: (equipo: number, col: Col, puntos: number, originalidad?: number) => void;
  terminar: () => void;
  irMapa: () => void;
  abrirTabla: () => void;
}

const ceros = (): Record<Col, number> => ({ n1: 0, r1: 0, n2: 0, d: 0, n3: 0, rf: 0 });

export function nuevoJuego(cantidad: number, nombres: string[] = []): Juego {
  return {
    avance: 0,
    equipos: EQUIPOS_BASE.slice(0, cantidad).map((e, i) => ({
      nombre: nombres[i]?.trim() || e.nombre,
      color: e.color,
      icono: e.icono,
      puntos: ceros(),
      orig: { r1: 0, rf: 0 },
    })),
  };
}

export const total = (e: Equipo) => COLS.reduce((s, c) => s + e.puntos[c.id], 0);
export const originalidad = (e: Equipo) => e.orig.r1 + e.orig.rf;

// Orden final: más puntos primero; si hay empate, más puntos de originalidad.
export function ranking(equipos: Equipo[]): number[] {
  return equipos
    .map((_, i) => i)
    .sort((a, b) => total(equipos[b]) - total(equipos[a]) || originalidad(equipos[b]) - originalidad(equipos[a]) || a - b);
}

const CLAVE = 'mision-emociones-v1';

export function guardar(j: Juego) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(j));
  } catch {
    /* sin almacenamiento: el juego sigue funcionando */
  }
}

export function cargar(): Juego | null {
  try {
    const t = localStorage.getItem(CLAVE);
    if (!t) return null;
    const j = JSON.parse(t) as Juego;
    if (!Array.isArray(j.equipos) || j.equipos.length < 2 || typeof j.avance !== 'number') return null;
    return j;
  } catch {
    return null;
  }
}

export function borrarGuardado() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    /* nada */
  }
}

export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// Convierte un punto de la ventana a coordenadas de la escena (1280 × 720 escalada).
export function aEscena(cx: number, cy: number) {
  const r = document.querySelector('.escena')!.getBoundingClientRect();
  const k = r.width / 1280;
  return { x: (cx - r.left) / k, y: (cy - r.top) / k };
}
