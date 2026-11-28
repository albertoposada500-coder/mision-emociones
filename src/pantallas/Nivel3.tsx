// Nivel 3 · Herramientas mágicas: unir cada emoción con una herramienta y justificar
import { useEffect, useState } from 'react';
import { decir, sfx } from '../audio';
import { Cara, Estrella, Icono, Ilustracion } from '../arte';
import { EMOCIONES, EMOS_NIVEL3, HERRAMIENTAS, PARADAS, VOZ, type Emo } from '../data';
import type { Api } from '../juego';
import { Flotante, Guia, Hud, ManoDemo, Presentacion, Punto, Resultado, useArrastre } from '../piezas';

interface Pendiente {
  emo: Emo;
  n: number;
  equipo: number;
  sugerida: boolean;
}

export function Nivel3({ api }: { api: Api }) {
  const total = api.equipos.length;
  const [fase, setFase] = useState<'pres' | 'juego' | 'fin'>('pres');
  const [puestas, setPuestas] = useState<Partial<Record<Emo, number>>>({}); // emoción → número de herramienta
  const [turno, setTurno] = useState(1 % total); // empieza un equipo distinto al del Nivel 1
  const [elegida, setElegida] = useState<Emo | null>(null);
  const [pendiente, setPendiente] = useState<Pendiente | null>(null);
  const [acierto, setAcierto] = useState<number | null>(null);
  const [tocado, setTocado] = useState(false);

  const faltan = EMOS_NIVEL3.filter((e) => puestas[e] === undefined);
  const completo = faltan.length === 0 && !pendiente;

  useEffect(() => {
    if (completo && fase === 'juego') {
      const id = window.setTimeout(() => setFase('fin'), 1300);
      return () => clearTimeout(id);
    }
  }, [completo, fase]);

  const intentar = (emo: Emo, destino: string | null) => {
    setElegida(null);
    if (!destino || pendiente) {
      sfx.soltar();
      return;
    }
    const n = Number(destino);
    const h = HERRAMIENTAS.find((x) => x.n === n)!;
    const sugerida = h.emo === emo;
    setPuestas({ ...puestas, [emo]: n });
    setPendiente({ emo, n, equipo: turno, sugerida });
    if (sugerida) {
      api.sumar(turno, 'n3', 1);
      sfx.bien();
      setAcierto(n);
      window.setTimeout(() => setAcierto(null), 900);
    } else {
      sfx.pop(3);
    }
    decir(sugerida ? VOZ.n3Porque : VOZ.n3Otra);
  };

  const responder = (bien: boolean) => {
    if (!pendiente) return;
    if (bien) {
      api.sumar(pendiente.equipo, 'n3', 1); // punto de flexibilidad por justificar bien
      sfx.estrella(3);
    } else if (!pendiente.sugerida) {
      // Pareja distinta sin buena justificación: la emoción vuelve a la bandeja
      const { [pendiente.emo]: _fuera, ...resto } = puestas;
      setPuestas(resto);
      sfx.soltar();
      decir(VOZ.n3Volver);
    } else {
      sfx.clic();
    }
    setPendiente(null);
    setTurno((t) => (t + 1) % total);
  };

  const tocarCara = (id: string) => {
    setTocado(true);
    const e = id as Emo;
    sfx.emocion(e);
    decir(EMOCIONES[e].dicho);
    setElegida(elegida === e ? null : e);
  };

  const arrastre = useArrastre(
    (id, destino) => {
      setTocado(true);
      intentar(id as Emo, destino);
    },
    tocarCara,
    fase === 'juego' && !pendiente,
  );

  const tocarTarjeta = (n: number, texto: string) => {
    if (elegida && !pendiente) intentar(elegida, String(n));
    else decir(texto);
  };

  const hp = pendiente ? HERRAMIENTAS.find((x) => x.n === pendiente.n)! : null;

  return (
    <div className="pantalla nivel3">
      <Hud api={api} etiqueta={`${PARADAS[3].titulo} · ${PARADAS[3].sub}`} turno={fase === 'juego' && !completo ? (pendiente?.equipo ?? turno) : undefined} />

      <Guia texto={VOZ.n3Guia} activa={fase === 'juego'}>
        {!completo && (
          <div className="pastilla turno-pastilla">
            Turno <Punto e={api.equipos[pendiente?.equipo ?? turno]} i={pendiente?.equipo ?? turno} t={30} /> {api.equipos[pendiente?.equipo ?? turno].nombre}
          </div>
        )}
      </Guia>

      <div className="fichas cinco">
        {HERRAMIENTAS.map((h, i) => {
          const aqui = EMOS_NIVEL3.filter((e) => puestas[e] === h.n);
          return (
            <button
              key={h.n}
              className={`tarjeta ficha ancha ${acierto === h.n ? 'celebra' : ''} ${elegida && !pendiente ? 'lista' : ''}`}
              style={{ animationDelay: `${i * 0.07}s` }}
              data-destino={h.n}
              onClick={() => tocarTarjeta(h.n, h.texto)}
            >
              <span className="ficha-letra morada">{h.n}</span>
              <Ilustracion id={`h${h.n}`} />
              <span className="ficha-texto corto">{h.texto}</span>
              <span className="ranura-fila">
                {aqui.length === 0 && <span className="ranura">?</span>}
                {aqui.map((e) => {
                  const enEspera = pendiente?.emo === e;
                  return (
                    <span className={`ranura llena ${enEspera ? 'espera' : ''}`} key={e}>
                      <Cara emo={e} t={aqui.length > 1 ? 62 : 76} className="aparece" />
                      {!enEspera && <span className="ranura-bien"><Icono n="bien" t={18} grosor={4} /></span>}
                    </span>
                  );
                })}
              </span>
            </button>
          );
        })}
      </div>

      <div className="tarjeta bandeja baja">
        <div className="bandeja-titulo">
          <div className="tit">{faltan.length ? 'Emociones por ubicar' : '¡Todas en su lugar!'}</div>
          {faltan.length > 0 && <div>Faltan {faltan.length} de 5</div>}
        </div>
        <div className="bandeja-caras">
          {faltan.map((e) => (
            <div key={e} className={`suelta ${elegida === e ? 'elegida' : ''} ${arrastre.arr?.id === e ? 'oculta' : ''}`} {...arrastre.props(e)}>
              <Cara emo={e} t={96} />
              <span>{EMOCIONES[e].nombre}</span>
            </div>
          ))}
        </div>
      </div>

      {pendiente && hp && (
        <div className="capa porque-capa">
          <div className="tarjeta porque">
            <div className="porque-pareja">
              <div className="porque-lado">
                <Cara emo={pendiente.emo} t={130} className="flota" />
                <span>{EMOCIONES[pendiente.emo].nombre}</span>
              </div>
              <span className="porque-mas"><Icono n="mas" t={40} grosor={4} /></span>
              <div className="porque-lado">
                <Ilustracion id={`h${hp.n}`} style={{ width: 130 }} />
                <span>{hp.texto}</span>
              </div>
            </div>
            <div className="pastilla amarilla porque-aviso">
              <Punto e={api.equipos[pendiente.equipo]} i={pendiente.equipo} t={30} />
              {pendiente.sugerida ? '¡Buena pareja! +1 punto' : '¡Es otra idea!'}
            </div>
            <h2 className="tit">¿Por qué le ayuda?</h2>
            <p>Cuéntenlo a todos. El profe decide.</p>
            <div className="fila">
              <button className="btn verde" onClick={() => responder(true)}>
                <Estrella t={30} /> ¡Buena explicación! +1
              </button>
              <button className="btn blanco" onClick={() => responder(false)}>
                {pendiente.sugerida ? 'Seguir' : 'Probar con otra'}
              </button>
            </div>
          </div>
        </div>
      )}

      {fase === 'juego' && !tocado && !arrastre.arr && !pendiente && <ManoDemo desde={[429, 568]} hasta={[603, 391]} cara="ira" />}
      <Flotante arr={arrastre.arr}>{arrastre.arr && <Cara emo={arrastre.arr.id as Emo} t={112} />}</Flotante>

      {fase === 'pres' && <Presentacion etapa={3} alEmpezar={() => setFase('juego')} />}
      {fase === 'fin' && <Resultado api={api} cols={['n3']} />}
    </div>
  );
}
