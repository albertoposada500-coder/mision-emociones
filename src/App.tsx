import { useEffect, useLayoutEffect, useState } from 'react';
import { callar, sfx } from './audio';
import { Icono } from './arte';
import { COLS_ETAPA, borrarGuardado, cargar, guardar, nuevoJuego, type Api, type Juego, type Pantalla } from './juego';
import { Tabla } from './piezas';
import { Intro } from './pantallas/Intro';
import { Portada } from './pantallas/Portada';
import { Equipos } from './pantallas/Equipos';
import { Mapa } from './pantallas/Mapa';
import { Nivel1 } from './pantallas/Nivel1';
import { Reto1 } from './pantallas/Reto1';
import { Nivel2 } from './pantallas/Nivel2';
import { Nivel3 } from './pantallas/Nivel3';
import { RetoFinal } from './pantallas/RetoFinal';
import { Cierre } from './pantallas/Cierre';

// Paradas del mapa, en orden
const ETAPAS: Pantalla[] = ['nivel1', 'reto1', 'nivel2', 'nivel3', 'retoFinal'];

// Color de fondo de cada pantalla (también pinta los bordes de la ventana)
const FONDOS: Record<Pantalla, string> = {
  portada: '#8FDBFF',
  equipos: '#EDE7FF',
  mapa: '#A6E8A0',
  nivel1: '#E9E1FF',
  reto1: '#FFE7A0',
  nivel2: '#FFD6D0',
  nivel3: '#CFF3E8',
  retoFinal: '#3A2A7E',
  cierre: '#8FDBFF',
};

export default function App() {
  const [guardado, setGuardado] = useState<Juego | null>(() => cargar());
  const [juego, setJuego] = useState<Juego>(() => nuevoJuego(4));
  const [pantalla, setPantalla] = useState<Pantalla>('portada');
  const [intro, setIntro] = useState(true);
  const [portadaLista, setPortadaLista] = useState(false);
  const [entra, setEntra] = useState(true);
  const [tabla, setTabla] = useState(false);
  const [salir, setSalir] = useState(false);
  const [vuelta, setVuelta] = useState(0);

  // La escena mide 1280 × 720 y se escala para llenar la ventana.
  useLayoutEffect(() => {
    const ajustar = () => {
      const k = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
      document.documentElement.style.setProperty('--k', String(k));
    };
    ajustar();
    window.addEventListener('resize', ajustar);
    window.addEventListener('orientationchange', ajustar);
    return () => {
      window.removeEventListener('resize', ajustar);
      window.removeEventListener('orientationchange', ajustar);
    };
  }, []);

  useEffect(() => {
    document.body.style.background = intro && !portadaLista ? '#5B34D6' : FONDOS[pantalla];
  }, [pantalla, intro, portadaLista]);

  // Guarda la partida para poder continuarla si se recarga la página.
  useEffect(() => {
    if (juego.avance > 0) {
      guardar(juego);
      setGuardado(juego);
    }
  }, [juego]);

  const ir = (p: Pantalla) => {
    callar();
    sfx.whoosh();
    setEntra(false);
    setPantalla(p);
  };

  const etapa = ETAPAS.indexOf(pantalla);

  const jugar = (i: number) => {
    if (i >= ETAPAS.length) {
      ir('cierre');
      return;
    }
    // Al entrar a una parada sus puntos empiezan en cero.
    setJuego((j) => ({
      ...j,
      equipos: j.equipos.map((e) => ({
        ...e,
        puntos: { ...e.puntos, ...Object.fromEntries(COLS_ETAPA[i].map((c) => [c, 0])) },
        orig: i === 1 ? { ...e.orig, r1: 0 } : i === 4 ? { ...e.orig, rf: 0 } : e.orig,
      })),
    }));
    setVuelta((v) => v + 1);
    ir(ETAPAS[i]);
  };

  const api: Api = {
    equipos: juego.equipos,
    avance: juego.avance,
    sumar: (i, col, n, orig = 0) =>
      setJuego((j) => ({
        ...j,
        equipos: j.equipos.map((e, k) =>
          k !== i
            ? e
            : {
                ...e,
                puntos: { ...e.puntos, [col]: e.puntos[col] + n },
                orig: col === 'r1' || col === 'rf' ? { ...e.orig, [col]: e.orig[col] + orig } : e.orig,
              },
        ),
      })),
    terminar: () => {
      setJuego((j) => ({ ...j, avance: Math.max(j.avance, etapa + 1) }));
      ir(etapa === ETAPAS.length - 1 ? 'cierre' : 'mapa');
    },
    irMapa: () => {
      if (pantalla === 'mapa') return;
      sfx.clic();
      if (etapa >= 0) setSalir(true);
      else ir('mapa');
    },
    abrirTabla: () => {
      sfx.clic();
      setTabla(true);
    },
  };

  const empezarDeCero = (cantidad: number, nombres: string[]) => {
    borrarGuardado();
    setGuardado(null);
    setJuego(nuevoJuego(cantidad, nombres));
    ir('mapa');
  };

  let vista = null;
  switch (pantalla) {
    case 'portada':
      vista = (
        <Portada
          entra={entra}
          hayGuardado={(guardado?.avance ?? 0) > 0}
          alEmpezar={() => ir('equipos')}
          alContinuar={() => {
            if (guardado) setJuego(guardado);
            ir('mapa');
          }}
        />
      );
      break;
    case 'equipos':
      vista = <Equipos alVolver={() => ir('portada')} alListo={empezarDeCero} />;
      break;
    case 'mapa':
      vista = <Mapa api={api} alJugar={jugar} />;
      break;
    case 'nivel1':
      vista = <Nivel1 key={vuelta} api={api} />;
      break;
    case 'reto1':
      vista = <Reto1 key={vuelta} api={api} />;
      break;
    case 'nivel2':
      vista = <Nivel2 key={vuelta} api={api} />;
      break;
    case 'nivel3':
      vista = <Nivel3 key={vuelta} api={api} />;
      break;
    case 'retoFinal':
      vista = <RetoFinal key={vuelta} api={api} />;
      break;
    case 'cierre':
      vista = (
        <Cierre
          api={api}
          alRepetir={() => {
            borrarGuardado();
            setGuardado(null);
            setJuego(nuevoJuego(juego.equipos.length));
            ir('portada');
          }}
        />
      );
      break;
  }

  return (
    <div className="marco">
      <div className="escena">
        {(!intro || portadaLista) && vista}
        {intro && <Intro alCubrir={() => setPortadaLista(true)} alFin={() => setIntro(false)} />}
        {tabla && <Tabla equipos={juego.equipos} alCerrar={() => { sfx.clic(); setTabla(false); }} />}
        {salir && (
          <div className="capa">
            <div className="tarjeta salir-caja">
              <h2 className="tit">¿Volver al mapa?</h2>
              <p>Si salen ahora, esta parada empieza de nuevo y sus puntos vuelven a cero.</p>
              <div className="fila">
                <button className="btn" onClick={() => { sfx.clic(); setSalir(false); }}>
                  Seguir jugando
                </button>
                <button className="btn blanco" onClick={() => { setSalir(false); ir('mapa'); }}>
                  Volver al mapa
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="girar">
        <div className="girar-icono">
          <Icono n="girar" t={72} grosor={1.8} />
        </div>
        <p>Gira tu celular para jugar</p>
      </div>
    </div>
  );
}
