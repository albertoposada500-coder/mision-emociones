// Nivel 2 · ¿Qué harías tú?
// La voz lee la historia y cada opción; luego cada equipo toca su respuesta
// y el juego muestra solo cuál era la mejor idea. Al final, la opción D inventada.
import { useEffect, useRef, useState } from 'react';
import { callar, decir, decirSerie, sfx } from '../audio';
import { Cara, Estrella, Icono } from '../arte';
import { EMOCIONES, LETRAS, PARADAS, PREGUNTAS, PUNTOS_OPCION_D, VOZ, leerOpcion } from '../data';
import type { Api } from '../juego';
import { Guia, Hud, Presentacion, Punto, Resultado } from '../piezas';

const COLORES = ['#5CCBFF', '#7ADB6B', '#FF8FB1'];

export function Nivel2({ api }: { api: Api }) {
  const n = api.equipos.length;
  const [fase, setFase] = useState<'pres' | 'pregunta' | 'opcionD' | 'fin'>('pres');
  const [num, setNum] = useState(0);
  const [etapa, setEtapa] = useState<'leer' | 'elegir' | 'espera' | 'revelada'>('leer');
  const [visibles, setVisibles] = useState(0); // opciones que ya se leyeron
  const [leyendo, setLeyendo] = useState<number | null>(null); // -1 la historia, 0 a 2 una opción
  const [marcas, setMarcas] = useState<(number | null)[]>(Array(n).fill(null));
  const [marca, setMarca] = useState(0); // equipo que responde
  const [extra, setExtra] = useState<boolean[]>(Array(n).fill(false));
  const pendiente = useRef<number | null>(null);

  const p = PREGUNTAS[num];
  const emo = EMOCIONES[p.emo];

  useEffect(() => () => { if (pendiente.current) clearTimeout(pendiente.current); }, []);

  // Lee la historia y luego cada opción, mostrándolas una por una.
  const leer = (alFinal?: () => void) => {
    decirSerie(
      [
        { texto: p.texto, alEmpezar: () => setLeyendo(-1) },
        ...p.opciones.map((o, i) => ({
          texto: leerOpcion(i, o),
          alEmpezar: () => {
            setVisibles((v) => Math.max(v, i + 1));
            setLeyendo(i);
            sfx.pop(i + 2);
          },
        })),
      ],
      () => {
        setLeyendo(null);
        alFinal?.();
      },
    );
  };

  const pedirRespuesta = (equipo: number) => {
    setEtapa('elegir');
    setMarca(equipo);
    decir(VOZ.n2Elegir[equipo]);
  };

  useEffect(() => {
    if (fase !== 'pregunta') return;
    const id = window.setTimeout(() => leer(() => pedirRespuesta(0)), 700);
    return () => clearTimeout(id);
  }, [fase, num]); // eslint-disable-line react-hooks/exhaustive-deps

  const revelar = (finales: (number | null)[]) => {
    setEtapa('revelada');
    let alguno = false;
    finales.forEach((m, i) => {
      if (m === p.correcta) {
        api.sumar(i, 'n2', 1);
        alguno = true;
      }
    });
    if (alguno) sfx.bien();
    else sfx.mal();
    decirSerie([{ texto: VOZ.n2Mejor }, { texto: leerOpcion(p.correcta, p.opciones[p.correcta]) }]);
  };

  const tocarOpcion = (op: number) => {
    if (etapa === 'espera') return;
    if (etapa === 'revelada') {
      decir(leerOpcion(op, p.opciones[op]));
      return;
    }
    if (etapa === 'leer') {
      // si tocan antes de que termine la lectura, se pasa a responder
      callar();
      setLeyendo(null);
      setVisibles(3);
    }
    sfx.pop(op + 2);
    const nuevas = marcas.map((m, i) => (i === marca ? op : m));
    setMarcas(nuevas);
    const libre = nuevas.findIndex((m) => m === null);
    if (libre === -1) {
      setEtapa('espera');
      callar();
      pendiente.current = window.setTimeout(() => revelar(nuevas), 1000);
    } else {
      pedirRespuesta(libre);
    }
  };

  const saltar = () => {
    sfx.clic();
    setLeyendo(null);
    setVisibles(3);
    pedirRespuesta(0);
  };

  const borrar = () => {
    sfx.soltar();
    setMarcas(Array(n).fill(null));
    pedirRespuesta(0);
  };

  const siguiente = () => {
    sfx.clic();
    callar();
    if (num + 1 < PREGUNTAS.length) {
      setNum(num + 1);
      setMarcas(Array(n).fill(null));
      setMarca(0);
      setVisibles(0);
      setLeyendo(null);
      setEtapa('leer');
    } else {
      setFase('opcionD');
    }
  };

  const guardarD = () => {
    extra.forEach((x, i) => x && api.sumar(i, 'd', PUNTOS_OPCION_D));
    sfx.punto();
    setFase('fin');
  };

  const respondiendo = etapa === 'elegir';
  const fin = etapa === 'revelada';
  const textoGuia =
    etapa === 'leer'
      ? VOZ.n2Escuchar
      : etapa === 'elegir'
        ? `${api.equipos[marca].nombre}: toquen su respuesta.`
        : etapa === 'espera'
          ? '¿Cuál será la mejor idea?'
          : `¡La mejor idea es la ${LETRAS[p.correcta]}!`;

  return (
    <div className="pantalla nivel2" style={{ background: fase === 'opcionD' ? '#FFF1C2' : emo.fondo }}>
      <Hud api={api} etiqueta={`${PARADAS[1].titulo} · ${PARADAS[1].sub}`} turno={fase === 'pregunta' && respondiendo ? marca : undefined} />

      {fase !== 'opcionD' && (
        <>
          <Guia texto={textoGuia} voz="" cara={p.emo} alTocar={() => leer()}>
            <div className="pasos">
              {PREGUNTAS.map((q, i) => (
                <span key={i} className={`paso ${i === num ? 'actual' : i < num ? 'hecho' : ''}`} style={i === num ? { background: EMOCIONES[q.emo].color } : undefined}>
                  {i + 1}
                </span>
              ))}
            </div>
          </Guia>

          <div className="pregunta" key={num}>
            <div className="pregunta-lado">
              <div className="pregunta-cara">
                <div className="pregunta-halo" style={{ background: emo.color }} />
                <button className="cara-btn" onClick={() => { sfx.emocion(p.emo); decir(emo.dicho); }} aria-label={emo.nombre}>
                  <Cara emo={p.emo} t={230} className={`animo-${p.emo}`} />
                </button>
              </div>
              <div className="pastilla pregunta-quien">{p.quien}</div>
            </div>

            <div className="pregunta-cuerpo">
              <button className={`tarjeta pregunta-caja ${leyendo === -1 ? 'leyendo' : ''}`} onClick={() => leer()} aria-label="Escuchar otra vez la historia">
                <span>{p.texto}</span>
                <span className="redondo amarillo"><Icono n="voz" t={26} /></span>
              </button>

              {p.opciones.map((texto, i) => {
                const oculta = i >= visibles;
                return (
                  <button
                    key={i}
                    className={`tarjeta opcion ${oculta ? 'oculta' : ''} ${leyendo === i ? 'leyendo' : ''} ${respondiendo ? 'elegible' : ''} ${fin ? (i === p.correcta ? 'correcta' : 'apagada') : ''}`}
                    onClick={() => tocarOpcion(i)}
                    disabled={oculta}
                  >
                    <span className="opcion-letra" style={{ background: COLORES[i] }}>{LETRAS[i]}</span>
                    <span className="opcion-texto">{texto}</span>
                    <span className="opcion-marcas">
                      {marcas.map((m, k) => (m === i ? <Punto key={k} e={api.equipos[k]} i={k} t={38} /> : null))}
                      {fin && i === p.correcta && <span className="opcion-bien"><Icono n="bien" t={26} grosor={4} /></span>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pregunta-pie">
            {fin ? (
              <button className="btn grande pulso" onClick={siguiente}>
                {num + 1 < PREGUNTAS.length ? 'Siguiente historia' : '¡Ahora inventen la suya!'} <Icono n="flecha" t={30} />
              </button>
            ) : (
              <div className="turno-grande" style={{ background: api.equipos[marca].color }} key={`${marca}-${etapa}`}>
                <Punto e={api.equipos[marca]} i={marca} t={52} />
                <span className="tit">{etapa === 'leer' ? 'Escuchen con atención…' : etapa === 'espera' ? '¿Cuál será la mejor idea?' : `${api.equipos[marca].nombre}: ¿cuál eligen?`}</span>
                {etapa === 'elegir' && marcas.some((m) => m !== null) && (
                  <button className="btn blanco chico" onClick={borrar}>
                    Borrar
                  </button>
                )}
                {etapa === 'leer' && (
                  <button className="btn blanco chico" onClick={saltar}>
                    Saltar
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {fase === 'opcionD' && (
        <>
          <Guia texto="¡Inventen su propia idea! Elijan un personaje y cuenten otra solución." voz={VOZ.dGuia} />
          <div className="opcion-d">
            <div className="opcion-d-situaciones">
              {PREGUNTAS.map((q, i) => (
                <button key={i} className="tarjeta situacion-chip" style={{ animationDelay: `${i * 0.07}s` }} onClick={() => { sfx.emocion(q.emo); decir(q.texto); }}>
                  <Cara emo={q.emo} t={84} />
                  <span>{q.quien}</span>
                </button>
              ))}
            </div>
            <div className="tarjeta opcion-d-caja">
              <p className="opcion-d-regla">
                <Estrella t={34} /> Profe: toque la estrella de cada equipo con una idea segura, respetuosa y original.
              </p>
              <div className="opcion-d-equipos">
                {api.equipos.map((e, i) => (
                  <button
                    key={i}
                    className={`extra ${extra[i] ? 'activo' : ''}`}
                    aria-pressed={extra[i]}
                    aria-label={`Estrella para ${e.nombre}`}
                    onClick={() => {
                      if (extra[i]) sfx.soltar();
                      else sfx.estrella(3);
                      setExtra(extra.map((x, k) => (k === i ? !x : x)));
                    }}
                  >
                    <Punto e={e} i={i} t={40} />
                    <span>{e.nombre}</span>
                    <Estrella t={40} llena={extra[i]} />
                    <b>{extra[i] ? `+${PUNTOS_OPCION_D}` : ''}</b>
                  </button>
                ))}
              </div>
              <button className="btn" onClick={guardarD}>
                Guardar puntos <Icono n="flecha" t={26} />
              </button>
            </div>
          </div>
        </>
      )}

      {fase === 'pres' && <Presentacion etapa={1} alEmpezar={() => setFase('pregunta')} />}
      {fase === 'fin' && <Resultado api={api} cols={['n2', 'd']} />}
    </div>
  );
}
