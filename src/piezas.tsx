// Piezas que se repiten en varias pantallas: barra superior, reloj,
// calificación con estrellas, presentación de cada parada, resultados, etc.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent as EventoPuntero, type ReactNode } from 'react';
import { alternarMusica, alternarVoz, decir, leerAjustes, sfx, suscribir } from './audio';
import { Cara, Estrella, Icono } from './arte';
import { CRITERIOS, PARADAS, type Emo } from './data';
import { COLS, aEscena, mmss, total, type Api, type Col, type Equipo } from './juego';

export const useAjustes = () => useSyncExternalStore(suscribir, leerAjustes);

// Círculo de color con el número del equipo
export function Punto({ e, i, t = 30 }: { e: Equipo; i: number; t?: number }) {
  return (
    <span className="punto" style={{ width: t, height: t, background: e.color, fontSize: Math.round(t * 0.6) }}>
      {i + 1}
    </span>
  );
}

export function Controles() {
  const a = useAjustes();
  return (
    <>
      <button className={`redondo ${a.musica ? '' : 'apagado'}`} onClick={() => { sfx.clic(); alternarMusica(); }} aria-label={a.musica ? 'Silenciar la música' : 'Activar la música'} aria-pressed={a.musica}>
        <Icono n="musica" t={26} />
      </button>
      <button className={`redondo ${a.voz ? '' : 'apagado'}`} onClick={() => { sfx.clic(); alternarVoz(); }} aria-label={a.voz ? 'Silenciar la voz' : 'Activar la voz'} aria-pressed={a.voz}>
        <Icono n={a.voz ? 'voz' : 'silencio'} t={26} />
      </button>
    </>
  );
}

export function Hud({ api, etiqueta, turno }: { api: Api; etiqueta: string; turno?: number }) {
  return (
    <div className="hud">
      <button className="redondo" onClick={api.irMapa} aria-label="Volver al mapa">
        <Icono n="mapa" t={26} />
      </button>
      <div className="hud-etiqueta">{etiqueta}</div>
      <div className="espacio" />
      <button className="hud-puntos" onClick={api.abrirTabla} aria-label="Ver la tabla de puntos">
        {api.equipos.map((e, i) => (
          <span className={`chip ${turno === i ? 'en-turno' : ''}`} key={i} title={e.nombre}>
            <Punto e={e} i={i} />
            <b key={total(e)} className="salta">{total(e)}</b>
          </span>
        ))}
      </button>
      <Controles />
    </div>
  );
}

// Botón que hace que la voz lea un texto. Muestra barras mientras habla.
export function BotonVoz({ texto, etiqueta = 'Escuchar', className = '' }: { texto: string; etiqueta?: string; className?: string }) {
  const a = useAjustes();
  return (
    <button className={`btn blanco chico ${className}`} onClick={() => decir(texto)}>
      <Icono n="voz" t={24} /> {etiqueta}
      {a.hablando && (
        <span className="barras" aria-hidden="true">
          <i /><i /><i /><i />
        </span>
      )}
    </button>
  );
}

// Cuenta regresiva
export function useReloj(segundos: number, alTerminar?: () => void) {
  const [resta, setResta] = useState(segundos);
  const [activo, setActivo] = useState(false);
  const fin = useRef(alTerminar);
  fin.current = alTerminar;

  useEffect(() => {
    if (!activo) return;
    const id = window.setInterval(() => setResta((r) => r - 1), 1000);
    return () => clearInterval(id);
  }, [activo]);

  useEffect(() => {
    if (!activo) return;
    if (resta <= 0) {
      setActivo(false);
      sfx.tiempo();
      fin.current?.();
    } else if (resta <= 10) {
      sfx.tic();
    }
  }, [resta, activo]);

  return {
    resta: Math.max(resta, 0),
    activo,
    iniciar: () => setActivo(true),
    pausar: () => setActivo(false),
    alternar: () => setActivo((x) => (resta > 0 ? !x : x)),
    reiniciar: (n = segundos) => {
      setResta(n);
      setActivo(false);
    },
  };
}
export type RelojT = ReturnType<typeof useReloj>;

export function Reloj({ r, etiqueta, t = 148 }: { r: RelojT; etiqueta: string; t?: number }) {
  const estado = r.resta === 0 ? '¡Tiempo!' : r.activo ? etiqueta : 'En pausa';
  return (
    <button
      className={`reloj ${r.activo ? 'corre' : ''} ${r.resta <= 10 ? 'apuro' : ''}`}
      style={{ width: t, height: t }}
      onClick={() => { sfx.clic(); r.alternar(); }}
      aria-label={`Reloj: ${mmss(r.resta)}. Toca para pausar o seguir.`}
    >
      <span className="reloj-num" style={{ fontSize: Math.round(t * 0.34) }}>{mmss(r.resta)}</span>
      <span className="reloj-eti">{estado}</span>
    </button>
  );
}

