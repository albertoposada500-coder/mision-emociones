// Portada del juego
import { useEffect, useState } from 'react';
import { decir, sfx } from '../audio';
import { Cara, Icono } from '../arte';
import { EMOCIONES, ORDEN_EMOS, TEXTOS, VOZ, type Emo } from '../data';
import { Controles } from '../piezas';

const COLORES_LETRA = ['#FFC93C', '#6E9BFF', '#FF6B6B', '#5CC86A', '#FF8FB1', '#1FC8B0', '#FFC93C', '#FF8FB1', '#6E9BFF'];

export function Portada({ entra, hayGuardado, alEmpezar, alContinuar }: { entra: boolean; hayGuardado: boolean; alEmpezar: () => void; alContinuar: () => void }) {
  const [salta, setSalta] = useState<Emo | null>(null);

  // Al llegar desde la intro: las letras caen con sonido y la voz da la bienvenida.
  useEffect(() => {
    if (!entra) return;
    const ids: number[] = [];
    TEXTOS.titulo2.split('').forEach((_, i) => ids.push(window.setTimeout(() => sfx.pop(i), 1500 + i * 80)));
    ids.push(window.setTimeout(() => decir(VOZ.bienvenida), 3300));
    return () => ids.forEach(clearTimeout);
  }, [entra]);

  const tocarCara = (e: Emo) => {
    sfx.emocion(e);
    decir(EMOCIONES[e].dicho);
    setSalta(e);
    window.setTimeout(() => setSalta((x) => (x === e ? null : x)), 700);
  };

  return (
    <div className={`pantalla portada ${entra ? 'entra' : ''}`}>
      <div className="sol" />
      <div className="nubecita n1" />
      <div className="nubecita n2" />
      <div className="nubecita n3" />
      <div className="colina c1" />
      <div className="colina c2" />
      <div className="colina c3" />

      <div className="portada-controles">
        <Controles />
      </div>

      <div className="portada-centro">
        <div className="pastilla portada-edad">5 a 10 años · En equipos</div>
        <h1 className="tit portada-titulo">
          <span className="trazo linea1">{TEXTOS.titulo1}</span>
          <span className="linea2" aria-label={TEXTOS.titulo2}>
            {TEXTOS.titulo2.split('').map((l, i) => (
              <span key={i} className="letra trazo" style={{ color: COLORES_LETRA[i % COLORES_LETRA.length], ['--i' as string]: i }} aria-hidden="true">
                {l}
              </span>
            ))}
          </span>
        </h1>
        <p className="portada-lema">{TEXTOS.lema}</p>

        <div className="portada-caras">
          {ORDEN_EMOS.map((e, i) => (
            <button key={e} className={`cara-btn ${salta === e ? 'brinca' : ''}`} style={{ ['--i' as string]: i }} onClick={() => tocarCara(e)} aria-label={EMOCIONES[e].nombre}>
              <Cara emo={e} t={118} />
            </button>
          ))}
        </div>

        <div className="fila portada-botones">
          <button className="btn grande pulso" onClick={() => { sfx.bien(); alEmpezar(); }}>
            <Icono n="jugar" t={34} /> ¡Empezar la misión!
          </button>
          {hayGuardado && (
            <button className="btn blanco" onClick={() => { sfx.clic(); alContinuar(); }}>
              Continuar la misión
            </button>
          )}
        </div>
        <p className="portada-pie">De 2 a 4 equipos · Entre 60 y 75 minutos</p>
      </div>
    </div>
  );
}
