// Cierre y reflexión: podio, reconocimiento a todos y preguntas en círculo
import { useEffect } from 'react';
import { decir, sfx } from '../audio';
import { Cara, Estrella, Icono } from '../arte';
import { REFLEXION } from '../data';
import { ranking, total, type Api } from '../juego';
import { Confeti, Controles, Punto } from '../piezas';

const LUGARES = ['1.er lugar', '2.º lugar', '3.er lugar'];
const ALTURAS = [210, 150, 110];

export function Cierre({ api, alRepetir }: { api: Api; alRepetir: () => void }) {
  const orden = ranking(api.equipos);
  const podio = orden.slice(0, 3);
  const demas = orden.slice(3);
  const ganador = api.equipos[orden[0]];
  // En el podio el primer lugar va en el centro
  const vista = podio.length === 3 ? [1, 0, 2] : podio.length === 2 ? [1, 0] : [0];

  useEffect(() => {
    sfx.fanfarria();
    const id = window.setTimeout(() => decir(`¡Misión cumplida! El equipo con más puntos es ${ganador.nombre}. ¡Un aplauso para todos los exploradores!`), 1200);
    return () => clearTimeout(id);
  }, [ganador.nombre]);

  return (
    <div className="pantalla cierre">
      <div className="colina c3" />
      <Confeti />
      <button className="redondo cierre-mapa" onClick={api.irMapa} aria-label="Volver al mapa">
        <Icono n="mapa" t={26} />
      </button>
      <div className="cierre-controles">
        <Controles />
      </div>

      <h1 className="tit trazo cierre-titulo">¡Misión cumplida!</h1>

      <div className="podio">
        {vista.map((lugar) => {
          const i = podio[lugar];
          const e = api.equipos[i];
          return (
            <div className={`podio-col ${lugar === 0 ? 'primero' : ''}`} key={i} style={{ animationDelay: `${0.5 + (2 - lugar) * 0.35}s` }}>
              {lugar === 0 && <span className="podio-estrella"><Estrella t={54} /></span>}
              <div className="podio-mascota">
                <Icono n={e.icono} t={lugar === 0 ? 62 : 50} />
              </div>
              <div className="tit podio-nombre">{e.nombre}</div>
              <div className="podio-bloque" style={{ height: ALTURAS[lugar], background: e.color }}>
                <span className="tit podio-puntos">{total(e)}</span>
                <span>puntos · {LUGARES[lugar]}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="cierre-demas">
        {demas.map((i) => (
          <div className="pastilla" key={i}>
            <Punto e={api.equipos[i]} i={i} t={32} /> ¡Gran trabajo, {api.equipos[i].nombre}! {total(api.equipos[i])} puntos
          </div>
        ))}
      </div>

      <div className="tarjeta reflexion">
        <h2 className="tit">En círculo, compartan:</h2>
        {REFLEXION.map((r, i) => (
          <div className="reflexion-fila" key={i}>
            <Cara emo={r.emo} t={66} />
            <p>{r.texto}</p>
            <button className="redondo" onClick={() => decir(r.texto)} aria-label={`Escuchar la pregunta ${i + 1}`}>
              <Icono n="voz" t={22} />
            </button>
          </div>
        ))}
      </div>

      <div className="cierre-botones">
        <button className="btn blanco chico" onClick={() => { sfx.clic(); api.abrirTabla(); }}>
          <Icono n="tabla" t={24} /> Ver tabla de puntos
        </button>
        <button className="btn chico" onClick={() => { sfx.clic(); alRepetir(); }}>
          <Icono n="repetir" t={24} /> Jugar otra vez
        </button>
      </div>
    </div>
  );
}
