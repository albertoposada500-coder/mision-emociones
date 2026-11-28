// Ilustraciones del juego dibujadas en vector (SVG): las 7 caras,
// las 7 situaciones (A a G), las 5 herramientas (1 a 5) y los iconos.
import type { CSSProperties } from 'react';
import type { Emo } from './data';

const T = '#2A1F5C';
const L = `fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"`;
const S = `stroke="${T}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const S3 = `stroke="${T}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const ojo = (x: number, y: number, r = 9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${T}"/><circle cx="${x + 3}" cy="${y - 3}" r="${(r / 3).toFixed(1)}" fill="#fff"/>`;
const ojos = (y: number, r = 9) => `<g class="ojos">${ojo(72, y, r)}${ojo(128, y, r)}</g>`;

const CARAS: Record<Emo, { color: string; dentro: string }> = {
  alegria: {
    color: '#FFC93C',
    dentro:
      ojos(88) +
      `<circle cx="50" cy="112" r="11" fill="#FF8FA3"/><circle cx="150" cy="112" r="11" fill="#FF8FA3"/>` +
      `<path d="M66 116 Q100 122 134 116 Q128 152 100 152 Q72 152 66 116Z" fill="${T}"/><path d="M82 140 Q100 130 118 140 Q110 150 100 150 Q90 150 82 140Z" fill="#FF6B6B"/>`,
  },
  tristeza: {
    color: '#4D7CFE',
    dentro:
      ojos(96) +
      `<path d="M54 76 L84 66" ${L}/><path d="M146 76 L116 66" ${L}/><path d="M72 142 Q100 120 128 142" ${L}/>` +
      `<path class="gota" d="M140 108 Q150 124 140 130 Q130 124 140 108Z" fill="#BFE3FF"/>`,
  },
  ira: {
    color: '#FF6B6B',
    dentro: ojos(98) + `<path d="M52 68 L88 84" ${L}/><path d="M148 68 L112 84" ${L}/><path d="M74 142 Q100 126 126 142" ${L}/>`,
  },
  miedo: {
    color: '#7A8BA8',
    dentro:
      ojos(96, 10) +
      `<path d="M56 70 Q70 60 86 70" ${L}/><path d="M114 70 Q130 60 144 70" ${L}/>` +
      `<path d="M66 138 L77 130 L88 138 L100 130 L112 138 L123 130 L134 138" ${L}/>` +
      `<path class="gota" d="M162 62 Q170 76 162 82 Q154 76 162 62Z" fill="#BFE3FF"/>`,
  },
  sorpresa: {
    color: '#FF8FB1',
    dentro:
      ojos(94, 10) +
      `<path d="M56 64 Q72 50 88 64" ${L}/><path d="M112 64 Q128 50 144 64" ${L}/><ellipse cx="100" cy="136" rx="13" ry="17" fill="${T}"/>`,
  },
  asco: {
    color: '#5CC86A',
    dentro:
      `<path d="M56 88 L88 88" ${L}/><path d="M112 88 L144 88" ${L}/>` +
      `<path d="M70 132 Q82 120 94 132 Q106 144 118 132 Q126 124 132 130" ${L}/>` +
      `<path d="M108 138 Q110 154 120 152 Q128 148 124 134Z" fill="#FF6B6B"/>`,
  },
  calma: {
    color: '#1FC8B0',
    dentro: `<path d="M58 92 Q72 104 86 92" ${L}/><path d="M114 92 Q128 104 142 92" ${L}/><path d="M74 128 Q100 150 126 128" ${L}/>`,
  },
};

export function Cara({ emo, t = 100, className = '', style }: { emo: Emo; t?: number; className?: string; style?: CSSProperties }) {
  const c = CARAS[emo];
  return (
    <svg
      className={`cara ${className}`}
      width={t}
      height={t}
      viewBox="0 0 200 200"
      style={style}
      aria-hidden="true"
      dangerouslySetInnerHTML={{
        __html: `<circle cx="100" cy="105" r="90" fill="${T}" opacity=".14"/><circle cx="100" cy="100" r="88" fill="${c.color}" stroke="#fff" stroke-width="8"/>${c.dentro}`,
      }}
    />
  );
}

const chispa = (x: number, y: number, r: number, color: string) => {
  const k = r * 0.3;
  return `<path d="M${x} ${y - r}L${x + k} ${y - k}L${x + r} ${y}L${x + k} ${y + k}L${x} ${y + r}L${x - k} ${y + k}L${x - r} ${y}L${x - k} ${y - k}Z" fill="${color}"/>`;
};
const fondo = (c: string) => `<rect width="200" height="200" rx="28" fill="${c}"/>`;
const suelo = (c: string, y = 152, q = 136) => `<path d="M0 ${y} Q100 ${q} 200 ${y} V172 A28 28 0 0 1 172 200 H28 A28 28 0 0 1 0 172Z" fill="${c}"/>`;

const ESCENAS: Record<string, string> = {
  // A · Te organizan una fiesta que no esperabas
  sA:
    fondo('#FFF1D6') +
    `<path d="M76 84 Q84 112 97 128 M108 70 Q106 100 100 128 M140 86 Q124 110 103 128" fill="none" ${S3}/>` +
    `<ellipse cx="72" cy="60" rx="21" ry="26" fill="#FF6B6B" ${S}/><ellipse cx="108" cy="46" rx="21" ry="26" fill="#FFC93C" ${S}/><ellipse cx="144" cy="62" rx="21" ry="26" fill="#1FC8B0" ${S}/>` +
    `<rect x="97" y="122" width="6" height="20" rx="2" fill="#5CCBFF" ${S3}/><path d="M100 110 q6 7 0 12 q-6 -5 0 -12z" fill="#FF9F1C"/>` +
    `<rect x="64" y="140" width="72" height="32" rx="7" fill="#FF8FB1" ${S}/><path d="M68 152 q8 8 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` +
    `<circle cx="38" cy="116" r="4" fill="#FF6B6B"/><circle cx="166" cy="150" r="4" fill="#FFC93C"/><rect x="156" y="118" width="9" height="5" rx="1" fill="#8B5CF6" transform="rotate(24 160 120)"/><rect x="32" y="148" width="9" height="5" rx="1" fill="#1FC8B0" transform="rotate(-28 36 150)"/>`,
  // B · Alguien rompe tu trabajo
  sB:
    fondo('#FFE1DE') +
    `<g transform="rotate(-8 76 108)"><path d="M48 58 L98 58 L90 84 L102 102 L92 124 L100 156 L48 156Z" fill="#fff" ${S}/><circle cx="68" cy="84" r="10" fill="#FFC93C"/><path d="M58 128 q14 -14 28 0" fill="none" stroke="#5CC86A" stroke-width="4" stroke-linecap="round"/></g>` +
    `<g transform="rotate(9 132 110)"><path d="M112 60 L156 60 L156 158 L108 158 L116 126 L106 104 L118 86Z" fill="#fff" ${S}/><path d="M128 88 H146 M126 102 H146" stroke="#4D7CFE" stroke-width="4" stroke-linecap="round"/><path d="M122 136 q12 -12 24 0" fill="none" stroke="#5CC86A" stroke-width="4" stroke-linecap="round"/></g>` +
    `<path d="M100 30 L99 44 M118 32 L112 45 M82 34 L88 46" stroke="#FF6B6B" stroke-width="4" stroke-linecap="round"/>`,
  // C · Ganas el concurso de dibujo
  sC:
    fondo('#EFE8FF') +
    `<rect x="34" y="58" width="64" height="88" rx="5" fill="#fff" ${S}/>` +
    `<path d="M46 118 a20 20 0 0 1 40 0" fill="none" stroke="#FF6B6B" stroke-width="6"/><path d="M52 118 a14 14 0 0 1 28 0" fill="none" stroke="#FFC93C" stroke-width="6"/><path d="M58 118 a8 8 0 0 1 16 0" fill="none" stroke="#4D7CFE" stroke-width="6"/>` +
    `<path d="M118 78 h-9 a11 13 0 0 0 12 17 M162 78 h9 a11 13 0 0 1 -12 17" fill="none" ${S}/>` +
    `<path d="M118 70 h44 v20 a22 22 0 0 1 -44 0z" fill="#FFC93C" ${S}/><rect x="135" y="111" width="10" height="20" fill="#FFC93C" ${S}/><rect x="122" y="130" width="36" height="12" rx="3" fill="#8B5CF6" ${S}/>` +
    `<path d="M140 76 l3 6.5 7 .8 -5.2 4.8 1.4 7 -6.2 -3.5 -6.2 3.5 1.4 -7 -5.2 -4.8 7 -.8z" fill="#fff"/>` +
    chispa(112, 50, 8, '#FF9F1C') + chispa(172, 54, 7, '#FF9F1C'),
  // D · Abres la lonchera y la comida está dañada
  sD:
    fondo('#E8F5DC') +
    `<path d="M74 86 q-7 -9 0 -18 q7 -9 0 -18 M100 86 q-7 -9 0 -18 q7 -9 0 -18 M126 86 q-7 -9 0 -18 q7 -9 0 -18" fill="none" stroke="#7DBE4A" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M82 106 v-8 a7 7 0 0 1 7 -7 h22 a7 7 0 0 1 7 7 v8" fill="none" ${S}/><rect x="44" y="104" width="112" height="64" rx="12" fill="#4D7CFE" ${S}/>` +
    `<rect x="62" y="118" width="76" height="30" rx="8" fill="#fff" ${S3}/><path d="M70 144 q4 -16 16 -10 q8 -10 18 -2 q14 -6 22 6 q4 4 2 6z" fill="#9BC53D" ${S3}/>` +
    `<g fill="${T}"><circle cx="50" cy="60" r="3.5"/><circle cx="150" cy="48" r="3.5"/><circle cx="156" cy="80" r="3.5"/></g><g fill="#fff" stroke="${T}" stroke-width="1.5"><ellipse cx="46" cy="55" rx="4" ry="2.5"/><ellipse cx="55" cy="55" rx="4" ry="2.5"/><ellipse cx="146" cy="43" rx="4" ry="2.5"/><ellipse cx="155" cy="43" rx="4" ry="2.5"/><ellipse cx="152" cy="75" rx="4" ry="2.5"/><ellipse cx="161" cy="75" rx="4" ry="2.5"/></g>`,
  // E · Tu mejor amigo se muda de ciudad
  sE:
    fondo('#E1E9FF') +
    `<path d="M22 160 H178" ${S}/>` +
    `<rect x="54" y="80" width="28" height="24" rx="2" fill="#E2B27A" ${S3}/><rect x="84" y="88" width="24" height="16" rx="2" fill="#E2B27A" ${S3}/><path d="M68 80 v24 M96 88 v16" stroke="${T}" stroke-width="2"/>` +
    `<rect x="42" y="104" width="78" height="48" rx="7" fill="#1FC8B0" ${S}/><path d="M120 118 h24 l14 16 v18 h-38z" fill="#FF9F1C" ${S}/><path d="M127 124 h15 l9 11 h-24z" fill="#DDF1FF" ${S3}/>` +
    `<circle cx="68" cy="156" r="12" fill="${T}"/><circle cx="68" cy="156" r="4.5" fill="#fff"/><circle cx="136" cy="156" r="12" fill="${T}"/><circle cx="136" cy="156" r="4.5" fill="#fff"/>` +
    `<path d="M140 90 c-11 -7 -13 -15 -8 -19 c3 -2.4 6.6 -1 8 2 c1.4 -3 5 -4.4 8 -2 c5 4 3 12 -8 19z" fill="#FF8FB1" ${S3}/>` +
    `<path d="M160 70 q7 7 2 16 M169 62 q11 12 3 28" fill="none" stroke="#8B5CF6" stroke-width="3.5" stroke-linecap="round"/>`,
  // F · Respiras profundo bajo un árbol
  sF:
    fondo('#DDF1FF') +
    suelo('#5CC86A') +
    `<circle cx="156" cy="48" r="17" fill="#FFC93C"/><rect x="92" y="106" width="16" height="46" rx="3" fill="#A9713F" ${S}/>` +
    `<g fill="#3FB67A" ${S}><circle cx="100" cy="76" r="32"/><circle cx="76" cy="96" r="22"/><circle cx="124" cy="96" r="22"/></g><g fill="#3FB67A"><circle cx="100" cy="76" r="29.5"/><circle cx="76" cy="96" r="19.5"/><circle cx="124" cy="96" r="19.5"/></g>` +
    `<g fill="#FF6B6B"><circle cx="88" cy="74" r="4.5"/><circle cx="114" cy="68" r="4.5"/><circle cx="104" cy="98" r="4.5"/><circle cx="76" cy="100" r="4.5"/><circle cx="126" cy="96" r="4.5"/></g>` +
    `<path d="M146 96 q8 -7 16 0 M152 110 q8 -7 16 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
  // G · Oyes un ruido extraño en la noche
  sG:
    fondo('#1F1548') +
    `<g fill="#fff"><circle cx="30" cy="36" r="2"/><circle cx="70" cy="24" r="1.6"/><circle cx="112" cy="40" r="1.8"/><circle cx="176" cy="92" r="1.6"/><circle cx="24" cy="100" r="1.6"/></g>` +
    `<circle cx="150" cy="46" r="19" fill="#FFE9A8"/><circle cx="159" cy="40" r="16" fill="#1F1548"/>` +
    `<rect x="64" y="104" width="72" height="58" fill="#7B4DF0" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/><path d="M54 106 L100 66 L146 106Z" fill="#FF6B6B" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/>` +
    `<rect x="74" y="118" width="26" height="20" rx="3" fill="#FFC93C"/><circle cx="82" cy="128" r="3.2" fill="${T}"/><circle cx="92" cy="128" r="3.2" fill="${T}"/><rect x="110" y="126" width="17" height="36" fill="#1F1548" stroke="#fff" stroke-width="3"/>` +
    `<g fill="#FFC93C" font-family="'Baloo 2', sans-serif" font-weight="800" font-size="30"><text x="30" y="156">?</text><text x="158" y="150">?</text></g>` +
    `<path d="M148 106 l6 -7 l6 7 l6 -7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  // 1 · Escribir una carta o un poema
  h1:
    fondo('#FFE3EC') +
    `<rect x="32" y="70" width="100" height="68" rx="7" fill="#fff" ${S}/><path d="M34 74 L82 110 L130 74" fill="none" ${S}/>` +
    `<path d="M82 100 c-9 -6 -11 -12 -7 -15.5 c2.6 -2 5.6 -1 7 1.6 c1.4 -2.6 4.4 -3.6 7 -1.6 c4 3.5 2 9.5 -7 15.5z" fill="#FF6B6B"/>` +
    `<g transform="rotate(38 146 92)"><rect x="138" y="52" width="16" height="66" fill="#FFC93C" ${S}/><path d="M138 118 L154 118 L146 136Z" fill="#F3D2A6" ${S}/><rect x="138" y="42" width="16" height="11" rx="2" fill="#FF8FB1" ${S}/></g>` +
    `<path d="M40 160 q10 -9 20 0 t20 0 t20 0 t20 0" fill="none" stroke="#8B5CF6" stroke-width="4.5" stroke-linecap="round"/>`,
  // 2 · Rincón de la calma
  h2:
    fondo('#D9F5F0') +
    suelo('#F2FBF8', 152, 152) +
    `<path d="M84 18 V50" ${S}/><path d="M70 50 H98 L109 80 H59Z" fill="#FFC93C" ${S}/><path d="M66 92 l-4 10 M84 94 v11 M102 92 l4 10" stroke="#FFC93C" stroke-width="4" stroke-linecap="round"/>` +
    `<ellipse cx="82" cy="148" rx="50" ry="15" fill="#7B4DF0" ${S}/><ellipse cx="82" cy="144" rx="39" ry="9" fill="#FF8FB1"/>` +
    `<g fill="#3FB67A" ${S3}><path d="M154 130 C142 114 140 98 148 84 C158 98 160 114 154 130Z"/><path d="M154 130 C138 126 128 114 128 101 C142 103 152 114 154 130Z"/><path d="M154 130 C170 126 180 114 180 101 C166 103 156 114 154 130Z"/></g>` +
    `<rect x="140" y="128" width="28" height="28" rx="4" fill="#FF9F1C" ${S}/>`,
  // 3 · Dibujar la emoción y transformarla
  h3:
    fondo('#FFF0D6') +
    `<rect x="34" y="44" width="88" height="112" rx="5" fill="#fff" ${S}/>` +
    `<path d="M48 78 q10 -13 20 0 t20 0 t20 0" fill="none" stroke="#FF6B6B" stroke-width="4.5" stroke-linecap="round"/><path d="M54 114 q24 -24 48 0" fill="none" stroke="#4D7CFE" stroke-width="4.5" stroke-linecap="round"/><path d="M62 138 l8 -10 l8 10 l8 -10 l8 10" fill="none" stroke="#3FB67A" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    [['#FF6B6B', 132], ['#FFC93C', 144], ['#4D7CFE', 156], ['#3FB67A', 168]]
      .map(([c, x]) => `<rect x="${x}" y="88" width="10" height="68" fill="${c}" ${S3}/><path d="M${x} 88 l5 -14 l5 14z" fill="${c}" ${S3}/>`)
      .join(''),
  // 4 · Crear una canción o un baile
  h4:
    fondo('#EEE8FF') +
    `<rect x="88" y="96" width="16" height="56" rx="7" fill="${T}"/><rect x="78" y="46" width="36" height="52" rx="18" fill="#8793A8" ${S}/><path d="M82 64 H110 M82 77 H110" stroke="${T}" stroke-width="3"/>` +
    `<path d="M54 128 V98 l14 -4" fill="none" stroke="#8B5CF6" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="47" cy="130" rx="8.5" ry="6.5" fill="#8B5CF6"/>` +
    `<path d="M138 112 V76 l28 -8 V104" fill="none" ${S}/><ellipse cx="131" cy="114" rx="8.5" ry="6.5" fill="${T}"/><ellipse cx="159" cy="106" rx="8.5" ry="6.5" fill="${T}"/>` +
    `<path d="M70 164 q26 14 52 0" fill="none" stroke="#FF6B6B" stroke-width="4.5" stroke-linecap="round"/><path d="M136 140 q9 7 18 0" fill="none" stroke="#FF8FB1" stroke-width="4.5" stroke-linecap="round"/>`,
  // 5 · Escudo o amuleto de valentía
  h5:
    fondo('#E1E9FF') +
    `<path d="M100 38 L148 55 V98 C148 130 125 152 100 165 C75 152 52 130 52 98 V55Z" fill="#4D7CFE" ${S}/><path d="M100 54 L134 66 V98 C134 121 118 138 100 148 C82 138 66 121 66 98 V66Z" fill="#FFC93C" ${S3}/>` +
    `<path d="M100 78 L105.3 91.6 L120 92.6 L108.6 102 L112.4 116.2 L100 108.2 L87.6 116.2 L91.4 102 L80 92.6 L94.7 91.6Z" fill="#fff" ${S3}/>` +
    chispa(34, 56, 9, '#FF9F1C') + chispa(168, 62, 8, '#FF9F1C') + chispa(36, 150, 7, '#FF9F1C') + chispa(166, 148, 9, '#FF9F1C'),
};

export function Ilustracion({ id, className = '', style }: { id: string; className?: string; style?: CSSProperties }) {
  return (
    <svg className={`ilus ${className}`} viewBox="0 0 200 200" style={style} aria-hidden="true" dangerouslySetInnerHTML={{ __html: ESCENAS[id] ?? '' }} />
  );
}

const ICONOS: Record<string, string> = {
  musica: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  voz: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>',
  silencio: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>',
  jugar: '<path d="M8 5v14l11-7L8 5z" fill="currentColor"/>',
  pausa: '<path d="M8 5v14M16 5v14"/>',
  mapa: '<path d="M9 4 3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4z"/><path d="M9 4v13.5M15 6.5V20"/>',
  bien: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  candado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  bandera: '<path d="M6 21V4M6 5h11l-2.5 3.5L17 12H6"/>',
  tabla: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 10h17M3.5 14.5h17M9.5 5v14"/>',
  repetir: '<path d="M4 12a8 8 0 1 1 2.6 5.9"/><path d="M4 19v-5h5"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
  estrella: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8L12 3z"/>',
  luna: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  nube: '<path d="M7 18a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6-1.2A4.6 4.6 0 0 1 17 18H7z"/>',
  hoja: '<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14z"/><path d="M5 19l8-8"/>',
  mano: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-1a1.5 1.5 0 0 1 3 0v4a6 6 0 0 1-6 6h-1a5 5 0 0 1-4.2-2.3L4 14.5a1.5 1.5 0 0 1 2.5-1.6L9 15"/>',
  mas: '<path d="M12 5v14M5 12h14"/>',
  girar: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/>',
};

export function Icono({ n, t = 24, grosor = 2.5, relleno }: { n: string; t?: number; grosor?: number; relleno?: string }) {
  return (
    <svg
      aria-hidden="true"
      width={t}
      height={t}
      viewBox="0 0 24 24"
      fill={relleno ?? 'none'}
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: ICONOS[n] ?? '' }}
    />
  );
}

export function Estrella({ t = 40, llena = true, color = '#FFC93C' }: { t?: number; llena?: boolean; color?: string }) {
  return (
    <svg aria-hidden="true" width={t} height={t} viewBox="0 0 24 24" fill={llena ? color : '#FFFFFF'} stroke={T} strokeWidth={2} strokeLinejoin="round">
      <path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8L12 3z" />
    </svg>
  );
}
