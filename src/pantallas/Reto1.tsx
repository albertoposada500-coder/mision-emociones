// Reto creativo 1 · Inventa un habitante
// Una pregunta a la vez; después cada equipo muestra su dibujo y el profe pone estrellas.
import { useState } from 'react';
import { decir, sfx } from '../audio';
import { Cara, Estrella, Icono, Ilustracion } from '../arte';
import { EMOCIONES, ORDEN_EMOS, PARADAS, RETO1_PASOS, TIEMPOS, VOZ } from '../data';
import { mmss, type Api } from '../juego';
import { Calificar, Guia, Hud, Presentacion, Punto, Reloj, Resultado, useReloj } from '../piezas';

export function Reto1({ api }: { api: Api }) {
  const [fase, setFase] = useState<'pres' | 'crear' | 'mostrar' | 'fin'>('pres');
  const [paso, setPaso] = useState(0);
  const [equipo, setEquipo] = useState(0);
  const crear = useReloj(TIEMPOS.reto1, () => decir(VOZ.tiempo));
  const mostrar = useReloj(TIEMPOS.presentarHabitante, () => decir(VOZ.tiempo));
  const e = api.equipos[equipo];
  const p = RETO1_PASOS[paso];
  const ultimo = paso === RETO1_PASOS.length - 1;

  const guardar = (puntos: number, orig: number) => {
    api.sumar(equipo, 'r1', puntos, orig);
    mostrar.reiniciar();
    if (equipo + 1 < api.equipos.length) setEquipo(equipo + 1);
    else setFase('fin');
  };

  return (
    <div className="pantalla reto1">
      <div className="mancha m1" />
      <Hud api={api} etiqueta={`${PARADAS[1].titulo} · ${PARADAS[1].sub}`} turno={fase === 'mostrar' ? equipo : undefined} />

      {fase !== 'mostrar' && (
        <>
          <Guia texto={p.voz} activa={fase === 'crear'}>
            <button className={`pastilla reloj-pastilla ${crear.resta <= 10 ? 'apuro' : ''}`} onClick={crear.alternar} aria-label="Pausar o seguir el reloj">
              <Icono n={crear.activo ? 'reloj' : 'pausa'} t={26} /> {crear.resta === 0 ? '¡Tiempo!' : mmss(crear.resta)}
            </button>
          </Guia>

          <div className="tarjeta paso-grande" key={paso}>
            <div className="paso-grande-num">{paso + 1}</div>
            <h1 className="tit">{p.titulo}</h1>

            <div className="paso-grande-arte">
              {p.arte === 'nombre' && (
                <div className="gafete">
                  <span>Hola, me llamo</span>
                  <b>¿…?</b>
                </div>
              )}
              {p.arte === 'caras' &&
                ORDEN_EMOS.map((emo, i) => (
                  <button key={emo} className="cara-btn" style={{ ['--i' as string]: i }} onClick={() => { sfx.emocion(emo); decir(EMOCIONES[emo].dicho); }} aria-label={EMOCIONES[emo].nombre}>
                    <Cara emo={emo} t={104} />
                    <span>{EMOCIONES[emo].nombre}</span>
                  </button>
                ))}
              {p.arte === 'formas' && (
                <>
                  <i className="forma f1" /><i className="forma f2" /><i className="forma f3" /><i className="forma f4" />
                </>
              )}
              {p.arte === 'poder' && (
                <div className="poder">
                  <Estrella t={190} />
                  <Estrella t={84} color="#FF8FB1" />
                  <Estrella t={66} color="#5CCBFF" />
                  <Estrella t={54} color="#7ADB6B" />
                </div>
              )}
              {p.arte === 'dibujo' && <Ilustracion id="h3" style={{ width: 190, transform: 'rotate(-4deg)' }} />}
            </div>

            <div className="paso-grande-pie">
              <button className="btn blanco" onClick={() => { sfx.clic(); setPaso(paso - 1); }} disabled={paso === 0}>
                Atrás
              </button>
              <div className="bolitas">
                {RETO1_PASOS.map((_, i) => (
                  <i key={i} className={i === paso ? 'actual' : i < paso ? 'hecha' : ''} />
                ))}
              </div>
              {ultimo ? (
                <button className="btn pulso" onClick={() => { sfx.bien(); crear.pausar(); setFase('mostrar'); }}>
                  ¡Ya terminamos! <Icono n="flecha" t={28} />
                </button>
              ) : (
                <button className="btn pulso" onClick={() => { sfx.pop(paso); setPaso(paso + 1); }}>
                  Siguiente <Icono n="flecha" t={28} />
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {fase === 'mostrar' && (
        <>
          <Guia texto={`${e.nombre}: ¡muestren su habitante!`} voz={VOZ.r1Mostrar[equipo]} />
          <div className="dos-columnas">
            <div className="tarjeta mostrar-caja" key={equipo}>
              <div className="mostrar-equipo" style={{ background: e.color }}>
                <Punto e={e} i={equipo} t={64} />
                <span className="tit">{e.nombre}</span>
              </div>
              <div className="fila">
                <Ilustracion id="h3" style={{ width: 150, transform: 'rotate(-4deg)' }} />
                <Reloj r={mostrar} etiqueta="para mostrarlo" t={150} />
              </div>
              <p>Cuenten cómo se llama, qué siente y cuál es su poder.</p>
              <p className="chica">Toquen el reloj para empezar el minuto.</p>
            </div>
            <Calificar key={equipo} equipo={e} indice={equipo} boton={equipo + 1 < api.equipos.length ? 'Siguiente equipo' : 'Guardar puntos'} alGuardar={guardar} />
          </div>
        </>
      )}

      {fase === 'pres' && (
        <Presentacion
          etapa={1}
          alEmpezar={() => {
            setFase('crear');
            crear.iniciar();
          }}
        />
      )}
      {fase === 'fin' && <Resultado api={api} cols={['r1']} />}
    </div>
  );
}
