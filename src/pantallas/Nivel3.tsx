// Nivel 3 · Herramientas mágicas: unir cada emoción con una herramienta y justificar
import { useEffect, useState } from 'react';
import { decir, sfx } from '../audio';
import { Cara, Estrella, Icono, Ilustracion } from '../arte';
import { EMOCIONES, EMOS_NIVEL3, HERRAMIENTAS, PARADAS, type Emo } from '../data';
import type { Api } from '../juego';
import { BotonVoz, Flotante, Hud, Presentacion, Punto, Resultado, useArrastre } from '../piezas';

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

  const faltan = EMOS_NIVEL3.filter((e) => puestas[e] === undefined);
  const completo = faltan.length === 0 && !pendiente;
  const instruccion = 'Unan cada emoción con su herramienta mágica y expliquen por qué la eligieron.';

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
    decir(`${EMOCIONES[emo].nombre} con ${h.texto}. ¿Por qué la eligieron?`);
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
      sfx.mal();
    } else {
      sfx.clic();
    }
    setPendiente(null);
    setTurno((t) => (t + 1) % total);
  };

  const tocarCara = (id: string) => {
    const e = id as Emo;
    sfx.emocion(e);
    decir(EMOCIONES[e].nombre);
    setElegida(elegida === e ? null : e);
  };

  const arrastre = useArrastre((id, destino) => intentar(id as Emo, destino), tocarCara, fase === 'juego' && !pendiente);

  const tocarTarjeta = (n: number, texto: string) => {
    if (elegida && !pendiente) intentar(elegida, String(n));
    else decir(texto);
  };

  const hp = pendiente ? HERRAMIENTAS.find((x) => x.n === pendiente.n)! : null;

  return (
    <div className="pantalla nivel3">
      <Hud api={api} etiqueta={`${PARADAS[3].titulo} · ${PARADAS[3].sub}`} turno={fase === 'juego' && !completo ? (pendiente?.equipo ?? turno) : undefined} />

      <div className="barra">
        <BotonVoz texto={instruccion} />
        <p className="barra-texto">{instruccion}</p>
        <div className="espacio" />
        {!completo && (
          <div className="pastilla">
            Turno <Punto e={api.equipos[pendiente?.equipo ?? turno]} i={pendiente?.equipo ?? turno} t={28} /> {api.equipos[pendiente?.equipo ?? turno].nombre}
          </div>
        )}
      </div>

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

      <div className="abajo">
        <div className="tarjeta bandeja corta">
          <div className="bandeja-titulo">
            <div className="tit">{faltan.length ? 'Emociones por ubicar' : '¡Todas en su lugar!'}</div>
          </div>
          <div className="bandeja-caras">
            {faltan.map((e) => (
              <div key={e} className={`suelta ${elegida === e ? 'elegida' : ''} ${arrastre.arr?.id === e ? 'oculta' : ''}`} {...arrastre.props(e)}>
                <Cara emo={e} t={86} />
                <span>{EMOCIONES[e].nombre}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={`tarjeta justificar ${pendiente ? 'activa' : ''}`}>
          {pendiente && hp ? (
            <>
              <div className="justificar-texto">
                <Cara emo={pendiente.emo} t={56} className="flota" />
                <p>
                  {api.equipos[pendiente.equipo].nombre} unió <strong>{EMOCIONES[pendiente.emo].nombre}</strong> con <strong>{hp.texto}</strong>.{' '}
                  {pendiente.sugerida ? '¡Pareja sugerida, +1 punto! ' : 'Es una pareja distinta. '}¿Explicaron bien por qué les ayuda?
                </p>
              </div>
              <div className="fila izquierda">
                <button className="btn verde chico" onClick={() => responder(true)}>
                  <Estrella t={24} /> Sí: +1 de flexibilidad
                </button>
                <button className="btn blanco chico" onClick={() => responder(false)}>
                  Todavía no
                </button>
              </div>
            </>
          ) : (
            <p className="justificar-vacio">
              Cada pareja sugerida suma 1 punto. Otra pareja también vale si el equipo la justifica bien, y una buena explicación suma 1 punto de flexibilidad.
            </p>
          )}
        </div>
      </div>

      <Flotante arr={arrastre.arr}>{arrastre.arr && <Cara emo={arrastre.arr.id as Emo} t={112} />}</Flotante>

      {fase === 'pres' && <Presentacion etapa={3} caras={['ira', 'calma', 'alegria']} alEmpezar={() => setFase('juego')} />}
      {fase === 'fin' && <Resultado api={api} cols={['n3']} />}
    </div>
  );
}
