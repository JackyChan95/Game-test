import { memo, type ReactElement } from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { seeded, seedOf } from './random';

// Portraits for the people of Wickhaven: head and shoulders in a round frame,
// drawn from a few shapes. The four sweethearts each carry their season in
// the background and colours (Dilly spring, Ansel summer, Juniper autumn,
// Theo winter); Wren has the sea. Townsfolk get simpler faces.

type Hair = 'bun' | 'bob' | 'waves' | 'beanie' | 'swept' | 'greyBun' | 'bald' | 'white' | 'cap' | 'fisher' | 'auburnBob';
type Eyes = 'round' | 'smile' | 'calm' | 'narrow' | 'kind';
type Mouth = 'smile' | 'grin' | 'smirk' | 'soft' | 'flat';
type Collar = 'cardigan' | 'apron' | 'coat' | 'rollneck' | 'seacoat' | 'plain' | 'suit' | 'jumper';
type Motif = 'blossom' | 'sun' | 'leaves' | 'snow' | 'sea' | 'none';

interface Look {
  skin: string;
  hair: string;
  hairStyle: Hair;
  eyes: Eyes;
  mouth: Mouth;
  clothes: string;
  collar: Collar;
  bg: [string, string];
  motif: Motif;
  accent: string;
  blush?: number;
  freckles?: boolean;
  beard?: boolean;
  mustache?: boolean;
  glasses?: boolean;
  browUp?: boolean;
  lines?: boolean;
}

const LOOKS: Record<string, Look> = {
  dilly: {
    skin: '#F3CFB3', hair: '#A4532E', hairStyle: 'bun', eyes: 'round', mouth: 'smile', clothes: '#8FAE82', collar: 'cardigan',
    bg: ['#F7D9E3', '#E6A9BE'], motif: 'blossom', accent: '#C2412F', blush: 0.4, freckles: true,
  },
  ansel: {
    skin: '#F2C6A2', hair: '#D7AE62', hairStyle: 'waves', eyes: 'smile', mouth: 'grin', clothes: '#F1E8D6', collar: 'apron',
    bg: ['#F8E3A0', '#E9B455'], motif: 'sun', accent: '#C88D2E', blush: 0.45, beard: true,
  },
  juniper: {
    skin: '#E9C29E', hair: '#2C221E', hairStyle: 'bob', eyes: 'narrow', mouth: 'smirk', clothes: '#8E3D2B', collar: 'coat',
    bg: ['#F0B47A', '#B9643A'], motif: 'leaves', accent: '#B9A3E3', browUp: true,
  },
  theo: {
    skin: '#7B4D33', hair: '#1D1917', hairStyle: 'beanie', eyes: 'calm', mouth: 'soft', clothes: '#2E4068', collar: 'rollneck',
    bg: ['#B5CBEA', '#5B6BA8'], motif: 'snow', accent: '#E9C46A',
  },
  wren: {
    skin: '#E3B48D', hair: '#DAD5CE', hairStyle: 'swept', eyes: 'kind', mouth: 'smile', clothes: '#4F7A6E', collar: 'seacoat',
    bg: ['#A9D3CA', '#4F8279'], motif: 'sea', accent: '#E3B341', lines: true, blush: 0.2,
  },
  margot: {
    skin: '#F1CDB0', hair: '#8E4527', hairStyle: 'auburnBob', eyes: 'round', mouth: 'soft', clothes: '#4A4E69', collar: 'suit',
    bg: ['#D9D3E6', '#9C93B8'], motif: 'none', accent: '#C2412F', freckles: true,
  },
  agathe: {
    skin: '#EBC6A6', hair: '#BDB8B2', hairStyle: 'greyBun', eyes: 'kind', mouth: 'flat', clothes: '#6C5B7B', collar: 'cardigan',
    bg: ['#E3D9EE', '#A897C2'], motif: 'none', accent: '#C9A96A', glasses: true, lines: true,
  },
  kettering: {
    skin: '#E8B996', hair: '#7A6656', hairStyle: 'bald', eyes: 'round', mouth: 'smile', clothes: '#33384A', collar: 'suit',
    bg: ['#E9DFC8', '#B9A27A'], motif: 'none', accent: '#D4AF37', mustache: true, blush: 0.3,
  },
  vantongeren: {
    skin: '#EFD2B8', hair: '#EEEAE4', hairStyle: 'white', eyes: 'narrow', mouth: 'flat', clothes: '#5C5148', collar: 'jumper',
    bg: ['#DDE3D3', '#9FAE8C'], motif: 'none', accent: '#8C7A66', glasses: true, lines: true,
  },
  marlo: {
    skin: '#D9A27E', hair: '#3B2A22', hairStyle: 'cap', eyes: 'round', mouth: 'grin', clothes: '#C46A3A', collar: 'jumper',
    bg: ['#F3D7B8', '#D49A66'], motif: 'none', accent: '#2E4068', freckles: true,
  },
  brannigans: {
    skin: '#E2A98A', hair: '#8A4B2F', hairStyle: 'fisher', eyes: 'smile', mouth: 'grin', clothes: '#2F5266', collar: 'jumper',
    bg: ['#CFE1EA', '#7FA3B6'], motif: 'sea', accent: '#E3B341', beard: true, blush: 0.35,
  },
  // The Coastal League.
  saltmarsh: {
    skin: '#D6A784', hair: '#7A6A58', hairStyle: 'bun', eyes: 'kind', mouth: 'flat', clothes: '#5E6B4A', collar: 'jumper',
    bg: ['#E3D6C2', '#A99BC8'], motif: 'leaves', accent: '#C9A96A', lines: true,
  },
  gullsreach: {
    skin: '#F0C9A8', hair: '#C46A3A', hairStyle: 'cap', eyes: 'smile', mouth: 'grin', clothes: '#E3B341', collar: 'seacoat',
    bg: ['#CFE6F3', '#7FB3D6'], motif: 'sea', accent: '#2E4068', freckles: true, blush: 0.35,
  },
  portember: {
    skin: '#C68E6A', hair: '#2B2321', hairStyle: 'swept', eyes: 'narrow', mouth: 'smile', clothes: '#5A2E2A', collar: 'suit',
    bg: ['#F4C7A8', '#C2643A'], motif: 'sun', accent: '#D4AF37', mustache: true, browUp: true,
  },
};