// Calificación de un reto creativo con los cuatro criterios (de 1 a 3 estrellas)
export function Calificar({ equipo, indice, boton, alGuardar }: { equipo: Equipo; indice: number; boton: string; alGuardar: (puntos: number, originalidad: number) => void }) {
  const [v, setV] = useState<Record<string, number>>({ fluidez: 0, flexibilidad: 0, originalidad: 0, elaboracion: 0 });
  const suma = Object.values(v).reduce((a, b) => a + b, 0);
  const tocar = (id: string, n: number) => {
    const nuevo = v[id] === n ? n - 1 : n;
    setV({ ...v, [id]: nuevo });
    if (nuevo > 0) sfx.estrella(nuevo);
    else sfx.soltar();
  };
  return (
    <div className="tarjeta calificar">
      <div className="calificar-cab">
        <h2 className="tit">Puntos de creatividad</h2>
        <span className="calificar-equipo">
          <Punto e={equipo} i={indice} t={40} /> {equipo.nombre}
        </span>
      </div>
      <p className="calificar-ayuda">El moderador toca las estrellas: de 1 a 3 en cada criterio.</p>
      {CRITERIOS.map((c) => (
        <div className="criterio" key={c.id}>
          <div>
            <div className="tit criterio-nombre">{c.nombre}</div>
            <div className="criterio-nivel">{v[c.id] ? c.niveles[v[c.id] - 1] : 'Sin calificar'}</div>
          </div>
          <div className="estrellas">
            {[1, 2, 3].map((n) => (
              <button key={n} className={`estrella-btn ${v[c.id] >= n ? 'llena' : ''}`} onClick={() => tocar(c.id, n)} aria-label={`${c.nombre}: ${n} de 3`}>
                <Estrella t={48} llena={v[c.id] >= n} />
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="calificar-pie">
        <div className="tit calificar-suma">
          <b key={suma} className="salta">{suma}</b> de 12 puntos
        </div>
        <button className="btn" onClick={() => { sfx.punto(); alGuardar(suma, v.originalidad); }}>
          {boton}
        </button>
      </div>
    </div>
  );
}

// Pantalla que presenta cada parada antes de jugarla
export function Presentacion({ etapa, caras, alEmpezar }: { etapa: number; caras: Emo[]; alEmpezar: () => void }) {
  const p = PARADAS[etapa];
  const texto = `${p.titulo}. ${p.sub}. ${p.descripcion}`;
  useEffect(() => {
    const id = window.setTimeout(() => decir(texto), 600);
    return () => clearTimeout(id);
  }, [texto]);
  return (
    <div className="capa presentacion">
      <div className="tarjeta presentacion-caja">
        <div className="presentacion-caras">
          {caras.map((e, i) => (
            <Cara key={e} emo={e} t={92} className="flota" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </div>
        <div className="hud-etiqueta">{p.titulo}</div>
        <h1 className="tit presentacion-titulo">{p.sub}</h1>
        <p className="presentacion-texto">{p.descripcion}</p>
        <div className="pastilla amarilla">
          <Icono n="reloj" t={22} /> {p.tiempo}
        </div>
        <div className="fila">
          <BotonVoz texto={texto} />
          <button className="btn pulso" onClick={() => { sfx.bien(); alEmpezar(); }}>
            <Icono n="jugar" t={28} /> ¡Empezar!
          </button>
        </div>
      </div>
    </div>
  );
}

// Resumen de puntos al terminar una parada
export function Resultado({ api, cols, boton = 'Volver al mapa' }: { api: Api; cols: Col[]; boton?: string }) {
  useEffect(() => {
    sfx.fanfarria();
    const id = window.setTimeout(() => decir('¡Muy bien, exploradores!'), 900);
    return () => clearTimeout(id);
  }, []);
  return (
    <div className="capa resultado">
      <Confeti cantidad={50} />
      <div className="tarjeta resultado-caja">
        <div className="resultado-estrellas">
          <Estrella t={54} /><Estrella t={76} /><Estrella t={54} />
        </div>
        <h1 className="tit resultado-titulo">¡Muy bien, exploradores!</h1>
        <div className="resultado-lista">
          {api.equipos.map((e, i) => (
            <div className="resultado-fila" key={i} style={{ animationDelay: `${0.3 + i * 0.15}s` }}>
              <Punto e={e} i={i} t={44} />
              <span className="resultado-nombre">{e.nombre}</span>
              <span className="tit resultado-puntos">+{cols.reduce((s, c) => s + e.puntos[c], 0)}</span>
            </div>
          ))}
        </div>
        <button className="btn pulso" onClick={() => { sfx.clic(); api.terminar(); }}>
          {boton} <Icono n="flecha" t={28} />
        </button>
      </div>
    </div>
  );
}

// Tabla de puntos del juego (Tabla 7 del documento)
export function Tabla({ equipos, alCerrar }: { equipos: Equipo[]; alCerrar: () => void }) {
  return (
    <div className="capa tabla-capa" onClick={alCerrar}>
      <div className="tarjeta tabla-caja" onClick={(ev) => ev.stopPropagation()}>
        <div className="tabla-cab">
          <h2 className="tit">Tabla de puntos</h2>
          <button className="redondo" onClick={alCerrar} aria-label="Cerrar la tabla">
            <Icono n="cerrar" t={24} />
          </button>
        </div>
        <table className="tabla">
          <thead>
            <tr>
              <th>Equipo</th>
              {COLS.map((c) => (
                <th key={c.id}>{c.nombre}</th>
              ))}
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {equipos.map((e, i) => (
              <tr key={i}>
                <td>
                  <span className="tabla-equipo">
                    <Punto e={e} i={i} t={34} /> {e.nombre}
                  </span>
                </td>
                {COLS.map((c) => (
                  <td key={c.id}>{e.puntos[c.id]}</td>
                ))}
                <td className="tabla-total">{total(e)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="tabla-nota">Si hay empate, gana el equipo con más puntos de originalidad.</p>
      </div>
    </div>
  );
}

const COLORES_CONFETI = ['#FF6B6B', '#FFC93C', '#C4A5FF', '#FF8FB1', '#1FC8B0', '#5CCBFF', '#7ADB6B'];

export function Confeti({ cantidad = 70 }: { cantidad?: number }) {
  const piezas = useMemo(
    () =>
      Array.from({ length: cantidad }, (_, i) => ({
        left: Math.random() * 100,
        retraso: Math.random() * 2.5,
        dur: 2.6 + Math.random() * 2.2,
        color: COLORES_CONFETI[i % COLORES_CONFETI.length],
        giro: Math.random() * 360,
        ancho: 10 + Math.random() * 10,
      })),
    [cantidad],
  );
  return (
    <div className="confeti" aria-hidden="true">
      {piezas.map((p, i) => (
        <i
          key={i}
          style={{ left: `${p.left}%`, background: p.color, width: p.ancho, height: p.ancho * 1.6, animationDelay: `${p.retraso}s`, animationDuration: `${p.dur}s`, rotate: `${p.giro}deg` }}
        />
      ))}
    </div>
  );
}

// Arrastrar y soltar con mouse o dedo. Un toque corto cuenta como "tocar".
export function useArrastre(alSoltar: (id: string, destino: string | null) => void, alTocar: (id: string) => void, activo = true) {
  const [arr, setArr] = useState<{ id: string; x: number; y: number } | null>(null);
  const ini = useRef<{ id: string; x: number; y: number; movido: boolean } | null>(null);

  const props = (id: string) => ({
    onPointerDown: (e: EventoPuntero<HTMLElement>) => {
      if (!activo) return;
      ini.current = { id, x: e.clientX, y: e.clientY, movido: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: EventoPuntero<HTMLElement>) => {
      const s = ini.current;
      if (!s) return;
      if (!s.movido && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 8) {
        s.movido = true;
        sfx.tomar();
      }
      if (s.movido) setArr({ id: s.id, ...aEscena(e.clientX, e.clientY) });
    },
    onPointerUp: (e: EventoPuntero<HTMLElement>) => {
      const s = ini.current;
      ini.current = null;
      setArr(null);
      if (!s) return;
      if (!s.movido) {
        alTocar(s.id);
        return;
      }
      const el = document.elementsFromPoint(e.clientX, e.clientY).find((n) => (n as HTMLElement).dataset?.destino) as HTMLElement | undefined;
      alSoltar(s.id, el?.dataset.destino ?? null);
    },
    onPointerCancel: () => {
      ini.current = null;
      setArr(null);
    },
  });

  return { arr, props };
}

export function Flotante({ arr, children }: { arr: { x: number; y: number } | null; children: ReactNode }) {
  if (!arr) return null;
  return (
    <div className="flotante" style={{ left: arr.x, top: arr.y }}>
      {children}
    </div>
  );
}
