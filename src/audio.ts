// Sonido del juego: efectos y música hechos con Web Audio (sin archivos)
// y voz con la síntesis de voz del navegador.
import type { Emo } from './data';
import VOCES from './voces.json';

interface Ajustes {
  musica: boolean;
  voz: boolean;
  hablando: boolean;
}

let ajustes: Ajustes = { musica: true, voz: true, hablando: false };
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());
const cambiar = (p: Partial<Ajustes>) => {
  ajustes = { ...ajustes, ...p };
  avisar();
};

export const suscribir = (f: () => void) => {
  oyentes.add(f);
  return () => {
    oyentes.delete(f);
  };
};
export const leerAjustes = () => ajustes;

let ctx: AudioContext | null = null;
let salida: GainNode | null = null; // efectos
let musGain: GainNode | null = null; // música
let musicaEncendida = false;

// El navegador solo deja sonar después de un toque: se llama en el primer botón.
export function desbloquear() {
  if (!ctx) {
    const AC: typeof AudioContext | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    salida = ctx.createGain();
    salida.gain.value = 0.9;
    salida.connect(ctx.destination);
    musGain = ctx.createGain();
    musGain.gain.value = 0;
    musGain.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
}

// En iPhone la voz también necesita un primer uso dentro de un toque.
let vozLista = false;
export function desbloquearVoz() {
  if (vozLista || !sintesis) return;
  vozLista = true;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  sintesis.speak(u);
}

interface Nota {
  tipo?: OscillatorType;
  vol?: number;
  en?: number; // retraso en segundos
  hasta?: number; // frecuencia final (desliza)
}

function nota(f: number, dur: number, o: Nota = {}) {
  if (!ctx || !salida) return;
  const t = ctx.currentTime + (o.en ?? 0);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = o.tipo ?? 'sine';
  osc.frequency.setValueAtTime(f, t);
  if (o.hasta) osc.frequency.exponentialRampToValueAtTime(o.hasta, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.vol ?? 0.18, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(salida);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function soplo(dur: number, desde: number, hasta: number, vol = 0.25, en = 0) {
  if (!ctx || !salida) return;
  const t = ctx.currentTime + en;
  const largo = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, largo, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < largo; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.Q.value = 1.2;
  filtro.frequency.setValueAtTime(desde, t);
  filtro.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filtro);
  filtro.connect(g);
  g.connect(salida);
  src.start(t);
}

const DO5 = 523.25, RE5 = 587.33, MI5 = 659.25, FA5 = 698.46, SOL5 = 783.99, LA5 = 880, SI5 = 987.77, DO6 = 1046.5, RE6 = 1174.66, MI6 = 1318.51;
const ESCALA = [DO5, RE5, MI5, SOL5, LA5, DO6, MI6];

export const sfx = {
  clic: () => nota(560, 0.08, { tipo: 'triangle', vol: 0.14 }),
  pop: (i: number) => {
    nota(ESCALA[i % ESCALA.length], 0.22, { tipo: 'triangle', vol: 0.2 });
    nota(ESCALA[i % ESCALA.length] * 2, 0.12, { vol: 0.06, en: 0.02 });
  },
  tomar: () => nota(420, 0.09, { tipo: 'triangle', vol: 0.12, hasta: 640 }),
  soltar: () => nota(320, 0.12, { vol: 0.12, hasta: 200 }),
  bien: () => [DO5, MI5, SOL5, DO6].forEach((f, i) => nota(f, 0.2, { tipo: 'triangle', vol: 0.2, en: i * 0.08 })),
  mal: () => {
    nota(240, 0.22, { tipo: 'sawtooth', vol: 0.09, hasta: 150 });
    nota(180, 0.3, { tipo: 'sawtooth', vol: 0.09, hasta: 100, en: 0.14 });
  },
  punto: () => {
    nota(LA5, 0.1, { tipo: 'triangle', vol: 0.16 });
    nota(MI6, 0.22, { tipo: 'triangle', vol: 0.16, en: 0.08 });
  },
  estrella: (n: number) => {
    const f = [MI5, SOL5, DO6][Math.max(0, Math.min(2, n - 1))];
    nota(f, 0.25, { tipo: 'triangle', vol: 0.2 });
    nota(f * 2, 0.3, { vol: 0.07, en: 0.05 });
  },
  whoosh: () => soplo(0.9, 300, 2600, 0.3),
  telon: () => soplo(1.1, 1800, 260, 0.26),
  tic: () => nota(990, 0.05, { tipo: 'square', vol: 0.05 }),
  tiempo: () => [0, 0.22, 0.44].forEach((en) => nota(660, 0.16, { tipo: 'square', vol: 0.09, en })),
  fanfarria: () => {
    [SOL5 / 2, DO5, MI5, SOL5].forEach((f, i) => nota(f, 0.16, { tipo: 'triangle', vol: 0.22, en: i * 0.13 }));
    [DO5, MI5, SOL5, DO6].forEach((f) => nota(f, 0.9, { tipo: 'triangle', vol: 0.14, en: 0.56 }));
    [RE6, MI6].forEach((f, i) => nota(f, 0.3, { vol: 0.08, en: 0.9 + i * 0.12 }));
  },
  // Cada emoción tiene su propio sonido
  emocion: (e: Emo) => {
    switch (e) {
      case 'alegria':
        [DO5, MI5, SOL5, DO6, MI6].forEach((f, i) => nota(f, 0.14, { tipo: 'triangle', vol: 0.18, en: i * 0.06 }));
        break;
      case 'tristeza':
        nota(SOL5 / 2, 0.7, { vol: 0.2, hasta: 196 });
        nota(293.66, 0.6, { vol: 0.1, hasta: 150, en: 0.2 });
        break;
      case 'ira':
        nota(110, 0.4, { tipo: 'sawtooth', vol: 0.12, hasta: 80 });
        nota(116, 0.4, { tipo: 'square', vol: 0.06, hasta: 84 });
        break;
      case 'miedo':
        [0, 0.07, 0.14, 0.21, 0.28].forEach((en, i) => nota(i % 2 ? 740 : 700, 0.07, { vol: 0.13, en }));
        break;
      case 'sorpresa':
        nota(300, 0.22, { tipo: 'triangle', vol: 0.2, hasta: 1300 });
        nota(DO6, 0.2, { tipo: 'triangle', vol: 0.14, en: 0.22 });
        break;
      case 'asco':
        nota(330, 0.14, { tipo: 'sawtooth', vol: 0.08, hasta: 250 });
        nota(260, 0.3, { tipo: 'sawtooth', vol: 0.08, hasta: 140, en: 0.14 });
        break;
      case 'calma':
        [DO5 / 2, MI5 / 2, SOL5 / 2].forEach((f, i) => nota(f, 1.1, { vol: 0.12, en: i * 0.1 }));
        break;
    }
  },
};

// ── Música de fondo: una melodía corta que se repite ──
const PASO = 0.27; // segundos por corchea
const MELODIA = [
  MI5, 0, SOL5, 0, DO6, 0, SOL5, 0,
  MI5, 0, LA5, 0, DO6, 0, LA5, 0,
  FA5, 0, LA5, 0, DO6, 0, LA5, SOL5,
  SOL5, 0, SI5, 0, RE6, 0, SI5, 0,
  DO6, 0, SOL5, 0, MI5, 0, SOL5, 0,
  LA5, 0, MI5, 0, DO5, 0, MI5, 0,
  FA5, SOL5, LA5, 0, DO6, 0, LA5, 0,
  SOL5, 0, RE5, 0, SOL5, SI5, RE6, 0,
];
const BAJOS = [130.81, 196, 110, 164.81, 87.31, 130.81, 98, 146.83, 130.81, 196, 110, 164.81, 87.31, 130.81, 98, 146.83];
let paso = 0;
let proximo = 0;

function notaMusica(f: number, dur: number, tipo: OscillatorType, vol: number, t: number) {
  if (!ctx || !musGain) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = tipo;
  osc.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(musGain);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function programar() {
  if (!ctx) return;
  if (proximo < ctx.currentTime) proximo = ctx.currentTime + 0.05;
  while (proximo < ctx.currentTime + 0.3) {
    const m = MELODIA[paso % MELODIA.length];
    if (m) notaMusica(m, PASO * 1.1, 'triangle', 0.5, proximo);
    if (paso % 4 === 0) notaMusica(BAJOS[(paso / 4) % BAJOS.length], PASO * 3.2, 'sine', 0.8, proximo);
    proximo += PASO;
    paso++;
  }
}

function nivelMusica() {
  if (!ctx || !musGain) return;
  const v = !musicaEncendida || !ajustes.musica ? 0 : ajustes.hablando ? 0.022 : 0.06;
  musGain.gain.cancelScheduledValues(ctx.currentTime);
  musGain.gain.linearRampToValueAtTime(v, ctx.currentTime + 0.4);
}

export function empezarMusica() {
  desbloquear();
  if (!ctx || musicaEncendida) return;
  musicaEncendida = true;
  programar();
  window.setInterval(programar, 100);
  nivelMusica();
}

export function alternarMusica() {
  cambiar({ musica: !ajustes.musica });
  nivelMusica();
}

// ── Voz ──
// Las frases del juego están grabadas con una voz femenina en public/voz.
// Si una frase no tiene grabación (por ejemplo, porque se cambió el texto),
// se lee con la voz del navegador para que el juego no se quede callado.
const GRABADAS = VOCES as Record<string, string>;
const cargadas = new Map<string, Promise<AudioBuffer | null>>();
let fuente: AudioBufferSourceNode | null = null;
let turnoVoz = 0; // cambia cada vez que se interrumpe la voz

function cargar(archivo: string): Promise<AudioBuffer | null> {
  if (!ctx) return Promise.resolve(null);
  let p = cargadas.get(archivo);
  if (!p) {
    const c = ctx;
    p = fetch(`/voz/${archivo}`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('sin archivo'))))
      .then((b) => c.decodeAudioData(b))
      .catch(() => null);
    cargadas.set(archivo, p);
  }
  return p;
}

const sintesis: SpeechSynthesis | null = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
let voces: SpeechSynthesisVoice[] = [];
const cargarVoces = () => {
  voces = sintesis?.getVoices() ?? [];
};
if (sintesis) {
  cargarVoces();
  sintesis.addEventListener?.('voiceschanged', cargarVoces);
}

function vozNavegador(): SpeechSynthesisVoice | null {
  const es = voces.filter((v) => v.lang.toLowerCase().startsWith('es'));
  const mujer = es.find((v) => /sabina|dalia|paulina|m[oó]nica|helena|elvira|salom|google/i.test(v.name));
  return mujer ?? es[0] ?? null;
}

// Reproduce una frase y avisa cuando termina.
function reproducir(texto: string, mio: number): Promise<void> {
  return new Promise((listo) => {
    const espera = () => window.setTimeout(listo, 500 + texto.length * 55);
    if (!ajustes.voz) {
      espera(); // sin voz, los pasos avanzan igual
      return;
    }
    const archivo = GRABADAS[texto.trim()];
    if (archivo && ctx && salida) {
      void cargar(archivo).then((buf) => {
        if (mio !== turnoVoz) return;
        if (!buf || !ctx) {
          espera();
          return;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.onended = () => {
          if (fuente === src) fuente = null;
          listo();
        };
        fuente = src;
        src.start();
      });
      return;
    }
    if (!archivo) console.warn('Frase sin grabación:', texto);
    if (!sintesis) {
      espera();
      return;
    }
    const u = new SpeechSynthesisUtterance(texto);
    const v = vozNavegador();
    if (v) u.voice = v;
    u.lang = v?.lang ?? 'es-MX';
    u.rate = 1;
    u.pitch = 1.2;
    u.onend = u.onerror = () => listo();
    sintesis.speak(u);
  });
}

export interface PasoVoz {
  texto: string;
  alEmpezar?: () => void;
}

// Lee varias frases seguidas. Sirve para resaltar en pantalla lo que se va leyendo.
export function decirSerie(pasos: PasoVoz[], alTerminar?: () => void) {
  callar();
  const mio = ++turnoVoz;
  pasos.forEach((p) => {
    const a = GRABADAS[p.texto.trim()];
    if (a) void cargar(a);
  });
  if (ajustes.voz) {
    cambiar({ hablando: true });
    nivelMusica();
  }
  const seguir = (i: number) => {
    if (mio !== turnoVoz) return;
    if (i >= pasos.length) {
      if (ajustes.hablando) {
        cambiar({ hablando: false });
        nivelMusica();
      }
      alTerminar?.();
      return;
    }
    pasos[i].alEmpezar?.();
    void reproducir(pasos[i].texto, mio).then(() => seguir(i + 1));
  };
  seguir(0);
}

export function decir(texto: string) {
  decirSerie([{ texto }]);
}

export function callar() {
  turnoVoz++;
  if (fuente) {
    fuente.onended = null;
    try {
      fuente.stop();
    } catch {
      /* ya había terminado */
    }
    fuente = null;
  }
  sintesis?.cancel();
  if (ajustes.hablando) {
    cambiar({ hablando: false });
    nivelMusica();
  }
}

export function alternarVoz() {
  if (ajustes.voz) callar();
  cambiar({ voz: !ajustes.voz });
}
