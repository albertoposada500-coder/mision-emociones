// Nivel 2 · ¿Qué harías tú?: seis situaciones y la opción D inventada
import { useEffect, useState } from 'react';
import { decir, sfx } from '../audio';
import { Cara, Estrella, Icono } from '../arte';
import { EMOCIONES, OPCION_D, PARADAS, PREGUNTAS } from '../data';
import type { Api } from '../juego';
import { Hud, Presentacion, Punto, Resultado, useAjustes } from '../piezas';

const LETRAS = ['A', 'B', 'C'];
const COLORES = ['#5CCBFF', '#7ADB6B', '#FF8FB1'];

export function Nivel2({ api }: { api: Api }) {
  const n = api.equipos.length;
  const [fase, setFase] = useState<'pres' | 'pregunta' | 'opcionD' | 'fin'>('pres');
  const [num, setNum] = useState(0);
  const [marcas, setMarcas] = useState<(number | null)[]>(Array(n).fill(null)); // opción de cada equipo
  const [marca, setMarca] = useState(0); // equipo que está marcando
  const [revelada, setRevelada] = useState(false);
  const [extra, setExtra] = useState<boolean[]>(Array(n).fill(false)); // equipos que ganan la opción D
  const ajustes = useAjustes();

  const p = PREGUNTAS[num];
  const emo = EMOCIONES[p.emo];
  const lectura = `${p.texto} Opción A: ${p.opciones[0]} Opción B: ${p.opciones[1]} Opción C: ${p.opciones[2]}`;
  const todos = marcas.every((m) => m !== null);

  // La voz lee cada situación al aparecer
  useEffect(() => {
    if (fase !== 'pregunta') return;
    const id = window.setTimeout(() => decir(lectura), 700);
    return () => clearTimeout(id);
  }, [fase, num]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (fase !== 'opcionD') return;
    const id = window.setTimeout(() => decir(`${OPCION_D.titulo} ${OPCION_D.texto} ${OPCION_D.regla}`), 600);
    return () => clearTimeout(id);
  }, [fase]);

  const marcar = (op: number) => {
    if (revelada) return;
    sfx.pop(op + 2);
    const nuevas = marcas.map((m, i) => (i === marca ? op : m));
    setMarcas(nuevas);
    const libre = nuevas.findIndex((m) => m === null);
    setMarca(libre === -1 ? marca : libre);
  };

  const revelar = () => {
    setRevelada(true);
    let alguno = false;
    marcas.forEach((m, i) => {
      if (m === p.correcta) {
        api.sumar(i, 'n2', 1);
        alguno = true;
      }
    });
    if (alguno) sfx.bien();
    else sfx.mal();
    decir(`La mejor opción es la ${LETRAS[p.correcta]}. ${p.opciones[p.correcta]}`);
  };

  const siguiente = () => {
    sfx.clic();
    if (num + 1 < PREGUNTAS.length) {
      setNum(num + 1);
      setMarcas(Array(n).fill(null));
      setMarca(0);
      setRevelada(false);
    } else {
      setFase('opcionD');
    }
  };

  const guardarD = () => {
    extra.forEach((x, i) => x && api.sumar(i, 'd', OPCION_D.puntos));
    sfx.punto();
    setFase('fin');
  };

  return (
    <div className="pantalla nivel2" style={{ background: fase === 'opcionD' ? '#FFF1C2' : emo.fondo }}>
      <Hud api={api} etiqueta={`${PARADAS[2].titulo} · ${PARADAS[2].sub}`} turno={fase === 'pregunta' && !revelada ? marca : undefined} />

      {fase !== 'opcionD' && (
        <div className="dos-columnas" key={num}>
          <div className="pregunta-lado">
            <div className="pasos">
              {PREGUNTAS.map((q, i) => (
                <span key={i} className={`paso ${i === num ? 'actual' : i < num ? 'hecho' : ''}`} style={i === num ? { background: EMOCIONES[q.emo].color } : undefined}>
                  {i + 1}
                </span>
              ))}
            </div>
            <p className="pregunta-cuenta">Pregunta {num + 1} de {PREGUNTAS.length}</p>
            <div className="pregunta-cara">
              <div className="pregunta-halo" style={{ background: emo.color }} />
              <button className="cara-btn" onClick={() => { sfx.emocion(p.emo); decir(emo.nombre); }} aria-label={emo.nombre}>
                <Cara emo={p.emo} t={270} className={`animo-${p.emo}`} />
              </button>
            </div>
            <div className="pastilla pregunta-quien">{p.quien}</div>
          </div>

          <div className="columna pregunta-cuerpo">
            <div className="tarjeta pregunta-caja">
              <p>{p.texto}</p>
              <div className="pregunta-voz">
                <button className="redondo amarillo" onClick={() => decir(lectura)} aria-label="Escuchar de nuevo la situación">
                  <Icono n="voz" t={26} />
                </button>
                <span className={`barras grandes ${ajustes.hablando ? '' : 'quietas'}`} aria-hidden="true"><i /><i /><i /><i /><i /></span>
                <span>{ajustes.hablando ? 'La voz está leyendo…' : 'Toca el botón para escuchar de nuevo'}</span>
              </div>
            </div>

            {p.opciones.map((texto, i) => {
              const estado = !revelada ? '' : i === p.correcta ? 'correcta' : 'apagada';
              return (
                <button key={i} className={`tarjeta opcion ${estado}`} onClick={() => marcar(i)} style={{ animationDelay: `${0.15 + i * 0.1}s` }}>
                  <span className="opcion-letra" style={{ background: COLORES[i] }}>{LETRAS[i]}</span>
                  <span className="opcion-texto">{texto}</span>
                  <span className="opcion-marcas">
                    {marcas.map((m, k) => (m === i ? <Punto key={k} e={api.equipos[k]} i={k} t={36} /> : null))}
                    {revelada && i === p.correcta && <span className="opcion-bien"><Icono n="bien" t={24} grosor={4} /></span>}
                  </span>
                </button>
              );
            })}

            <div className="pregunta-pie">
              {!revelada ? (
                <>
                  <div className="marcando">
                    <span>Marca su opción:</span>
                    {api.equipos.map((e, i) => (
                      <button key={i} className={`marcador ${marca === i ? 'activo' : ''} ${marcas[i] !== null ? 'listo' : ''}`} onClick={() => { sfx.clic(); setMarca(i); }} aria-label={`Marca ${e.nombre}`}>
                        <Punto e={e} i={i} t={38} />
                      </button>
                    ))}
                  </div>
                  <button className={`btn ${todos ? 'pulso' : ''}`} onClick={revelar}>
                    Revelar respuesta
                  </button>
                </>
              ) : (
                <>
                  <p className="pregunta-nota">Cada equipo que eligió la opción {LETRAS[p.correcta]} gana 1 punto.</p>
                  <button className="btn pulso" onClick={siguiente}>
                    {num + 1 < PREGUNTAS.length ? 'Siguiente pregunta' : 'Inventar la opción D'} <Icono n="flecha" t={26} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {fase === 'opcionD' && (
        <div className="opcion-d">
          <div className="opcion-d-cab">
            <span className="opcion-letra grande">D</span>
            <div>
              <h1 className="tit">{OPCION_D.titulo}</h1>
              <p>{OPCION_D.texto}</p>
            </div>
          </div>
          <div className="opcion-d-situaciones">
            {PREGUNTAS.map((q, i) => (
              <button key={i} className="tarjeta situacion-chip" onClick={() => { sfx.emocion(q.emo); decir(q.texto); }}>
                <Cara emo={q.emo} t={62} />
                <span>{q.quien}</span>
              </button>
            ))}
          </div>
          <div className="tarjeta opcion-d-caja">
            <p className="opcion-d-regla">
              <Estrella t={30} /> {OPCION_D.regla} El moderador marca a los equipos que la ganan.
            </p>
            <div className="opcion-d-equipos">
              {api.equipos.map((e, i) => (
                <button key={i} className={`extra ${extra[i] ? 'activo' : ''}`} aria-pressed={extra[i]} onClick={() => { if (extra[i]) sfx.soltar(); else sfx.estrella(3); setExtra(extra.map((x, k) => (k === i ? !x : x))); }}>
                  <Punto e={e} i={i} t={40} />
                  <span>{e.nombre}</span>
                  <b>{extra[i] ? `+${OPCION_D.puntos}` : '0'}</b>
                </button>
              ))}
            </div>
            <button className="btn" onClick={guardarD}>
              Guardar puntos <Icono n="flecha" t={26} />
            </button>
          </div>
        </div>
      )}

      {fase === 'pres' && <Presentacion etapa={2} caras={['ira', 'miedo', 'tristeza']} alEmpezar={() => setFase('pregunta')} />}
      {fase === 'fin' && <Resultado api={api} cols={['n2', 'd']} />}
    </div>
  );
}
