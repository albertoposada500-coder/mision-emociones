// Reto creativo 1 · Inventa un habitante
import { useState } from 'react';
import { decir, sfx } from '../audio';
import { Icono, Ilustracion } from '../arte';
import { PARADAS, PISTAS_RETO1, TIEMPOS } from '../data';
import type { Api } from '../juego';
import { BotonVoz, Calificar, Hud, Presentacion, Punto, Reloj, Resultado, useReloj } from '../piezas';

const RETO = 'Inventen un nuevo habitante de Emocionlandia. Decidan su nombre, la emoción que siente, su forma, color y gesto, y su poder creativo.';

export function Reto1({ api }: { api: Api }) {
  const [fase, setFase] = useState<'pres' | 'crear' | 'calificar' | 'fin'>('pres');
  const [equipo, setEquipo] = useState(0);
  const crear = useReloj(TIEMPOS.reto1, () => decir('¡Se acabó el tiempo! Vamos a presentar a los habitantes.'));
  const presentar = useReloj(TIEMPOS.presentarHabitante, () => decir('¡Tiempo!'));
  const e = api.equipos[equipo];

  const guardar = (puntos: number, orig: number) => {
    api.sumar(equipo, 'r1', puntos, orig);
    presentar.reiniciar();
    if (equipo + 1 < api.equipos.length) setEquipo(equipo + 1);
    else setFase('fin');
  };

  return (
    <div className="pantalla reto1">
      <div className="mancha m1" />
      <Hud api={api} etiqueta={`${PARADAS[1].titulo} · ${PARADAS[1].sub}`} turno={fase === 'calificar' ? equipo : undefined} />

      <div className="dos-columnas">
        <div className="columna">
          {fase === 'calificar' ? (
            <div className="reto-cabeza">
              <Reloj r={presentar} etiqueta="para presentar" />
              <div className="reto-cabeza-texto">
                <h1 className="tit">
                  Presenta: <Punto e={e} i={equipo} t={42} /> {e.nombre}
                </h1>
                <p>Muestren su habitante a los demás equipos en 1 minuto. Toquen el reloj para empezar.</p>
              </div>
            </div>
          ) : (
            <div className="reto-cabeza">
              <Reloj r={crear} etiqueta="de 5 minutos" />
              <div className="reto-cabeza-texto">
                <h1 className="tit">Inventen un nuevo habitante de Emocionlandia</h1>
                <BotonVoz texto={RETO} etiqueta="Escuchar el reto" />
              </div>
            </div>
          )}

          <div className="pistas">
            {PISTAS_RETO1.map((p, i) => (
              <button className="tarjeta pista" key={i} style={{ animationDelay: `${i * 0.08}s` }} onClick={() => { sfx.pop(i); decir(`${p.titulo}. ${p.pista}`); }}>
                <span className="pista-num" style={{ background: p.color }}>{i + 1}</span>
                <span>
                  <span className="tit pista-titulo">{p.titulo}</span>
                  <span className="pista-ayuda">{p.pista}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="reto-nota">
            <Ilustracion id="h3" />
            <p>Dibújenlo en su hoja y preséntenlo a los demás equipos en 1 minuto.</p>
          </div>
        </div>

        {fase === 'calificar' ? (
          <Calificar key={equipo} equipo={e} indice={equipo} boton={equipo + 1 < api.equipos.length ? 'Guardar y seguir' : 'Guardar puntos'} alGuardar={guardar} />
        ) : (
          <div className="tarjeta reto-lado">
            <h2 className="tit">Cuando terminen de dibujar</h2>
            <p>Cada equipo presenta su habitante y el moderador lo califica con estrellas en fluidez, flexibilidad, originalidad y elaboración.</p>
            <div className="reto-lado-equipos">
              {api.equipos.map((x, i) => (
                <span className="pastilla" key={i}>
                  <Punto e={x} i={i} t={30} /> {x.nombre}
                </span>
              ))}
            </div>
            <button className="btn" onClick={() => { sfx.bien(); crear.pausar(); setFase('calificar'); }}>
              ¡Ya terminamos! <Icono n="flecha" t={26} />
            </button>
          </div>
        )}
      </div>

      {fase === 'pres' && (
        <Presentacion
          etapa={1}
          caras={['sorpresa', 'alegria', 'calma']}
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