/** Whether this person has a drawn portrait (everyone else gets initials). */
export function hasPortrait(who: string): boolean {
  return who in LOOKS;
}

function shade(hex: string, amt: number): string {
  const h = hex.replace('#', '');
  const ch = (i: number) => {
    const v = parseInt(h.slice(i, i + 2), 16);
    const out = amt < 0 ? v * (1 + amt) : v + (255 - v) * amt;
    return Math.round(Math.max(0, Math.min(255, out))).toString(16).padStart(2, '0');
  };
  return `#${ch(0)}${ch(2)}${ch(4)}`;
}

function motif(kind: Motif, who: string, accent: string): ReactElement[] {
  const r = seeded(seedOf(who));
  const out: ReactElement[] = [];
  const spots = Array.from({ length: 7 }, () => ({ x: 6 + r() * 88, y: 6 + r() * 50, s: 2.2 + r() * 2.4, a: r() * 360 }));
  spots.forEach((p, i) => {
    const k = `m${i}`;
    if (kind === 'blossom') {
      out.push(
        <G key={k} opacity={0.55} transform={`rotate(${p.a.toFixed(0)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
          {[0, 72, 144, 216, 288].map((d) => (
            <Ellipse key={d} cx={p.x} cy={p.y - p.s * 0.6} rx={p.s * 0.45} ry={p.s * 0.7} fill="#FFFFFF" transform={`rotate(${d} ${p.x} ${p.y})`} />
          ))}
          <Circle cx={p.x} cy={p.y} r={p.s * 0.28} fill="#F2C14E" />
        </G>,
      );
    } else if (kind === 'leaves') {
      out.push(
        <Path
          key={k}
          d={`M ${p.x} ${p.y - p.s} Q ${p.x + p.s} ${p.y} ${p.x} ${p.y + p.s} Q ${p.x - p.s} ${p.y} ${p.x} ${p.y - p.s} Z`}
          fill={i % 2 ? '#F6D08A' : '#E58A4E'}
          opacity={0.6}
          transform={`rotate(${p.a.toFixed(0)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
        />,
      );
    } else if (kind === 'snow') {
      out.push(
        <G key={k} opacity={0.7} stroke="#FFFFFF" strokeWidth={0.7} strokeLinecap="round">
          {[0, 60, 120].map((d) => (
            <Line key={d} x1={p.x - p.s * 0.7} y1={p.y} x2={p.x + p.s * 0.7} y2={p.y} transform={`rotate(${d} ${p.x} ${p.y})`} />
          ))}
        </G>,
      );
    } else if (kind === 'sun' && i < 1) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        out.push(
          <Line key={`ray${a}`} x1={18 + Math.cos(ang) * 9} y1={16 + Math.sin(ang) * 9} x2={18 + Math.cos(ang) * 15} y2={16 + Math.sin(ang) * 15} stroke="#FFF7D6" strokeWidth={1.4} strokeLinecap="round" opacity={0.75} />,
        );
      }
      out.push(<Circle key="sun" cx={18} cy={16} r={6.5} fill="#FFF7D6" opacity={0.85} />);
    } else if (kind === 'sun' && i < 4) {
      // A couple of bees.
      out.push(
        <G key={k} opacity={0.75}>
          <Ellipse cx={p.x} cy={p.y} rx={1.8} ry={1.2} fill="#3B2A1A" />
          <Ellipse cx={p.x - 0.6} cy={p.y} rx={0.5} ry={1.1} fill="#F2C14E" />
          <Ellipse cx={p.x + 0.3} cy={p.y - 1.4} rx={1.1} ry={0.7} fill="#FFFFFF" opacity={0.8} />
        </G>,
      );
    } else if (kind === 'sea' && i < 3) {
      const y = 14 + i * 9;
      out.push(
        <Path key={k} d={`M 4 ${y} q 6 -3 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0`} stroke="#FFFFFF" strokeWidth={0.9} fill="none" opacity={0.45} />,
      );
    }
  });
  if (kind === 'none') out.push(<Circle key="glow" cx={50} cy={38} r={34} fill={accent} opacity={0.08} />);
  return out;
}

function backHair(l: Look, hair: string): ReactElement | null {
  switch (l.hairStyle) {
    case 'bob':
      return <Path d="M 31.5 48 C 30 28 40 21.5 50 21.5 C 60 21.5 70 28 68.5 48 L 69 60 C 66 62.5 62 61 61 57 L 39 57 C 38 61 34 62.5 31 60 Z" fill={hair} />;
    case 'auburnBob':
      return <Path d="M 32 48 C 31 28 40 22 50 22 C 60 22 69 28 68 48 L 68 57 C 65 59 62 58 61 55 L 39 55 C 38 58 35 59 32 57 Z" fill={hair} />;
    case 'swept':
      return (
        <G>
          <Ellipse cx={62} cy={27} rx={6.5} ry={5.5} fill={hair} />
          <Path d="M 33 47 C 31 30 40 22.5 50 22.5 C 61 22.5 69 30 67 47 Z" fill={hair} />
        </G>
      );
    case 'greyBun':
      return <Circle cx={50} cy={20} r={7} fill={hair} />;
    default:
      return null;
  }
}

function frontHair(l: Look, hair: string): ReactElement | null {
  const dark = shade(hair, -0.18);
  switch (l.hairStyle) {
    case 'bun':
      return (
        <G>
          <Circle cx={50} cy={19} r={7.5} fill={hair} />
          <Circle cx={45} cy={17} r={3.2} fill={hair} />
          <Circle cx={55.5} cy={16.5} r={3.4} fill={hair} />
          {/* A pencil through the bun. */}
          <Line x1={40} y1={13.5} x2={60} y2={22.5} stroke="#E9B949" strokeWidth={2} strokeLinecap="round" />
          <Line x1={59} y1={22} x2={61} y2={23} stroke="#E79AA0" strokeWidth={2} strokeLinecap="round" />
          <Path d="M 33.5 45 C 32.5 28 41 22 50 22 C 59 22 67.5 28 66.5 45 C 64 36 59 31 52 30.5 C 45 30 38 34.5 33.5 45 Z" fill={hair} />
          <Path d="M 52 30.5 C 47 31 43 33 40.5 36.5" stroke={dark} strokeWidth={0.8} fill="none" />
          <Circle cx={33.6} cy={42} r={2.4} fill={hair} />
          <Circle cx={66.4} cy={42} r={2.4} fill={hair} />
        </G>
      );
    case 'bob':
      return (
        <G>
          <Path d="M 33 41 C 34 27 44 22 52 22.5 C 61 23 67 30 67 41 C 61 33 53 29.5 45 32.5 C 40 34.5 36 37.5 33 41 Z" fill={hair} />
          <Path d="M 45 32.5 C 41 34 37.5 36.5 34.5 39.5" stroke="#4A3B34" strokeWidth={0.7} fill="none" />
        </G>
      );
    case 'auburnBob':
      return <Path d="M 33.5 40 C 35 28 43 23 50 23 C 58 23 65.5 28 66.5 40 C 62 34 56 31.5 50 31.5 C 44 31.5 38 34 33.5 40 Z" fill={hair} />;
    case 'waves':
      return (
        <G>
          <Path d="M 33.5 43 C 32 28 41 21 50 21 C 59 21 68 28 66.5 43 C 65 37 63 33 60 31 C 57 33 53 33 50 31.5 C 47 33 43 33 40 31 C 37 33 35 37 33.5 43 Z" fill={hair} />
          <Path d="M 38 27 q 3 -3 6 0 M 47 24.5 q 3 -3 6 0 M 56 26.5 q 3 -3 6 0" stroke={dark} strokeWidth={0.8} fill="none" />
        </G>
      );
    case 'beanie':
      return (
        <G>
          <Path d="M 33.5 41 C 33 33 34 30 35 28.5 L 65 28.5 C 66 30 67 33 66.5 41 Z" fill={hair} />
          <Path d="M 32.5 36 C 32 22 40 15 50 15 C 60 15 68 22 67.5 36 Z" fill={l.clothes} />
          <Rect x={32} y={31.5} width={36} height={7} rx={3} fill={shade(l.clothes, 0.18)} />
          {[36, 40, 44, 48, 52, 56, 60, 64].map((x) => (
            <Line key={x} x1={x} y1={32.5} x2={x} y2={37.5} stroke={shade(l.clothes, -0.15)} strokeWidth={0.6} />
          ))}
          <Line x1={33} y1={28} x2={67} y2={28} stroke={l.accent} strokeWidth={0.9} opacity={0.9} />
          <Circle cx={50} cy={14} r={3.2} fill={shade(l.clothes, 0.22)} />
        </G>
      );
    case 'swept':
      return (
        <G>
          <Path d="M 34 42 C 33 30 41 23.5 50 23.5 C 59 23.5 67 30 66 42 C 63 33 57 29 50 29 C 43 29 37 33 34 42 Z" fill={hair} />
          <Path d="M 40 28 C 46 25 55 25 61 29 M 38 32 C 45 28 56 28 63 33" stroke={shade(hair, -0.2)} strokeWidth={0.7} fill="none" />
        </G>
      );
    case 'greyBun':
      return <Path d="M 34 42 C 33 30 41 24 50 24 C 59 24 67 30 66 42 C 62 34 57 31 50 31 C 43 31 38 34 34 42 Z" fill={hair} />;
    case 'bald':
      return (
        <G>
          <Path d="M 34 46 C 33.5 41 34 38 35.5 36.5 L 37 44 Z M 66 46 C 66.5 41 66 38 64.5 36.5 L 63 44 Z" fill={hair} />
          <Ellipse cx={45} cy={30} rx={4} ry={2} fill="#FFFFFF" opacity={0.25} />
        </G>
      );
    case 'white':
      return (
        <G>
          <Path d="M 33 44 C 30 34 33 24 42 22 C 46 18 56 18 60 22 C 68 24 71 34 67 44 C 64 36 60 31 50 31 C 41 31 36 36 33 44 Z" fill={hair} />
        </G>
      );
    case 'cap':
      return (
        <G>
          <Path d="M 34 42 C 34 34 36 31 38 30 L 62 30 C 64 31 66 34 66 42 Z" fill={hair} />
          <Path d="M 32 32 C 32 21 40 17 50 17 C 60 17 68 21 68 32 Z" fill={l.accent} />
          <Path d="M 48 31 C 58 30 68 31 74 34 C 68 35.5 58 35 48 34 Z" fill={shade(l.accent, -0.2)} />
        </G>
      );
    case 'fisher':
      return (
        <G>
          <Path d="M 34 42 C 34 35 36 32 38 31 L 62 31 C 64 32 66 35 66 42 Z" fill={hair} />
          <Path d="M 30 33 C 31 23 40 19 50 19 C 60 19 69 23 70 33 Z" fill="#E3B341" />
          <Path d="M 27 33.5 C 40 31 60 31 73 33.5 C 60 36.5 40 36.5 27 33.5 Z" fill={shade('#E3B341', -0.15)} />
        </G>
      );
  }
}

function body(l: Look): ReactElement {
  const c = l.clothes;
  const neckShade = shade(l.skin, -0.12);
  const shoulders = 'M 12 100 C 13 82 27 73.5 42 70.5 L 58 70.5 C 73 73.5 87 82 88 100 Z';
  const parts: ReactElement[] = [
    <Path key="neck" d="M 44 57 L 56 57 L 57.5 72 L 42.5 72 Z" fill={neckShade} />,
    <Path key="body" d={shoulders} fill={c} />,
  ];
  switch (l.collar) {
    case 'cardigan':
      parts.push(<Path key="v" d="M 42 70.5 L 50 86 L 58 70.5 Z" fill={shade(c, 0.35)} />);
      parts.push(<Path key="edge" d="M 42 70.5 L 50 86 M 58 70.5 L 50 86 L 50 100" stroke={shade(c, -0.2)} strokeWidth={1.1} fill="none" />);
      parts.push(<Circle key="b1" cx={51.5} cy={91} r={1} fill={shade(c, -0.3)} />);
      if (l.hairStyle === 'bun') {
        // Dilly's red postal scarf.
        parts.push(<Path key="scarf" d="M 40 67 C 45 72 55 72 60 67 L 61 71.5 C 55 76 45 76 39 71.5 Z" fill={l.accent} />);
        parts.push(<Path key="tail" d="M 55 73 L 59 86 L 54.5 85 Z" fill={shade(l.accent, -0.12)} />);
      }
      break;
    case 'apron':
      parts.push(<Path key="shirt" d="M 42 70.5 L 50 79 L 58 70.5 Z" fill={shade(c, -0.08)} />);
      parts.push(<Path key="strapL" d="M 38 72 L 44 100" stroke={l.accent} strokeWidth={4.2} />);
      parts.push(<Path key="strapR" d="M 62 72 L 56 100" stroke={l.accent} strokeWidth={4.2} />);
      parts.push(<Rect key="bib" x={41} y={86} width={18} height={14} rx={2} fill={l.accent} />);
      // A bee pin.
      parts.push(<Ellipse key="bee" cx={60.5} cy={80} rx={1.8} ry={1.2} fill="#3B2A1A" />);
      parts.push(<Ellipse key="beeY" cx={60} cy={80} rx={0.5} ry={1.1} fill="#F2C14E" />);
      // Flour on the shirt.
      parts.push(<Ellipse key="flour" cx={30} cy={88} rx={3} ry={1.6} fill="#FFFFFF" opacity={0.6} />);
      break;
    case 'coat':
      parts.push(<Path key="shirt" d="M 43 70 L 50 80 L 57 70 L 55 66 L 45 66 Z" fill="#F4F1EA" />);
      parts.push(<Path key="colL" d="M 41 64 L 43 71 L 37 86 L 31 76 Z" fill={shade(c, 0.12)} />);
      parts.push(<Path key="colR" d="M 59 64 L 57 71 L 63 86 L 69 76 Z" fill={shade(c, 0.12)} />);
      parts.push(<Line key="seam" x1={50} y1={80} x2={50} y2={100} stroke={shade(c, -0.25)} strokeWidth={1} />);
      // A starthistle pin.
      parts.push(<Circle key="pin" cx={64} cy={84} r={2.2} fill={l.accent} />);
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        parts.push(<Line key={`sp${a}`} x1={64} y1={84} x2={64 + Math.cos(ang) * 3.6} y2={84 + Math.sin(ang) * 3.6} stroke={l.accent} strokeWidth={0.6} />);
      }
      break;
    case 'rollneck':
      parts.push(<Rect key="roll" x={41} y={62} width={18} height={10} rx={4.5} fill={shade(c, 0.12)} />);
      for (let x = 43; x < 58; x += 3) parts.push(<Line key={`r${x}`} x1={x} y1={63} x2={x} y2={71} stroke={shade(c, -0.1)} strokeWidth={0.6} />);
      parts.push(<Path key="knit" d="M 30 86 q 4 -2 8 0 M 62 86 q 4 -2 8 0" stroke={shade(c, 0.15)} strokeWidth={0.8} fill="none" />);
      break;
    case 'seacoat':
      parts.push(<Path key="lapL" d="M 42 70 L 50 84 L 36 92 L 30 78 Z" fill={shade(c, 0.15)} />);
      parts.push(<Path key="lapR" d="M 58 70 L 50 84 L 64 92 L 70 78 Z" fill={shade(c, 0.15)} />);
      parts.push(<Path key="scarf" d="M 41 66 C 46 71 54 71 59 66 L 60 71 C 54 75 46 75 40 71 Z" fill={l.accent} />);
      parts.push(<Circle key="btn" cx={50} cy={92} r={1.3} fill="#D9C27A" />);
      break;
    case 'suit':
      parts.push(<Path key="shirt" d="M 43 70.5 L 50 84 L 57 70.5 Z" fill="#F4F1EA" />);
      parts.push(<Path key="lapels" d="M 43 70.5 L 50 84 L 46 92 L 38 76 Z M 57 70.5 L 50 84 L 54 92 L 62 76 Z" fill={shade(c, 0.12)} />);
      if (l.mustache) parts.push(<Path key="chain" d="M 38 80 Q 50 96 62 80" stroke={l.accent} strokeWidth={1.6} fill="none" />);
      else parts.push(<Path key="tie" d="M 50 74 L 52 79 L 50 90 L 48 79 Z" fill={l.accent} />);
      break;
    case 'jumper':
      parts.push(<Path key="neckline" d="M 42 70.5 C 45 74 55 74 58 70.5" stroke={shade(c, -0.2)} strokeWidth={1.4} fill="none" />);
      break;
    default:
      break;
  }
  return <G>{parts}</G>;
}

