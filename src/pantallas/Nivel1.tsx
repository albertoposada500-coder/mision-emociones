// Nivel 1 · Conoce a los habitantes: relacionar cada emoción con su situación
import { useEffect, useState } from 'react';
import { decir, sfx } from '../audio';
import { Cara, Icono, Ilustracion } from '../arte';
import { EMOCIONES, ORDEN_EMOS, PARADAS, SITUACIONES, TIEMPOS, type Emo } from '../data';
import { mmss, type Api } from '../juego';
import { BotonVoz, Flotante, Hud, Presentacion, Punto, Resultado, useArrastre, useReloj } from '../piezas';

export function Nivel1({ api }: { api: Api }) {
  const n = api.equipos.length;
  const [fase, setFase] = useState<'pres' | 'juego' | 'fin'>('pres');
  const [puestas, setPuestas] = useState<Record<string, Emo>>({}); // letra → emoción
  const [turno, setTurno] = useState(0);
  const [elegida, setElegida] = useState<Emo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [acierto, setAcierto] = useState<string | null>(null);
  const [resuelto, setResuelto] = useState(false);
  const reloj = useReloj(TIEMPOS.nivel1, () => decir('¡Se acabó el tiempo!'));

  const faltan = ORDEN_EMOS.filter((e) => !Object.values(puestas).includes(e));
  const completo = faltan.length === 0;
  const instruccion = 'Arrastren cada emoción a la situación que la provoca.';

  useEffect(() => {
    if (completo && !resuelto && fase === 'juego') {
      reloj.pausar();
      const id = window.setTimeout(() => setFase('fin'), 1500);
      return () => clearTimeout(id);
    }
  }, [completo, resuelto, fase]); // eslint-disable-line react-hooks/exhaustive-deps

  const intentar = (emo: Emo, letra: string | null) => {
    setElegida(null);
    if (!letra || puestas[letra] || resuelto) {
      sfx.soltar();
      return;
    }
    const s = SITUACIONES.find((x) => x.letra === letra)!;
    if (s.emo === emo) {
      setPuestas({ ...puestas, [letra]: emo });
      api.sumar(turno, 'n1', 1);
      sfx.bien();
      setAcierto(letra);
      window.setTimeout(() => setAcierto(null), 900);
    } else {
      sfx.mal();
      setError(letra);
      window.setTimeout(() => setError(null), 600);
    }
    setTurno((t) => (t + 1) % n);
  };

  const tocarCara = (id: string) => {
    const e = id as Emo;
    sfx.emocion(e);
    decir(EMOCIONES[e].nombre);
    setElegida(elegida === e ? null : e);
  };

  const arrastre = useArrastre((id, destino) => intentar(id as Emo, destino), tocarCara, fase === 'juego' && !resuelto);

  const tocarTarjeta = (letra: string, texto: string) => {
    if (elegida && !puestas[letra]) intentar(elegida, letra);
    else decir(texto);
  };

  const verSoluciones = () => {
    sfx.punto();
    reloj.pausar();
    setElegida(null);
    setResuelto(true);
    setPuestas(Object.fromEntries(SITUACIONES.map((s) => [s.letra, s.emo])));
  };

  return (
    <div className="pantalla nivel1">
      <Hud api={api} etiqueta={`${PARADAS[0].titulo} · ${PARADAS[0].sub}`} turno={fase === 'juego' && !resuelto ? turno : undefined} />

      <div className="barra">
        <BotonVoz texto={instruccion} />
        <p className="barra-texto">{instruccion}</p>
        <div className="espacio" />
        {!resuelto && !completo && (
          <div className="pastilla">
            Turno <Punto e={api.equipos[turno]} i={turno} t={28} /> {api.equipos[turno].nombre}
          </div>
        )}
        <button className={`pastilla reloj-pastilla ${reloj.resta <= 10 ? 'apuro' : ''}`} onClick={reloj.alternar} aria-label="Pausar o seguir el reloj">
          <Icono n={reloj.activo ? 'reloj' : 'pausa'} t={26} /> {reloj.resta === 0 ? '¡Tiempo!' : mmss(reloj.resta)}
        </button>
      </div>

      <div className="fichas siete">
        {SITUACIONES.map((s, i) => {
          const emo = puestas[s.letra];
          return (
            <button
              key={s.letra}
              className={`tarjeta ficha ${error === s.letra ? 'tiembla' : ''} ${acierto === s.letra ? 'celebra' : ''} ${elegida && !emo ? 'lista' : ''}`}
              style={{ animationDelay: `${i * 0.06}s` }}
              data-destino={emo ? undefined : s.letra}
              onClick={() => tocarTarjeta(s.letra, s.texto)}
            >
              <span className="ficha-letra">{s.letra}</span>
              <Ilustracion id={`s${s.letra}`} />
              <span className="ficha-texto">{s.texto}</span>
              {emo ? (
                <span className="ranura llena">
                  <Cara emo={emo} t={76} className="aparece" />
                  <span className="ranura-bien"><Icono n="bien" t={18} grosor={4} /></span>
                </span>
              ) : (
                <span className="ranura">?</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="tarjeta bandeja">
        <div className="bandeja-titulo">
          <div className="tit">{completo ? '¡Todas en su lugar!' : 'Emociones por ubicar'}</div>
          <div>{completo ? 'Así se relacionan' : `Faltan ${faltan.length} de 7`}</div>
          {!completo && (
            <button className={`btn blanco chico ${reloj.resta === 0 ? 'pulso' : ''}`} onClick={verSoluciones}>
              Ver soluciones
            </button>
          )}
        </div>
        <div className="bandeja-caras">
          {faltan.map((e) => (
            <div key={e} className={`suelta ${elegida === e ? 'elegida' : ''} ${arrastre.arr?.id === e ? 'oculta' : ''}`} {...arrastre.props(e)}>
              <Cara emo={e} t={100} />
              <span>{EMOCIONES[e].nombre}</span>
            </div>
          ))}
        </div>
        {resuelto && (
          <button className="btn pulso" onClick={() => { sfx.clic(); setFase('fin'); }}>
            Continuar <Icono n="flecha" t={26} />
          </button>
        )}
      </div>

      <Flotante arr={arrastre.arr}>{arrastre.arr && <Cara emo={arrastre.arr.id as Emo} t={124} />}</Flotante>

      {fase === 'pres' && (
        <Presentacion
          etapa={0}
          caras={['alegria', 'miedo', 'sorpresa']}
          alEmpezar={() => {
            setFase('juego');
            reloj.iniciar();
          }}
        />
      )}
      {fase === 'fin' && <Resultado api={api} cols={['n1']} />}
    </div>
  );
}
