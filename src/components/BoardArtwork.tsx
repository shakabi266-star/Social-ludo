import React from 'react';
import { BoardThemeId, BoardThemeOption } from '../types';

export const BOARD_THEME_OPTIONS: BoardThemeOption[] = [
  {
    id: 'royal_fusion',
    optionNumber: '1',
    labelEn: 'Royal Folk Fusion',
    labelHi: 'रॉयल फ़ोक फ़्यूज़न',
    descEn: 'Blends Floral Petal + Madhubani Art + Royal Gold',
    descHi: 'दोनों भेजी फ़ोटो (फ्लोरल + मधुबनी) और रॉयल गोल्ड का संगम',
    unlockLevel: 1,
    layoutTagEn: 'Signature',
    layoutTagHi: 'सिग्नेचर',
    accentHex: '#f5c451',
  },
  {
    id: 'petal',
    optionNumber: '2',
    labelEn: 'Floral Petal',
    labelHi: 'फ्लोरल पेटल',
    descEn: 'Scalloped pink border & 4-petal mandala yards',
    descHi: 'पिंक स्केलॉप्ड फ़्रेम और 4-पंखुड़ी मंडला यार्ड',
    unlockLevel: 1,
    layoutTagEn: 'Classic Art',
    layoutTagHi: 'क्लासिक आर्ट',
    accentHex: '#f472b6',
  },
  {
    id: 'madhubani',
    optionNumber: '3',
    labelEn: 'Madhubani Folk',
    labelHi: 'मधुबनी लोक-कला',
    descEn: 'Hand-drawn leaf yards, lotus lane & compact cards',
    descHi: 'मधुबनी पत्ता-कमल कलाकृति व कॉम्पैक्ट कार्ड्स',
    unlockLevel: 1,
    layoutTagEn: 'Compact',
    layoutTagHi: 'कॉम्पैक्ट',
    accentHex: '#2dd4bf',
  },
  {
    id: 'royal_gold',
    optionNumber: '4',
    labelEn: 'Royal Gold',
    labelHi: 'रॉयल गोल्ड',
    descEn: 'Deep navy velvet with burnished metallic gold trim',
    descHi: 'गहरा नेवी वेलवेट और चमकदार गोल्ड बॉर्डर',
    unlockLevel: 1,
    layoutTagEn: 'Detailed',
    layoutTagHi: 'विस्तृत',
    accentHex: '#fbbf24',
  },
  {
    id: 'wooden',
    optionNumber: '5',
    labelEn: 'Classic Wooden',
    labelHi: 'क्लासिक वुडेन',
    descEn: 'Warm carved teakwood inlays and antique brass',
    descHi: 'सागौन की नक्काशीदार लकड़ी और ब्रास फ़िनिश',
    unlockLevel: 1,
    layoutTagEn: 'Vintage',
    layoutTagHi: 'विंटेज',
    accentHex: '#b45309',
  },
  {
    id: 'marble',
    optionNumber: '6',
    labelEn: 'Marble Luxury',
    labelHi: 'मार्बल लक्ज़री',
    descEn: 'Polished alabaster veins with gilded bronze lanes',
    descHi: 'चमकदार संगमरमर और सुनहरी इनले धारियाँ',
    unlockLevel: 2,
    layoutTagEn: 'Luxury',
    layoutTagHi: 'लक्ज़री',
    accentHex: '#cbd5e1',
  },
  {
    id: 'diamond',
    optionNumber: '7',
    labelEn: 'Diamond Crystal',
    labelHi: 'डायमंड क्रिस्टल',
    descEn: 'Faceted sapphire & crystal prism highlights',
    descHi: 'क्रिस्टल प्रिज्म और चमकीले डायमंड यार्ड',
    unlockLevel: 3,
    layoutTagEn: 'Crystal',
    layoutTagHi: 'क्रिस्टल',
    accentHex: '#38bdf8',
  },
  {
    id: 'neon_cyber',
    optionNumber: '8',
    labelEn: 'Neon Cyber',
    labelHi: 'नियॉन साइबर',
    descEn: 'Midnight grid lit with luminous cyan & magenta',
    descHi: 'डार्क ग्रिड पर चमकदार सियान और मैजेंटा लाइनें',
    unlockLevel: 4,
    layoutTagEn: 'Futuristic',
    layoutTagHi: 'फ़्यूचरिस्टिक',
    accentHex: '#22d3ee',
  },
  {
    id: 'galaxy',
    optionNumber: '9',
    labelEn: 'Galaxy Space',
    labelHi: 'गैलेक्सी स्पेस',
    descEn: 'Deep cosmic nebula stardust with golden orbits',
    descHi: 'अंतरिक्ष नीहारिका, तारे और सुनहरी कक्षाएँ',
    unlockLevel: 5,
    layoutTagEn: 'Cosmic',
    layoutTagHi: 'कॉस्मिक',
    accentHex: '#c084fc',
  },
];

