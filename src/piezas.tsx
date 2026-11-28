// Piezas que se repiten en varias pantallas: barra superior, reloj,
// calificación con estrellas, presentación de cada parada, resultados, etc.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent as EventoPuntero, type ReactNode } from 'react';
import { alternarMusica, alternarVoz, callar, decir, decirSerie, leerAjustes, sfx, suscribir } from './audio';
import { Cara, Estrella, Icono, Ilustracion } from './arte';
import { CRITERIOS, PARADAS, VOZ, type Emo, type Paso } from './data';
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

// Dibujo de un paso: 'cara:<emoción>', 'ilus:<dibujo>', 'icono:<nombre>' o 'abc'
export function Arte({ arte, t = 120 }: { arte: string; t?: number }) {
  const [tipo, id] = arte.split(':');
  if (tipo === 'cara') return <Cara emo={id as Emo} t={t} />;
  if (tipo === 'ilus') return <Ilustracion id={id} style={{ width: t }} />;
  if (tipo === 'abc')
    return (
      <span className="arte-abc" style={{ height: t }}>
        <i style={{ background: '#5CCBFF' }}>A</i>
        <i style={{ background: '#7ADB6B' }}>B</i>
        <i style={{ background: '#FF8FB1' }}>C</i>
      </span>
    );
  if (id === 'estrella') return <Estrella t={t} />;
  return (
    <span className="arte-icono" style={{ width: t, height: t }}>
      <Icono n={id} t={Math.round(t * 0.56)} />
    </span>
  );
}

// La guía: una carita que dice, con voz y en un globo, qué hay que hacer ahora.
// Solo muestra una instrucción a la vez. Al tocarla, la repite.
export function Guia({ texto, voz, cara = 'alegria', activa = true, alTocar, children }: { texto: string; voz?: string; cara?: Emo; activa?: boolean; alTocar?: () => void; children?: ReactNode }) {
  const a = useAjustes();
  const dicho = voz ?? texto;
  useEffect(() => {
    if (!activa || voz === '') return;
    const id = window.setTimeout(() => decir(dicho), 350);
    return () => clearTimeout(id);
  }, [dicho, activa, voz]);
  return (
    <div className="guia-barra">
      <button className="guia-globo2" onClick={() => (alTocar ? alTocar() : decir(dicho))} aria-label={`Escuchar de nuevo: ${texto}`}>
        <Cara emo={cara} t={66} className={a.hablando ? 'habla' : ''} />
        <span className="guia-texto" key={texto}>{texto}</span>
        <span className="guia-oir">
          {a.hablando ? (
            <span className="barras" aria-hidden="true"><i /><i /><i /><i /></span>
          ) : (
            <Icono n="voz" t={26} />
          )}
        </span>
      </button>
      {children}
    </div>
  );
}

// Mano que muestra cómo arrastrar, hasta que alguien toca la pantalla.
export function ManoDemo({ desde, hasta, cara }: { desde: [number, number]; hasta: [number, number]; cara: Emo }) {
  return (
    <div className="demo" style={{ left: desde[0], top: desde[1], ['--dx' as string]: `${hasta[0] - desde[0]}px`, ['--dy' as string]: `${hasta[1] - desde[1]}px` }} aria-hidden="true">
      <Cara emo={cara} t={72} />
      <span className="demo-mano"><Icono n="mano" t={40} /></span>
    </div>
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

// Estrellas del profe: califica un reto creativo con los cuatro criterios (de 1 a 3)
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
        <h2 className="tit">Estrellas del profe</h2>
        <span className="calificar-equipo">
          <Punto e={equipo} i={indice} t={40} /> {equipo.nombre}
        </span>
      </div>
      {CRITERIOS.map((c) => (
        <div className="criterio" key={c.id}>
          <div>
            <div className="tit criterio-nombre">{c.pregunta}</div>
            <div className="criterio-nivel">
              {c.nombre}
              {v[c.id] ? ` · ${c.niveles[v[c.id] - 1]}` : ''}
            </div>
          </div>
          <div className="estrellas">
            {[1, 2, 3].map((n) => (
              <button key={n} className={`estrella-btn ${v[c.id] >= n ? 'llena' : ''}`} onClick={() => tocar(c.id, n)} aria-label={`${c.nombre}: ${n} de 3`}>
                <Estrella t={50} llena={v[c.id] >= n} />
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="calificar-pie">
        <div className="tit calificar-suma">
          <b key={suma} className="salta">{suma}</b> de 12
        </div>
        <button className="btn" onClick={() => { sfx.punto(); alGuardar(suma, v.originalidad); }}>
          {boton}
        </button>
      </div>
    </div>
  );
}

// Antes de cada parada: "cómo se juega" en tres pasos con dibujo.
// La voz los lee uno por uno y cada paso se ilumina mientras se lee.
export function Presentacion({ etapa, alEmpezar }: { etapa: number; alEmpezar: () => void }) {
  const p = PARADAS[etapa];
  const [leyendo, setLeyendo] = useState(-1);
  const [listo, setListo] = useState(false);

  const leer = () => {
    setListo(false);
    decirSerie(
      [
        { texto: p.dicho, alEmpezar: () => setLeyendo(-1) },
        ...p.pasos.map((x: Paso, i: number) => ({ texto: x.texto, alEmpezar: () => setLeyendo(i) })),
      ],
      () => {
        setLeyendo(-1);
        setListo(true);
      },
    );
  };

  useEffect(() => {
    const id = window.setTimeout(leer, 600);
    return () => clearTimeout(id);
  }, [etapa]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="capa presentacion">
      <div className="tarjeta presentacion-caja">
        <div className="hud-etiqueta">{p.titulo}</div>
        <h1 className="tit presentacion-titulo">{p.sub}</h1>
        <div className="pasos-como">
          {p.pasos.map((x, i) => (
            <button key={i} className={`paso-como ${leyendo === i ? 'leyendo' : ''}`} style={{ animationDelay: `${0.2 + i * 0.15}s` }} onClick={() => { setLeyendo(i); decir(x.texto); }}>
              <span className="paso-como-num">{i + 1}</span>
              <Arte arte={x.arte} t={118} />
              <span className="paso-como-texto">{x.texto}</span>
            </button>
          ))}
        </div>
        <div className="fila">
          <button className="btn blanco chico" onClick={leer}>
            <Icono n="voz" t={24} /> Escuchar otra vez
          </button>
          <button className={`btn grande ${listo ? 'pulso' : ''}`} onClick={() => { callar(); sfx.bien(); alEmpezar(); }}>
            <Icono n="jugar" t={32} /> ¡Empezar!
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
    const id = window.setTimeout(() => decir(VOZ.resultado), 900);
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
