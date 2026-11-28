// Intro: los habitantes aparecen uno a uno, las nubes cubren la pantalla
// y al abrirse dejan ver la portada. Se repite cada vez que se carga la web.
import { useEffect, useRef, useState } from 'react';
import { desbloquear, desbloquearVoz, empezarMusica, sfx } from '../audio';
import { Cara, Estrella, Icono } from '../arte';
import { ORDEN_EMOS } from '../data';

type Fase = 'espera' | 'buscando' | 'nubes' | 'abre';

export function Intro({ alCubrir, alFin }: { alCubrir: () => void; alFin: () => void }) {
  const [fase, setFase] = useState<Fase>('espera');
  const [vistos, setVistos] = useState(0);
  const pendientes = useRef<number[]>([]);
  useEffect(() => () => pendientes.current.forEach(clearTimeout), []);
  const luego = (ms: number, f: () => void) => pendientes.current.push(window.setTimeout(f, ms));

  const empezar = () => {
    if (fase !== 'espera') return;
    desbloquear();
    desbloquearVoz();
    empezarMusica();
    sfx.clic();
    setFase('buscando');
    ORDEN_EMOS.forEach((_, i) =>
      luego(350 + i * 360, () => {
        setVistos(i + 1);
        sfx.pop(i);
      }),
    );
    luego(3300, () => {
      setFase('nubes');
      sfx.whoosh();
    });
    luego(4300, () => {
      alCubrir(); // la portada ya está lista debajo de las nubes
      setFase('abre');
      sfx.telon();
    });
    luego(5600, alFin);
  };

  const texto =
    fase === 'espera'
      ? 'Los habitantes de Emocionlandia te están esperando'
      : vistos < 7
        ? `Buscando a los habitantes de Emocionlandia… ${vistos} de 7`
        : '¡Los encontramos a todos!';

  return (
    <div className={`intro fase-${fase}`}>
      <div className="intro-fondo">
        <div className="intro-circulo c1" />
        <div className="intro-circulo c2" />
        <div className="intro-estrella" style={{ left: 96, top: 92 }}><Estrella t={44} /></div>
        <div className="intro-estrella" style={{ left: 1150, top: 250, animationDelay: '.5s' }}><Estrella t={56} /></div>
        <div className="intro-estrella" style={{ left: 150, top: 430, animationDelay: '1s' }}><Estrella t={30} color="#FF8FB1" /></div>
        <div className="intro-estrella" style={{ left: 1060, top: 470, animationDelay: '.2s' }}><Estrella t={34} color="#1FC8B0" /></div>

        <div className="intro-nube" style={{ left: -80, bottom: -150, width: 520, height: 260 }} />
        <div className="intro-nube lila" style={{ left: 330, bottom: -200, width: 640, height: 280, animationDelay: '.8s' }} />
        <div className="intro-nube" style={{ right: -110, bottom: -150, width: 560, height: 260, animationDelay: '.3s' }} />

        <div className="intro-centro">
          <div className="pastilla">
            <Icono n="bandera" t={22} /> Misión en preparación
          </div>
          <h1 className="tit trazo intro-titulo">La Misión de las Emociones</h1>
          <div className="intro-caras">
            {ORDEN_EMOS.map((e, i) =>
              i < vistos ? (
                <Cara key={e} emo={e} t={104} className="aparece" />
              ) : (
                <div key={e} className="hueco">?</div>
              ),
            )}
          </div>
          <p className="intro-texto">{texto}</p>
          {fase === 'espera' && (
            <button className="btn grande pulso" onClick={empezar}>
              <Icono n="jugar" t={32} /> Toca para empezar
            </button>
          )}
        </div>
      </div>

      <div className="nubes" aria-hidden="true">
        <div className="nube-grupo izq">
          <i style={{ right: -70, top: -40 }} /><i style={{ right: -90, top: 150 }} /><i style={{ right: -60, top: 340 }} /><i style={{ right: -95, top: 520 }} />
          <i className="lila" style={{ right: -120, top: 60 }} /><i className="lila" style={{ right: -130, top: 430 }} />
          <b style={{ left: 60, top: -90 }} /><b style={{ left: 300, top: -70 }} /><b style={{ left: 520, top: -95 }} />
        </div>
        <div className="nube-grupo der">
          <i style={{ left: -80, top: -60 }} /><i style={{ left: -60, top: 120 }} /><i style={{ left: -95, top: 300 }} /><i style={{ left: -70, top: 500 }} />
          <i className="lila" style={{ left: -125, top: 210 }} /><i className="lila" style={{ left: -120, top: 590 }} />
          <b style={{ left: 90, top: -80 }} /><b style={{ left: 330, top: -95 }} /><b style={{ left: 540, top: -70 }} />
        </div>
      </div>
    </div>
  );
}