function face(l: Look): ReactElement[] {
  const ink = '#2B2420';
  const skinDark = shade(l.skin, -0.18);
  const brow = shade(l.hair === '#DAD5CE' || l.hair === '#EEEAE4' || l.hair === '#BDB8B2' ? '#8C8378' : l.hair, -0.25);
  const els: ReactElement[] = [];
  // Ears and face.
  els.push(<Ellipse key="earL" cx={34.6} cy={46.5} rx={2.6} ry={3.9} fill={l.skin} />);
  els.push(<Ellipse key="earR" cx={65.4} cy={46.5} rx={2.6} ry={3.9} fill={l.skin} />);
  els.push(<Ellipse key="face" cx={50} cy={44.5} rx={15.6} ry={18.6} fill={l.skin} />);
  if (l.beard) {
    els.push(<Path key="beard" d="M 34.8 47 C 35 60 42 67.5 50 67.5 C 58 67.5 65 60 65.2 47 C 62.5 55 58 57.5 50 57.5 C 42 57.5 37.5 55 34.8 47 Z" fill={l.hair} />);
  }
  // Brows.
  const browL = l.browUp ? 'M 40.5 39.5 Q 43.5 37.6 47 39.4' : 'M 40.8 40.8 Q 43.8 39.6 47 40.6';
  els.push(<Path key="bL" d={browL} stroke={brow} strokeWidth={1.3} strokeLinecap="round" fill="none" />);
  els.push(<Path key="bR" d="M 53 40.6 Q 56.2 39.6 59.2 40.8" stroke={brow} strokeWidth={1.3} strokeLinecap="round" fill="none" />);
  // Eyes.
  for (const [i, x] of [43.8, 56.2].entries()) {
    const k = `e${i}`;
    if (l.eyes === 'smile') {
      els.push(<Path key={k} d={`M ${x - 2.2} 46.6 Q ${x} 44.2 ${x + 2.2} 46.6`} stroke={ink} strokeWidth={1.3} strokeLinecap="round" fill="none" />);
    } else if (l.eyes === 'calm') {
      els.push(<Ellipse key={k} cx={x} cy={46.6} rx={1.7} ry={1.5} fill={ink} />);
      els.push(<Path key={`${k}l`} d={`M ${x - 2.4} 45.6 Q ${x} 44.3 ${x + 2.4} 45.6`} stroke={ink} strokeWidth={1.1} strokeLinecap="round" fill="none" />);
      els.push(<Path key={`${k}u`} d={`M ${x - 2} 49 Q ${x} 49.8 ${x + 2} 49`} stroke={skinDark} strokeWidth={0.7} strokeLinecap="round" fill="none" />);
    } else if (l.eyes === 'narrow') {
      els.push(<Ellipse key={k} cx={x} cy={46.4} rx={1.8} ry={1.5} fill={ink} />);
      els.push(<Path key={`${k}l`} d={`M ${x - 2.4} 45.4 L ${x + 2.4} 45.1`} stroke={ink} strokeWidth={1} strokeLinecap="round" />);
      els.push(<Circle key={`${k}h`} cx={x + 0.5} cy={45.9} r={0.45} fill="#FFFFFF" />);
    } else {
      els.push(<Ellipse key={k} cx={x} cy={46.2} rx={1.75} ry={2.15} fill={ink} />);
      els.push(<Circle key={`${k}h`} cx={x + 0.55} cy={45.5} r={0.55} fill="#FFFFFF" />);
    }
  }
  if (l.lines) {
    els.push(<Path key="cfL" d="M 39 46 l -1.6 -0.8 M 39 47.4 l -1.8 0.4" stroke={skinDark} strokeWidth={0.6} strokeLinecap="round" />);
    els.push(<Path key="cfR" d="M 61 46 l 1.6 -0.8 M 61 47.4 l 1.8 0.4" stroke={skinDark} strokeWidth={0.6} strokeLinecap="round" />);
  }
  if (l.glasses) {
    els.push(<Circle key="gL" cx={43.8} cy={46.4} r={3.8} stroke="#5E584F" strokeWidth={0.9} fill="#FFFFFF" fillOpacity={0.12} />);
    els.push(<Circle key="gR" cx={56.2} cy={46.4} r={3.8} stroke="#5E584F" strokeWidth={0.9} fill="#FFFFFF" fillOpacity={0.12} />);
    els.push(<Line key="gB" x1={47.6} y1={46} x2={52.4} y2={46} stroke="#5E584F" strokeWidth={0.9} />);
  }
  // Nose.
  els.push(<Path key="nose" d="M 50.2 47.5 Q 52 51.6 49.4 52.4" stroke={skinDark} strokeWidth={1} strokeLinecap="round" fill="none" />);
  // Cheeks and freckles.
  if (l.blush) {
    els.push(<Circle key="cL" cx={40.4} cy={52.6} r={3.1} fill="#E8837A" opacity={l.blush} />);
    els.push(<Circle key="cR" cx={59.6} cy={52.6} r={3.1} fill="#E8837A" opacity={l.blush} />);
  }
  if (l.freckles) {
    for (const [x, y] of [[41, 51], [43, 52.3], [45, 50.8], [55, 50.8], [57, 52.3], [59, 51]]) {
      els.push(<Circle key={`f${x}`} cx={x} cy={y} r={0.45} fill={skinDark} opacity={0.8} />);
    }
  }
  if (l.mustache) {
    els.push(<Path key="mus" d="M 44 55 Q 47 52.8 50 54.4 Q 53 52.8 56 55 Q 53 56.2 50 55.4 Q 47 56.2 44 55 Z" fill={l.hair} />);
  }
  // Mouth.
  const lip = '#8E4A3C';
  if (l.mouth === 'grin') {
    els.push(<Path key="m" d="M 45 55.6 Q 50 61.6 55 55.6 Z" fill="#7A3B33" />);
    els.push(<Path key="t" d="M 46 56 Q 50 57.4 54 56" stroke="#FFFFFF" strokeWidth={0.9} fill="none" />);
  } else if (l.mouth === 'smirk') {
    els.push(<Path key="m" d="M 46 56.6 Q 50.5 57.8 54.6 55.2" stroke={lip} strokeWidth={1.2} strokeLinecap="round" fill="none" />);
  } else if (l.mouth === 'soft') {
    els.push(<Path key="m" d="M 46.6 56.4 Q 50 58.2 53.4 56.4" stroke={lip} strokeWidth={1.2} strokeLinecap="round" fill="none" />);
  } else if (l.mouth === 'flat') {
    els.push(<Path key="m" d="M 46.6 56.8 Q 50 57.4 53.4 56.8" stroke={lip} strokeWidth={1.1} strokeLinecap="round" fill="none" />);
  } else {
    els.push(<Path key="m" d="M 45.6 56 Q 50 59.8 54.4 56" stroke={lip} strokeWidth={1.25} strokeLinecap="round" fill="none" />);
  }
  if (l.collar === 'apron') els.push(<Ellipse key="smudge" cx={58.5} cy={41} rx={2} ry={1} fill="#FFFFFF" opacity={0.55} />);
  return els;
}

