// Elegir cuántos equipos juegan y sus nombres
import { useEffect, useState } from 'react';
import { decir, sfx } from '../audio';
import { Icono } from '../arte';
import { EQUIPOS_BASE, TEXTOS } from '../data';
import { Controles } from '../piezas';

export function Equipos({ alVolver, alListo }: { alVolver: () => void; alListo: (cantidad: number, nombres: string[]) => void }) {
  const [cantidad, setCantidad] = useState(4);
  const [nombres, setNombres] = useState<string[]>(EQUIPOS_BASE.map((e) => e.nombre));

  useEffect(() => {
    const id = window.setTimeout(() => decir(TEXTOS.equipos), 500);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="pantalla equipos">
      <div className="mancha m1" />
      <div className="mancha m2" />
      <button className="redondo equipos-volver" onClick={() => { sfx.clic(); alVolver(); }} aria-label="Volver a la portada">
        <span style={{ display: 'flex', transform: 'rotate(180deg)' }}><Icono n="flecha" t={26} /></span>
      </button>
      <div className="equipos-controles">
        <Controles />
      </div>

      <div className="equipos-centro">
        <h1 className="tit equipos-titulo">¿Cuántos equipos van a jugar?</h1>
        <div className="fila">
          {[2, 3, 4].map((n) => (
            <button key={n} className={`numero ${cantidad === n ? 'activo' : ''}`} aria-pressed={cantidad === n} onClick={() => { sfx.pop(n); setCantidad(n); }}>
              {n}
            </button>
          ))}
        </div>

        <div className="equipos-fila">
          {EQUIPOS_BASE.slice(0, cantidad).map((e, i) => (
            <div className="tarjeta equipo-tarjeta" key={i} style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="equipo-banda" style={{ background: e.color }}>
                <div className="equipo-mascota" style={{ animationDelay: `${i * 0.3}s` }}>
                  <Icono n={e.icono} t={58} />
                </div>
              </div>
              <div className="equipo-datos">
                <label htmlFor={`eq${i}`}>Nombre del equipo</label>
                <input
                  id={`eq${i}`}
                  value={nombres[i]}
                  maxLength={14}
                  onChange={(ev) => setNombres(nombres.map((x, k) => (k === i ? ev.target.value : x)))}
                  onFocus={(ev) => ev.target.select()}
                />
                <p>De 3 a 6 exploradores</p>
              </div>
            </div>
          ))}
        </div>

        <button className="btn grande" onClick={() => { sfx.bien(); alListo(cantidad, nombres.slice(0, cantidad)); }}>
          ¡Listos para la misión! <Icono n="flecha" t={30} />
        </button>
      </div>
    </div>
  );
}
