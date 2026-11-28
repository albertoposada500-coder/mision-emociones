// Mapa de Emocionlandia: el camino con las paradas de la misión
import { useEffect } from 'react';
import { decir, sfx } from '../audio';
import { Cara, Icono, Ilustracion } from '../arte';
import { PARADAS, VOZ, type Emo } from '../data';
import type { Api } from '../juego';
import { Hud } from '../piezas';

const CAMINO = 'M160 540 C240 400 330 360 430 360 S610 520 710 520 S870 340 970 340 S1130 380 1170 260';

// Posición (centro) y dibujo de cada parada
const SITIOS: { x: number; y: number; cara?: Emo; arte?: string }[] = [
  { x: 160, y: 540, cara: 'alegria' },
  { x: 430, y: 360, cara: 'sorpresa' },
  { x: 710, y: 520, arte: 'h5' },
  { x: 970, y: 340, arte: 'h4' },
  { x: 1170, y: 260, arte: 'sC' },
];

export function Mapa({ api, alJugar }: { api: Api; alJugar: (etapa: number) => void }) {
  const avance = api.avance;
  const fin = avance >= PARADAS.length;
  const guia = fin ? VOZ.mapaFin : PARADAS[avance].guia;

  useEffect(() => {
    const id = window.setTimeout(() => decir(guia), 700);
    return () => clearTimeout(id);
  }, [guia]);

  const jugar = () => {
    sfx.bien();
    alJugar(avance);
  };

  return (
    <div className="pantalla mapa">
      <div className="prado p1" /><div className="prado p2" /><div className="prado p3" />
      <div className="laguna" />
      <div className="arbol" style={{ left: 560, top: 196 }} /><div className="arbol chico" style={{ left: 612, top: 226 }} />
      <div className="arbol" style={{ left: 1010, top: 176 }} /><div className="arbol" style={{ left: 190, top: 236 }} />
      <svg className="camino" width="1280" height="720" viewBox="0 0 1280 720" fill="none" strokeLinecap="round" aria-hidden="true">
        <path d={CAMINO} stroke="#2A1F5C" strokeWidth="54" />
        <path d={CAMINO} stroke="#FFE9B8" strokeWidth="44" />
        <path className="camino-hecho" d={CAMINO} stroke="#FFC93C" strokeWidth="44" pathLength={100} strokeDasharray={`${(Math.min(avance, PARADAS.length) / PARADAS.length) * 100} 100`} />
        <path d={CAMINO} stroke="#FFFFFF" strokeWidth="9" strokeDasharray="2 28" />
      </svg>

      <Hud api={api} etiqueta="Mapa de Emocionlandia" />

      {SITIOS.map((s, i) => {
        const meta = i === PARADAS.length;
        const estado = i < avance ? 'hecha' : i === avance ? 'actual' : 'cerrada';
        const titulo = meta ? 'Meta' : PARADAS[i].titulo;
        const sub = meta ? '¡Misión cumplida!' : PARADAS[i].sub;
        const dibujo = s.cara ? <Cara emo={s.cara} t={estado === 'actual' ? 150 : 124} /> : <Ilustracion id={s.arte!} />;
        return (
          <div className={`parada ${estado}`} key={i} style={{ left: s.x, top: s.y }}>
            {estado === 'actual' && <div className="parada-aviso">¡Aquí vamos!</div>}
            {estado === 'actual' ? (
              <button className="parada-disco" onClick={jugar} aria-label={`Jugar ${titulo}: ${sub}`}>
                {dibujo}
              </button>
            ) : (
              <div className="parada-disco">
                {dibujo}
                <span className="parada-marca">
                  <Icono n={estado === 'hecha' ? 'bien' : meta ? 'bandera' : 'candado'} t={24} grosor={estado === 'hecha' ? 3.5 : 2.5} />
                </span>
              </div>
            )}
            <div className="parada-rotulo">
              <div className="tit">{titulo}</div>
              <div>{sub}</div>
            </div>
          </div>
        );
      })}

      <div className="guia">
        <Cara emo="calma" t={86} className="flota" />
        <div className="tarjeta guia-globo">{guia}</div>
      </div>

      <button className="btn mapa-jugar pulso" onClick={jugar}>
        <Icono n="jugar" t={28} /> {fin ? 'Ver el final' : `Jugar ${PARADAS[avance].titulo}`}
      </button>
    </div>
  );
}