/** A round portrait. Unknown people get their initial on a soft disc. */
export const Avatar = memo(function Avatar({ who, size = 40, name, ring }: { who: string; size?: number; name?: string; ring?: string }) {
  const l = LOOKS[who];
  const clip = `av-clip-${who}`;
  const bgId = `av-bg-${who}`;
  if (!l) {
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityElementsHidden importantForAccessibility="no">
        <Circle cx={50} cy={50} r={48} fill="#3A4258" stroke={ring ?? 'none'} strokeWidth={ring ? 4 : 0} />
        <Path d="M 22 92 C 26 70 40 64 50 64 C 60 64 74 70 78 92 Z" fill="#59627A" />
        <Circle cx={50} cy={42} r={15} fill="#59627A" />
        {name ? null : null}
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityElementsHidden importantForAccessibility="no">
      <Defs>
        <ClipPath id={clip}>
          <Circle cx={50} cy={50} r={48} />
        </ClipPath>
        <LinearGradient id={bgId} x1="0" y1="0" x2="0.3" y2="1">
          <Stop offset="0" stopColor={l.bg[0]} />
          <Stop offset="1" stopColor={l.bg[1]} />
        </LinearGradient>
      </Defs>
      <G clipPath={`url(#${clip})`}>
        <Rect x={0} y={0} width={100} height={100} fill={`url(#${bgId})`} />
        {motif(l.motif, who, l.accent)}
        {/* Framed a little closer than drawn, so faces read at chip size. */}
        <G transform="translate(50 54) scale(1.17) translate(-50 -50)">
          {backHair(l, l.hair)}
          {body(l)}
          {face(l)}
          {frontHair(l, l.hair)}
        </G>
      </G>
      <Circle cx={50} cy={50} r={48} fill="none" stroke={ring ?? 'rgba(255,255,255,0.35)'} strokeWidth={ring ? 4 : 1.5} />
    </Svg>
  );
});
