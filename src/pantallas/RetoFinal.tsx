// Reto final · Teatro de las emociones
// Preparan la historia, cada equipo actúa y el profe pone estrellas.
import { useState } from 'react';
import { decir, sfx } from '../audio';
import { Cara, Icono, Ilustracion } from '../arte';
import { HERRAMIENTAS, PARADAS, TEATRO, TIEMPOS, VOZ, type Emo } from '../data';
import type { Api } from '../juego';
import { Arte, Calificar, Guia, Hud, Presentacion, Punto, Reloj, Resultado, useReloj } from '../piezas';

const PUBLICO: Emo[] = ['alegria', 'calma', 'tristeza', 'miedo'];

export function RetoFinal({ api }: { api: Api }) {
  const [fase, setFase] = useState<'pres' | 'preparar' | 'actuar' | 'calificar' | 'fin'>('pres');
  const [equipo, setEquipo] = useState(0);
  const preparar = useReloj(TIEMPOS.prepararTeatro, () => decir(VOZ.tiempo));
  const actuar = useReloj(TIEMPOS.actuarTeatro, () => decir(VOZ.rfAplauso));
  const e = api.equipos[equipo];
  const cerrado = fase === 'calificar';

  const aEscena = (i: number) => {
    setEquipo(i);
    actuar.reiniciar();
    setFase('actuar');
    sfx.telon();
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
      <Hud api={api} etiqueta={`${PARADAS[3].titulo} · ${PARADAS[3].sub}`} turno={fase === 'actuar' || fase === 'calificar' ? equipo : undefined} />

      {(fase === 'pres' || fase === 'preparar') && (
        <div className="teatro-centro">
          <Guia texto="Elijan una carita y una herramienta. ¡Luego actúen!" voz={VOZ.rfGuia} activa={fase === 'preparar'} />
          <div className="teatro-fila">
            <Reloj r={preparar} etiqueta="para preparar" t={176} />
            <div className="teatro-pasos">
              {TEATRO.map((t, i) => (
                <div className="tarjeta teatro-paso" key={i} style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
                  <Arte arte={t.arte} t={104} />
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
          <button className="btn grande" onClick={() => { preparar.pausar(); aEscena(0); }}>
            <Icono n="jugar" t={32} /> ¡Empieza la función!
          </button>
        </div>
      )}

      {fase === 'actuar' && (
        <div className="teatro-centro" key={equipo}>
          <Guia texto={`¡Al escenario, ${e.nombre}!`} voz={VOZ.rfEscena[equipo]} />
          <div className="teatro-fila">
            <Reloj r={actuar} etiqueta="de función" t={200} />
            <div className="tarjeta teatro-escena">
              <div className="mostrar-equipo" style={{ background: e.color }}>
                <Punto e={e} i={equipo} t={56} />
                <span className="tit">{e.nombre}</span>
              </div>
              {actuar.activo || actuar.resta < TIEMPOS.actuarTeatro ? (
                <button className="btn grande" onClick={() => { actuar.pausar(); sfx.telon(); decir(VOZ.rfAplauso); setFase('calificar'); }}>
                  ¡Terminamos! <Icono n="flecha" t={30} />
                </button>
              ) : (
                <button className="btn grande pulso" onClick={() => { sfx.bien(); actuar.iniciar(); }}>
                  <Icono n="jugar" t={32} /> ¡Acción!
                </button>
              )}
              <p>Los demás equipos son el público.</p>
            </div>
          </div>
        </div>
      )}

      {fase === 'calificar' && (
        <div className="teatro-calificar">
          <Calificar key={equipo} equipo={e} indice={equipo} boton={equipo + 1 < api.equipos.length ? 'Siguiente equipo' : 'Guardar puntos'} alGuardar={guardar} />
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
          etapa={3}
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
