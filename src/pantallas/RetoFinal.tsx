// Reto final · Teatro de las emociones
import { useState } from 'react';
import { decir, sfx } from '../audio';
import { Cara, Icono, Ilustracion } from '../arte';
import { HERRAMIENTAS, PARADAS, TEATRO, TIEMPOS, type Emo } from '../data';
import type { Api } from '../juego';
import { BotonVoz, Calificar, Hud, Presentacion, Punto, Reloj, Resultado, useReloj } from '../piezas';

const RETO = 'Preparen una historia corta. En ella debe aparecer el habitante que inventaron en el Reto 1, que enfrenta una emoción y la maneja con una herramienta mágica.';
const PUBLICO: Emo[] = ['alegria', 'calma', 'tristeza', 'miedo'];

export function RetoFinal({ api }: { api: Api }) {
  const [fase, setFase] = useState<'pres' | 'preparar' | 'actuar' | 'calificar' | 'fin'>('pres');
  const [equipo, setEquipo] = useState(0);
  const preparar = useReloj(TIEMPOS.prepararTeatro, () => decir('¡Se acabó el tiempo! Que empiece la función.'));
  const actuar = useReloj(TIEMPOS.actuarTeatro, () => decir('¡Tiempo! Un aplauso para el equipo.'));
  const e = api.equipos[equipo];
  const cerrado = fase === 'calificar';

  const aEscena = (i: number) => {
    setEquipo(i);
    actuar.reiniciar();
    setFase('actuar');
    sfx.telon();
    decir(`En escena: ${api.equipos[i].nombre}`);
  };

  const guardar = (puntos: number, orig: number) => {
    api.sumar(equipo, 'rf', puntos, orig);
    if (equipo + 1 < api.equipos.length) aEscena(equipo + 1);
    else setFase('fin');
  };

  return (
    <div className={`pantalla teatro ${cerrado ? 'cerrado' : ''}`}>
      <div className="teatro-luz" />
      <div className="teatro-piso" />
      <div className="telon izq" />
      <div className="telon der" />
      <Hud api={api} etiqueta={`${PARADAS[4].titulo} · ${PARADAS[4].sub}`} turno={fase === 'actuar' || fase === 'calificar' ? equipo : undefined} />

      {(fase === 'pres' || fase === 'preparar') && (
        <div className="teatro-centro">
          <h1 className="tit trazo teatro-titulo">Teatro de las emociones</h1>
          <div className="fila">
            <div className="pastilla amarilla">1 · Preparar la historia · 5 minutos</div>
            <div className="pastilla hueca">2 · Actuar · 2 minutos</div>
          </div>
          <div className="teatro-fila">
            <Reloj r={preparar} etiqueta="para preparar" t={190} />
            <div className="tarjeta teatro-lista">
              <h2 className="tit">En su historia debe aparecer:</h2>
              {TEATRO.map((t, i) => (
                <div className="teatro-item" key={i}>
                  {t.arte === 'sorpresa' ? <Cara emo="sorpresa" t={58} /> : <Ilustracion id={t.arte} />}
                  <span>{t.texto}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="teatro-herramientas">
            {HERRAMIENTAS.map((h) => (
              <button key={h.n} className="herramienta-chip" onClick={() => { sfx.pop(h.n); decir(h.texto); }} aria-label={h.texto}>
                <Ilustracion id={`h${h.n}`} />
              </button>
            ))}
          </div>
          <div className="fila">
            <BotonVoz texto={RETO} etiqueta="Escuchar el reto" />
            <button className="btn" onClick={() => { preparar.pausar(); aEscena(0); }}>
              <Icono n="jugar" t={28} /> ¡Empieza la función!
            </button>
          </div>
        </div>
      )}

      {fase === 'actuar' && (
        <div className="teatro-centro escena-viva" key={equipo}>
          <div className="pastilla amarilla">2 · Actuar · 2 minutos</div>
          <h1 className="tit trazo teatro-titulo">
            En escena: {e.nombre}
          </h1>
          <div className="teatro-fila">
            <Reloj r={actuar} etiqueta="de función" t={210} />
            <div className="tarjeta teatro-lista angosta">
              <h2 className="tit">
                <Punto e={e} i={equipo} t={40} /> ¡Luces y acción!
              </h2>
              <p>Toquen el reloj para empezar la función. Los demás equipos son el público.</p>
              <button className="btn" onClick={() => { actuar.pausar(); sfx.telon(); setFase('calificar'); }}>
                Terminó la función <Icono n="flecha" t={26} />
              </button>
            </div>
          </div>
        </div>
      )}

      {fase === 'calificar' && (
        <div className="teatro-calificar">
          <Calificar key={equipo} equipo={e} indice={equipo} boton={equipo + 1 < api.equipos.length ? 'Guardar y seguir' : 'Guardar puntos'} alGuardar={guardar} />
        </div>
      )}

      {!cerrado && (
        <div className="publico" aria-hidden="true">
          {PUBLICO.map((p, i) => (
            <Cara key={p} emo={p} t={i === 0 || i === 3 ? 104 : 88} className="flota" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </div>
      )}

      {fase === 'pres' && (
        <Presentacion
          etapa={4}
          caras={['alegria', 'sorpresa', 'calma']}
          alEmpezar={() => {
            setFase('preparar');
            preparar.iniciar();
          }}
        />
      )}
      {fase === 'fin' && <Resultado api={api} cols={['rf']} boton="Ver el final" />}
    </div>
  );
}