// Yard centers aligned strictly with YARD_COORDINATES token centers
const YARDS = [
  { color: 'green', x: 0, y: 0, cx: 3, cy: 3, nests: [[2, 2], [4, 2], [2, 4], [4, 4]] },
  { color: 'yellow', x: 9, y: 0, cx: 12, cy: 3, nests: [[11, 2], [13, 2], [11, 4], [13, 4]] },
  { color: 'blue', x: 9, y: 9, cx: 12, cy: 12, nests: [[11, 11], [13, 11], [11, 13], [13, 13]] },
  { color: 'red', x: 0, y: 9, cx: 3, cy: 12, nests: [[2, 11], [4, 11], [2, 13], [4, 13]] },
] as const;

const SAFE_DOTS = [
  [1.5, 6.5],
  [6.5, 2.5],
  [8.5, 1.5],
  [12.5, 6.5],
  [13.5, 8.5],
  [8.5, 12.5],
  [6.5, 13.5],
  [2.5, 8.5],
];

function buildZigzagRectPath(x: number, y: number, w: number, h: number, step = 0.28, depth = 0.12): string {
  const pts: string[] = [];
  const countX = Math.round(w / step);
  const countY = Math.round(h / step);
  for (let i = 0; i <= countX; i++) {
    const px = x + i * step;
    const py = i % 2 === 0 ? y : y - depth;
    pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(2)} ${py.toFixed(2)}`);
  }
  for (let i = 1; i <= countY; i++) {
    const py = y + i * step;
    const px = i % 2 === 0 ? x + w : x + w + depth;
    pts.push(`L ${px.toFixed(2)} ${py.toFixed(2)}`);
  }
  for (let i = 1; i <= countX; i++) {
    const px = x + w - i * step;
    const py = i % 2 === 0 ? y + h : y + h + depth;
    pts.push(`L ${px.toFixed(2)} ${py.toFixed(2)}`);
  }
  for (let i = 1; i < countY; i++) {
    const py = y + h - i * step;
    const px = i % 2 === 0 ? x : x - depth;
    pts.push(`L ${px.toFixed(2)} ${py.toFixed(2)}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

const PetalFlowerMotif: React.FC<{
  cx: number;
  cy: number;
  baseColor: string;
  petalDark: string;
  petalLight: string;
  dotColor: string;
  strokeColor: string;
  hatch?: boolean;
}> = ({ cx, cy, baseColor, petalDark, petalLight, dotColor, strokeColor, hatch = false }) => (
  <g>
    {[45, 135, 225, 315].map((angle) => (
      <g key={angle} transform={`rotate(${angle} ${cx} ${cy})`}>
        <path
          d={`M ${cx} ${cy} C ${cx - 0.65} ${cy - 0.9}, ${cx - 0.62} ${cy - 1.95}, ${cx} ${cy - 2.38} C ${cx + 0.62} ${cy - 1.95}, ${cx + 0.65} ${cy - 0.9}, ${cx} ${cy} Z`}
          fill={petalDark}
          stroke={strokeColor}
          strokeWidth="0.085"
        />
        <path
          d={`M ${cx} ${cy} C ${cx - 0.36} ${cy - 0.72}, ${cx - 0.3} ${cy - 1.5}, ${cx} ${cy - 1.92} C ${cx + 0.3} ${cy - 1.5}, ${cx + 0.36} ${cy - 0.72}, ${cx} ${cy} Z`}
          fill={petalLight}
          opacity="0.62"
        />
        {/* Delicate Madhubani kachni linework inside petals for Royal Fusion */}
        {hatch && (
          <g stroke={strokeColor} strokeWidth="0.032" opacity="0.55">
            <line x1={cx} y1={cy - 0.4} x2={cx} y2={cy - 2.15} />
            <line x1={cx - 0.25} y1={cy - 0.95} x2={cx + 0.25} y2={cy - 0.95} />
            <line x1={cx - 0.32} y1={cy - 1.3} x2={cx + 0.32} y2={cy - 1.3} />
            <line x1={cx - 0.24} y1={cy - 1.68} x2={cx + 0.24} y2={cy - 1.68} />
          </g>
        )}
        <circle cx={cx} cy={cy - 1.48} r="0.14" fill={dotColor} opacity="0.92" />
        <circle cx={cx - 0.2} cy={cy - 1.0} r="0.075" fill={dotColor} opacity="0.82" />
        <circle cx={cx + 0.2} cy={cy - 1.0} r="0.075" fill={dotColor} opacity="0.82" />
      </g>
    ))}
    <circle cx={cx} cy={cy - 0.92} r="0.11" fill={baseColor} stroke={strokeColor} strokeWidth="0.04" />
    <circle cx={cx} cy={cy + 0.92} r="0.11" fill={baseColor} stroke={strokeColor} strokeWidth="0.04" />
    <circle cx={cx - 0.92} cy={cy} r="0.11" fill={baseColor} stroke={strokeColor} strokeWidth="0.04" />
    <circle cx={cx + 0.92} cy={cy} r="0.11" fill={baseColor} stroke={strokeColor} strokeWidth="0.04" />
    <circle cx={cx} cy={cy} r="0.34" fill={strokeColor} />
    <circle cx={cx} cy={cy} r="0.18" fill={dotColor} />
  </g>
);

const MadhubaniLeafMotif: React.FC<{
  cx: number;
  cy: number;
  rotation: number;
  primary: string;
  secondary: string;
  ink: string;
}> = ({ cx, cy, rotation, primary, secondary, ink }) => (
  <g transform={`rotate(${rotation} ${cx} ${cy})`}>
    {[-38, 38, -68, 68].map((a) => (
      <path
        key={a}
        transform={`rotate(${a} ${cx} ${cy + 1.15})`}
        d={`M ${cx} ${cy + 1.15} Q ${cx - 0.35} ${cy + 0.35} ${cx} ${cy - 0.25} Q ${cx + 0.35} ${cy + 0.35} ${cx} ${cy + 1.15} Z`}
        fill={secondary}
        stroke={ink}
        strokeWidth="0.05"
      />
    ))}
    <path
      d={`M ${cx} ${cy + 1.65} C ${cx - 1.45} ${cy + 0.95}, ${cx - 1.38} ${cy - 0.95}, ${cx} ${cy - 1.68} C ${cx + 1.38} ${cy - 0.95}, ${cx + 1.45} ${cy + 0.95}, ${cx} ${cy + 1.65} Z`}
      fill={primary}
      stroke={ink}
      strokeWidth="0.075"
    />
    <line x1={cx} y1={cy - 1.62} x2={cx} y2={cy + 1.62} stroke={ink} strokeWidth="0.06" />
    {[-1.1, -0.72, -0.34, 0.04, 0.42, 0.8, 1.18].map((dy, idx) => {
      const span = Math.max(0.28, 1.02 - Math.abs(dy) * 0.62);
      return (
        <g key={idx}>
          <line x1={cx} y1={cy + dy} x2={cx - span} y2={cy + dy + 0.24} stroke={ink} strokeWidth="0.055" />
          <line x1={cx} y1={cy + dy} x2={cx + span} y2={cy + dy + 0.24} stroke={ink} strokeWidth="0.055" />
        </g>
      );
    })}
  </g>
);

const LotusBudTile: React.FC<{ x: number; y: number; rotation: number; fill: string; ink: string }> = ({
  x,
  y,
  rotation,
  fill,
  ink,
}) => (
  <g transform={`translate(${x + 0.5} ${y + 0.5}) rotate(${rotation})`}>
    <path d="M 0 -0.34 C -0.2 -0.07 -0.18 0.2 0 0.32 C 0.18 0.2 0.2 -0.07 0 -0.34 Z" fill="#fffdf6" stroke={ink} strokeWidth="0.042" />
    <path d="M -0.05 0.28 C -0.3 0.13 -0.34 -0.08 -0.2 -0.24 C -0.07 -0.05 -0.07 0.09 -0.05 0.28 Z" fill={fill} stroke={ink} strokeWidth="0.036" />
    <path d="M 0.05 0.28 C 0.3 0.13 0.34 -0.08 0.2 -0.24 C 0.07 -0.05 0.07 0.09 0.05 0.28 Z" fill={fill} stroke={ink} strokeWidth="0.036" />
  </g>
);

const MiniSafeDots: React.FC<{ color: string; stroke: string }> = ({ color, stroke }) => (
  <>
    {SAFE_DOTS.map(([sx, sy], i) => (
      <circle key={i} cx={sx} cy={sy} r="0.22" fill={color} stroke={stroke} strokeWidth="0.05" />
    ))}
  </>
);

export const BoardSurfaceSvg: React.FC<{ theme: BoardThemeId; isMini?: boolean }> = ({
  theme,
  isMini = false,
}) => {
  // 1. ROYAL FUSION (Default: combines BOTH attached screenshots + Royal Gold!)
  if (theme === 'royal_fusion') {
    const gold = '#f5c451';
    const navy = '#0c1230';
    const palette = {
      green: { bg: '#065f46', alt: '#0f766e', petalDark: '#064e3b', petalLight: '#34d399', dot: '#fef3c7' },
      yellow: { bg: '#b45309', alt: '#d97706', petalDark: '#78350f', petalLight: '#fbbf24', dot: '#fef9c3' },
      blue: { bg: '#1e3a8a', alt: '#0284c7', petalDark: '#172554', petalLight: '#38bdf8', dot: '#e0f2fe' },
      red: { bg: '#9f1239', alt: '#e11d48', petalDark: '#881337', petalLight: '#fb7185', dot: '#ffe4e6' },
    };
    return (
      <svg viewBox="0 0 15 15" className="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
        {/* Warm ivory-tinted track surface blending Madhubani cream & Petal ice */}
        <rect x="0" y="0" width="15" height="15" fill="#f7f1e6" />
        {/* Delicate scalloped rose-pink inner frame ribbon from Photo 1 */}
        <rect x="0" y="0" width="15" height="15" fill="none" stroke="#f9a8d4" strokeWidth="0.22" opacity="0.65" />

        {/* 4 Royal Fusion Yards: Mandala Petals + Serrated Madhubani Border + Gold Trim */}
        {YARDS.map((yard) => {
          const p = palette[yard.color];
          return (
            <g key={yard.color}>
              <rect x={yard.x} y={yard.y} width="6" height="6" fill={p.bg} stroke={gold} strokeWidth="0.1" />
              {/* Madhubani serrated triangle folk inner frame */}
              <path
                d={buildZigzagRectPath(yard.x + 0.42, yard.y + 0.42, 5.16, 5.16, 0.34, 0.13)}
                fill="#fffdf7"
                fillOpacity="0.14"
                stroke={gold}
                strokeWidth="0.065"
              />
              {/* 4-Petal Mandala Flower with kachni hatching */}
              <PetalFlowerMotif
                cx={yard.cx}
                cy={yard.cy}
                baseColor={p.bg}
                petalDark={p.petalDark}
                petalLight={p.petalLight}
                dotColor={p.dot}
                strokeColor={navy}
                hatch
              />
              {/* Gold-rimmed spawn nests aligned strictly with token centers */}
              {yard.nests.map(([nx, ny], i) => (
                <circle
                  key={i}
                  cx={nx}
                  cy={ny}
                  r="0.58"
                  fill="#fffdf8"
                  fillOpacity="0.22"
                  stroke={gold}
                  strokeWidth="0.075"
                />
              ))}
            </g>
          );
        })}

        {/* Striped Home Run Paths with Madhubani Lotus Buds */}
        {[1, 2, 3, 4, 5].map((i) => (
          <React.Fragment key={`rf-${i}`}>
            <rect x={i} y={7} width="1" height="1" fill={i % 2 === 0 ? palette.green.bg : palette.green.alt} />
            <LotusBudTile x={i} y={7} rotation={90} fill={gold} ink={navy} />

            <rect x={7} y={i} width="1" height="1" fill={i % 2 === 0 ? palette.yellow.bg : palette.yellow.alt} />
            <LotusBudTile x={7} y={i} rotation={180} fill="#fef08a" ink={navy} />

            <rect x={14 - i} y={7} width="1" height="1" fill={i % 2 === 0 ? palette.blue.bg : palette.blue.alt} />
            <LotusBudTile x={14 - i} y={7} rotation={-90} fill="#7dd3fc" ink={navy} />

            <rect x={7} y={14 - i} width="1" height="1" fill={i % 2 === 0 ? palette.red.bg : palette.red.alt} />
            <LotusBudTile x={7} y={14 - i} rotation={0} fill="#fda4af" ink={navy} />
          </React.Fragment>
        ))}

        {/* Start Tiles */}
        <rect x="1" y="6" width="1" height="1" fill={palette.green.bg} />
        <rect x="8" y="1" width="1" height="1" fill={palette.yellow.bg} />
        <rect x="13" y="8" width="1" height="1" fill={palette.blue.bg} />
        <rect x="6" y="13" width="1" height="1" fill={palette.red.bg} />

        {/* Gold/Coral Grid Lines */}
        {Array.from({ length: 16 }).map((_, i) => (
          <React.Fragment key={`rfg-${i}`}>
            <line x1={i} y1="0" x2={i} y2="15" stroke="#b89046" strokeWidth="0.036" opacity="0.58" />
            <line x1="0" y1={i} x2="15" y2={i} stroke="#b89046" strokeWidth="0.036" opacity="0.58" />
          </React.Fragment>
        ))}

        {/* Iconic Mosaic + Gold Royal Center Home */}
        <rect x="6" y="6" width="3" height="3" fill={navy} />
        <polygon points="6,6 6,9 7.5,7.5" fill={palette.green.bg} />
        <polygon points="6,6 9,6 7.5,7.5" fill={palette.yellow.bg} />
        <polygon points="9,6 9,9 7.5,7.5" fill={palette.blue.bg} />
        <polygon points="6,9 9,9 7.5,7.5" fill={palette.red.bg} />

        {/* Corner mosaic squares inspired by Photo 1 */}
        <rect x="6" y="6" width="0.46" height="0.46" fill="#e11d48" />
        <rect x="6.46" y="6" width="0.42" height="0.46" fill="#38bdf8" />
        <rect x="8.54" y="6" width="0.46" height="0.46" fill="#f5c451" />
        <rect x="8.12" y="6" width="0.42" height="0.46" fill="#10b981" />
        <rect x="8.54" y="8.54" width="0.46" height="0.46" fill="#10b981" />
        <rect x="8.12" y="8.54" width="0.42" height="0.46" fill="#e11d48" />
        <rect x="6" y="8.54" width="0.46" height="0.46" fill="#38bdf8" />
        <rect x="6.46" y="8.54" width="0.42" height="0.46" fill="#f5c451" />

        {/* Gold medallion core */}
        <circle cx="7.5" cy="7.5" r="0.82" fill={navy} stroke={gold} strokeWidth="0.1" />
        <circle cx="7.5" cy="7.5" r="0.46" fill="#e11d48" stroke={gold} strokeWidth="0.06" />

        {/* Crisp Gold Zone Outlines */}
        <rect x="0" y="0" width="6" height="6" fill="none" stroke={gold} strokeWidth="0.09" />
        <rect x="9" y="0" width="6" height="6" fill="none" stroke={gold} strokeWidth="0.09" />
        <rect x="9" y="9" width="6" height="6" fill="none" stroke={gold} strokeWidth="0.09" />
        <rect x="0" y="9" width="6" height="6" fill="none" stroke={gold} strokeWidth="0.09" />
        <rect x="6" y="6" width="3" height="3" fill="none" stroke={gold} strokeWidth="0.095" />

        {isMini && <MiniSafeDots color={gold} stroke={navy} />}
      </svg>
    );
  }

  // 2. FLORAL PETAL (Attachment 1 standalone)
  if (theme === 'petal') {
    const navy = '#0f1d3d';
    const palette = {
      green: { bg: '#0f766e', alt: '#064e3b', petalDark: '#134e4a', petalLight: '#2dd4bf', dot: '#e0f2fe' },
      yellow: { bg: '#f59e0b', alt: '#ea580c', petalDark: '#c2410c', petalLight: '#fbbf24', dot: '#fef9c3' },
      blue: { bg: '#1d4ed8', alt: '#0ea5e9', petalDark: '#0f172a', petalLight: '#38bdf8', dot: '#e0f2fe' },
      red: { bg: '#e11d48', alt: '#fb7185', petalDark: '#be123c', petalLight: '#fda4af', dot: '#fff1f2' },
    };
    return (
      <svg viewBox="0 0 15 15" className="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="15" height="15" fill="#e0eeff" />
        <rect x="0" y="0" width="15" height="15" fill="none" stroke="#f9a8d4" strokeWidth="0.24" />
        {YARDS.map((yard) => {
          const p = palette[yard.color];
          return (
            <g key={yard.color}>
              <rect x={yard.x} y={yard.y} width="6" height="6" fill={p.bg} stroke={navy} strokeWidth="0.1" />
              <rect x={yard.x + 0.36} y={yard.y + 0.36} width="5.28" height="5.28" rx="0.15" fill={p.petalLight} fillOpacity="0.28" stroke={navy} strokeWidth="0.09" />
              <PetalFlowerMotif cx={yard.cx} cy={yard.cy} baseColor={p.bg} petalDark={p.petalDark} petalLight={p.petalLight} dotColor={p.dot} strokeColor={navy} />
              {yard.nests.map(([nx, ny], i) => (
                <circle key={i} cx={nx} cy={ny} r="0.56" fill="#fff" fillOpacity="0.26" stroke={navy} strokeWidth="0.065" />
              ))}
            </g>
          );
        })}
        {[1, 2, 3, 4, 5].map((i) => (
          <React.Fragment key={`hr-${i}`}>
            <rect x={i} y={7} width="1" height="1" fill={i % 2 === 0 ? palette.green.bg : palette.green.alt} />
            <rect x={7} y={i} width="1" height="1" fill={i % 2 === 0 ? palette.yellow.bg : palette.yellow.alt} />
            <rect x={14 - i} y={7} width="1" height="1" fill={i % 2 === 0 ? palette.blue.bg : palette.blue.alt} />
            <rect x={7} y={14 - i} width="1" height="1" fill={i % 2 === 0 ? palette.red.bg : palette.red.alt} />
          </React.Fragment>
        ))}
        <rect x="1" y="6" width="1" height="1" fill={palette.green.bg} />
        <rect x="8" y="1" width="1" height="1" fill={palette.yellow.bg} />
        <rect x="13" y="8" width="1" height="1" fill={palette.blue.bg} />
        <rect x="6" y="13" width="1" height="1" fill={palette.red.bg} />
        {Array.from({ length: 16 }).map((_, i) => (
          <React.Fragment key={`g-${i}`}>
            <line x1={i} y1="0" x2={i} y2="15" stroke="#dc6a7d" strokeWidth="0.038" opacity="0.72" />
            <line x1="0" y1={i} x2="15" y2={i} stroke="#dc6a7d" strokeWidth="0.038" opacity="0.72" />
          </React.Fragment>
        ))}
        <rect x="6" y="6" width="3" height="3" fill={navy} />
        <polygon points="6,6 6,9 7.5,7.5" fill={palette.green.bg} />
        <polygon points="6,6 9,6 7.5,7.5" fill={palette.yellow.bg} />
        <polygon points="9,6 9,9 7.5,7.5" fill={palette.blue.bg} />
        <polygon points="6,9 9,9 7.5,7.5" fill={palette.red.bg} />
        <circle cx="7.5" cy="7.5" r="0.82" fill={navy} />
        <circle cx="7.5" cy="7.5" r="0.44" fill="#e11d48" />
        <rect x="0" y="0" width="6" height="6" fill="none" stroke={navy} strokeWidth="0.09" />
        <rect x="9" y="0" width="6" height="6" fill="none" stroke={navy} strokeWidth="0.09" />
        <rect x="9" y="9" width="6" height="6" fill="none" stroke={navy} strokeWidth="0.09" />
        <rect x="0" y="9" width="6" height="6" fill="none" stroke={navy} strokeWidth="0.09" />
        {isMini && <MiniSafeDots color="#fbbf24" stroke={navy} />}
      </svg>
    );
  }

  // 3. MADHUBANI FOLK (Attachment 2 standalone)
  if (theme === 'madhubani') {
    const ink = '#292019';
    const parchment = '#f8f3e7';
    const palette = {
      green: { frame: '#6ee7a8', leaf: '#9adbb5', secondary: '#bbf7d0', path: '#86d9ab' },
      yellow: { frame: '#f5b97b', leaf: '#f4c694', secondary: '#fde6c4', path: '#f0be84' },
      blue: { frame: '#38c7ec', leaf: '#82dff5', secondary: '#c5f2fc', path: '#5ccbe8' },
      red: { frame: '#d99e82', leaf: '#e5b9a3', secondary: '#f4ddd1', path: '#cf8e72' },
    };
    return (
      <svg viewBox="0 0 15 15" className="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="15" height="15" fill={parchment} />
        {YARDS.map((yard, idx) => {
          const p = palette[yard.color];
          const rot = idx === 0 ? -42 : idx === 1 ? 42 : idx === 2 ? -42 : 42;
          return (
            <g key={yard.color}>
              <rect x={yard.x} y={yard.y} width="6" height="6" fill={p.frame} stroke={ink} strokeWidth="0.07" />
              <path d={buildZigzagRectPath(yard.x + 0.56, yard.y + 0.56, 4.88, 4.88, 0.34, 0.14)} fill={parchment} stroke={ink} strokeWidth="0.045" />
              <path d={buildZigzagRectPath(yard.x + 0.95, yard.y + 0.95, 4.1, 4.1, 0.32, 0.12)} fill="none" stroke={ink} strokeWidth="0.075" />
              <MadhubaniLeafMotif cx={yard.cx} cy={yard.cy} rotation={rot} primary={p.leaf} secondary={p.secondary} ink={ink} />
              {yard.nests.map(([nx, ny], i) => (
                <circle key={i} cx={nx} cy={ny} r="0.54" fill={parchment} fillOpacity="0.65" stroke={ink} strokeWidth="0.06" strokeDasharray="0.16 0.08" />
              ))}
            </g>
          );
        })}
        {[1, 2, 3, 4, 5].map((i) => (
          <React.Fragment key={`mh-${i}`}>
            <rect x={i} y={7} width="1" height="1" fill={palette.green.path} fillOpacity="0.55" />
            <LotusBudTile x={i} y={7} rotation={90} fill={palette.green.frame} ink={ink} />
            <rect x={7} y={i} width="1" height="1" fill={palette.yellow.path} fillOpacity="0.55" />
            <LotusBudTile x={7} y={i} rotation={180} fill={palette.yellow.frame} ink={ink} />
            <rect x={14 - i} y={7} width="1" height="1" fill={palette.blue.path} fillOpacity="0.55" />
            <LotusBudTile x={14 - i} y={7} rotation={-90} fill={palette.blue.frame} ink={ink} />
            <rect x={7} y={14 - i} width="1" height="1" fill={palette.red.path} fillOpacity="0.55" />
            <LotusBudTile x={7} y={14 - i} rotation={0} fill={palette.red.frame} ink={ink} />
          </React.Fragment>
        ))}
        <rect x="1" y="6" width="1" height="1" fill={palette.green.frame} fillOpacity="0.82" />
        <rect x="8" y="1" width="1" height="1" fill={palette.yellow.frame} fillOpacity="0.82" />
        <rect x="13" y="8" width="1" height="1" fill={palette.blue.frame} fillOpacity="0.82" />
        <rect x="6" y="13" width="1" height="1" fill={palette.red.frame} fillOpacity="0.82" />
        {Array.from({ length: 16 }).map((_, i) => (
          <React.Fragment key={`mg-${i}`}>
            <line x1={i} y1="0" x2={i} y2="15" stroke={ink} strokeWidth="0.036" opacity="0.72" />
            <line x1="0" y1={i} x2="15" y2={i} stroke={ink} strokeWidth="0.036" opacity="0.72" />
          </React.Fragment>
        ))}
        <rect x="6" y="6" width="3" height="3" fill={parchment} stroke={ink} strokeWidth="0.075" />
        <polygon points="6.25,6.25 6.25,8.75 7.5,7.5" fill={palette.green.frame} stroke={ink} strokeWidth="0.06" />
        <polygon points="6.25,6.25 8.75,6.25 7.5,7.5" fill={palette.yellow.frame} stroke={ink} strokeWidth="0.06" />
        <polygon points="8.75,6.25 8.75,8.75 7.5,7.5" fill={palette.blue.frame} stroke={ink} strokeWidth="0.06" />
        <polygon points="6.25,8.75 8.75,8.75 7.5,7.5" fill={palette.red.frame} stroke={ink} strokeWidth="0.06" />
        <polygon points="7.5,6.8 8.2,7.5 7.5,8.2 6.8,7.5" fill={parchment} stroke={ink} strokeWidth="0.065" />
        {isMini && <MiniSafeDots color="#f59e0b" stroke={ink} />}
      </svg>
    );
  }

  // Shared parameterized renderer for the 6 premium unlockable themes
  const themeConfigs: Record<
    Exclude<BoardThemeId, 'royal_fusion' | 'petal' | 'madhubani'>,
    {
      boardBg: string;
      grid: string;
      innerPanel: string;
      accent: string;
      colors: { green: string; yellow: string; blue: string; red: string };
      starColor: string;
      isDark?: boolean;
      extra?: 'stars' | 'facets' | 'wood' | 'marble';
    }
  > = {
    royal_gold: {
      boardBg: '#111638',
      grid: '#f5c451',
      innerPanel: '#0b0f29',
      accent: '#f5c451',
      colors: { green: '#059669', yellow: '#d97706', blue: '#2563eb', red: '#be123c' },
      starColor: '#f5c451',
      isDark: true,
    },
    wooden: {
      boardBg: '#e8cfa6',
      grid: '#6b3e1a',
      innerPanel: '#f6ebd4',
      accent: '#78350f',
      colors: { green: '#166534', yellow: '#b45309', blue: '#1e3a8a', red: '#991b1b' },
      starColor: '#f59e0b',
      extra: 'wood',
    },
    marble: {
      boardBg: '#f4f4f6',
      grid: '#9ca3af',
      innerPanel: '#ffffff',
      accent: '#b45309',
      colors: { green: '#0f766e', yellow: '#ca8a04', blue: '#1d4ed8', red: '#be123c' },
      starColor: '#d97706',
      extra: 'marble',
    },
    diamond: {
      boardBg: '#e0f2fe',
      grid: '#38bdf8',
      innerPanel: '#f8fafc',
      accent: '#0284c7',
      colors: { green: '#0d9488', yellow: '#eab308', blue: '#0284c7', red: '#e11d48' },
      starColor: '#0ea5e9',
      extra: 'facets',
    },
    neon_cyber: {
      boardBg: '#09091f',
      grid: '#22d3ee',
      innerPanel: '#111132',
      accent: '#e879f9',
      colors: { green: '#10b981', yellow: '#facc15', blue: '#06b6d4', red: '#f43f5e' },
      starColor: '#e879f9',
      isDark: true,
    },
    galaxy: {
      boardBg: '#120a2c',
      grid: '#a78bfa',
      innerPanel: '#1a1040',
      accent: '#fde047',
      colors: { green: '#34d399', yellow: '#fbbf24', blue: '#38bdf8', red: '#fb7185' },
      starColor: '#fde047',
      isDark: true,
      extra: 'stars',
    },
  };

  const cfg = themeConfigs[theme];

  return (
    <svg viewBox="0 0 15 15" className="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="15" height="15" fill={cfg.boardBg} />

      {/* Subtle thematic textures */}
      {cfg.extra === 'marble' && (
        <g stroke="#d1d5db" strokeWidth="0.06" fill="none" opacity="0.65">
          <path d="M 0 6.5 Q 4 7.2 8 6.3 T 15 6.8" />
          <path d="M 6.2 0 Q 7.4 5 6.6 10 T 7.5 15" />
          <path d="M 0 8.5 Q 5 7.8 10 8.6 T 15 8.1" />
        </g>
      )}
      {cfg.extra === 'stars' && (
        <g fill="#fef9c3" opacity="0.7">
          {[[6.3, 0.4], [7.8, 1.2], [8.7, 3.3], [0.5, 6.4], [2.4, 7.6], [12.3, 7.2], [14.1, 6.3], [7.1, 13.8], [6.4, 11.4], [8.6, 10.6]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r="0.06" />
          ))}
        </g>
      )}
      {cfg.extra === 'wood' && (
        <g stroke="#8c5a2b" strokeWidth="0.03" opacity="0.16">
          {Array.from({ length: 15 }).map((_, i) => (
            <line key={i} x1="0" y1={i + 0.35} x2="15" y2={i + 0.35} />
          ))}
        </g>
      )}

      {/* 4 Yards */}
      {YARDS.map((yard) => {
        const fill = cfg.colors[yard.color];
        return (
          <g key={yard.color}>
            <rect x={yard.x} y={yard.y} width="6" height="6" fill={fill} />
            <rect x={yard.x + 0.65} y={yard.y + 0.65} width="4.7" height="4.7" rx="0.48" fill={cfg.innerPanel} stroke={cfg.accent} strokeWidth="0.09" />
            {cfg.extra === 'facets' && (
              <polygon
                points={`${yard.cx},${yard.y + 0.85} ${yard.x + 5.15},${yard.cy} ${yard.cx},${yard.y + 5.15} ${yard.x + 0.85},${yard.cy}`}
                fill={fill}
                opacity="0.18"
              />
            )}
            {yard.nests.map(([nx, ny], i) => (
              <g key={i}>
                <circle cx={nx} cy={ny} r="0.68" fill={fill} stroke={cfg.accent} strokeWidth="0.075" />
                <circle cx={nx} cy={ny} r="0.46" fill="none" stroke="#ffffff" strokeWidth="0.04" opacity="0.45" />
              </g>
            ))}
          </g>
        );
      })}

      {/* Home Run Lanes */}
      <rect x="1" y="7" width="5" height="1" fill={cfg.colors.green} />
      <rect x="7" y="1" width="1" height="5" fill={cfg.colors.yellow} />
      <rect x="9" y="7" width="5" height="1" fill={cfg.colors.blue} />
      <rect x="7" y="9" width="1" height="5" fill={cfg.colors.red} />

      {/* Start Tiles */}
      <rect x="1" y="6" width="1" height="1" fill={cfg.colors.green} />
      <rect x="8" y="1" width="1" height="1" fill={cfg.colors.yellow} />
      <rect x="13" y="8" width="1" height="1" fill={cfg.colors.blue} />
      <rect x="6" y="13" width="1" height="1" fill={cfg.colors.red} />

      {/* Center Home Triangles */}
      <polygon points="6,6 6,9 7.5,7.5" fill={cfg.colors.green} stroke={cfg.accent} strokeWidth="0.05" />
      <polygon points="6,6 9,6 7.5,7.5" fill={cfg.colors.yellow} stroke={cfg.accent} strokeWidth="0.05" />
      <polygon points="9,6 9,9 7.5,7.5" fill={cfg.colors.blue} stroke={cfg.accent} strokeWidth="0.05" />
      <polygon points="6,9 9,9 7.5,7.5" fill={cfg.colors.red} stroke={cfg.accent} strokeWidth="0.05" />
      <circle cx="7.5" cy="7.5" r="0.62" fill={cfg.innerPanel} stroke={cfg.accent} strokeWidth="0.08" />

      {/* Grid Lines */}
      {Array.from({ length: 16 }).map((_, i) => (
        <React.Fragment key={`tg-${i}`}>
          <line x1={i} y1="0" x2={i} y2="15" stroke={cfg.grid} strokeWidth="0.036" opacity={cfg.isDark ? 0.55 : 0.65} />
          <line x1="0" y1={i} x2="15" y2={i} stroke={cfg.grid} strokeWidth="0.036" opacity={cfg.isDark ? 0.55 : 0.65} />
        </React.Fragment>
      ))}

      {/* Strong zone frames */}
      <rect x="0" y="0" width="6" height="6" fill="none" stroke={cfg.accent} strokeWidth="0.09" />
      <rect x="9" y="0" width="6" height="6" fill="none" stroke={cfg.accent} strokeWidth="0.09" />
      <rect x="9" y="9" width="6" height="6" fill="none" stroke={cfg.accent} strokeWidth="0.09" />
      <rect x="0" y="9" width="6" height="6" fill="none" stroke={cfg.accent} strokeWidth="0.09" />
      <rect x="6" y="6" width="3" height="3" fill="none" stroke={cfg.accent} strokeWidth="0.09" />

      {isMini && <MiniSafeDots color={cfg.starColor} stroke={cfg.isDark ? '#0f172a' : '#1e293b'} />}
    </svg>
  );
};
