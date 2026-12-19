import type { ReactElement } from "react";

export const C = {
  f: "#2D6A4F",
  fd: "#1f4d39",
  s: "#95D5B2",
  sl: "#DDF1E5",
  t: "#E07A5F",
  tl: "#F8E2D9",
  sa: "#F4F1DE",
  o: "#1B2621",
  m: "#6cc096",
} as const;

/** Small deterministic PRNG so that server renders are stable. */
export function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return (a - 1) / 2147483646;
  };
}

export function Palm({ x, y, h, s = 1 }: { x: number; y: number; h: number; s?: number }) {
  const fronds: [number, number][] = [
    [-34, 6],
    [-24, -10],
    [-6, -18],
    [20, -12],
    [32, 4],
  ];
  return (
    <g stroke={C.fd} strokeLinecap="round" fill="none">
      <path
        d={`M${x} ${y} C${x + 5 * s} ${y - h * 0.4} ${x + 2 * s} ${y - h * 0.7} ${x + 9 * s} ${y - h}`}
        strokeWidth={4.5}
      />
      {fronds.map(([dx, dy]) => (
        <path
          key={dx}
          d={`M${x + 9 * s} ${y - h} q${dx * s * 0.5} ${dy - 10} ${dx * s} ${dy + 16}`}
          strokeWidth={3.4}
        />
      ))}
    </g>
  );
}

export function Sun({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r * 1.7} fill={C.t} opacity={0.16} />
      <circle cx={x} cy={y} r={r} fill={C.t} />
    </>
  );
}

export function Ripples({ x, y, rx }: { x: number; y: number; rx: number }) {
  return (
    <>
      {[1, 1.7, 2.5].map((k, i) => (
        <ellipse
          key={k}
          cx={x}
          cy={y}
          rx={rx * k}
          ry={rx * k * 0.28}
          fill="none"
          stroke={C.f}
          strokeOpacity={0.4 - i * 0.1}
          strokeWidth={1.4}
        />
      ))}
    </>
  );
}

export function Lotus({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse cx={0} cy={6} rx={22} ry={7} fill={C.f} opacity={0.85} />
      {[-50, -25, 0, 25, 50].map((a) => (
        <ellipse
          key={a}
          cx={0}
          cy={-8}
          rx={5}
          ry={13}
          fill={C.tl}
          stroke={C.t}
          strokeWidth={1.3}
          transform={`rotate(${a} 0 4)`}
        />
      ))}
      <circle cx={0} cy={-2} r={3.2} fill={C.t} />
    </g>
  );
}

export function Pad({ x, y, rx }: { x: number; y: number; rx: number }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.35} fill={C.f} opacity={0.8} />;
}

export function Fish({ x, y, k = 1, rot = 0 }: { x: number; y: number; k?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <path d="M-14 0 q12 -13 26 0 q-14 13 -26 0z" fill={C.t} />
      <path d="M12 0 l10 -8 v16z" fill={C.t} />
      <circle cx={-7} cy={-2} r={1.6} fill={C.o} />
    </g>
  );
}

export function Boat({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-38 0 q38 22 76 0 l-9 11 q-29 8 -58 0z" fill={C.o} />
      <circle cx={-2} cy={-23} r={6} fill={C.o} />
      <path d="M-2 -17 l-1 15" stroke={C.o} strokeWidth={6} strokeLinecap="round" />
      <path d="M-16 -32 L-2 -42 L12 -32Z" fill={C.t} />
      <path d="M2 -14 L40 -38" stroke={C.o} strokeWidth={2} />
      <path d="M40 -38 V8" stroke={C.o} strokeWidth={1} opacity={0.6} />
    </g>
  );
}

export function Farmer({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-17 -36 L0 -54 L17 -36Z" fill={C.t} />
      <circle cx={0} cy={-31} r={6.5} fill={C.o} />
      <path d="M0 -24 Q16 -14 9 0" stroke={C.o} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M9 0 L-4 20 M9 0 L19 20" stroke={C.o} strokeWidth={5.5} strokeLinecap="round" />
      <path d="M12 -14 Q22 -2 22 9" stroke={C.o} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      <path
        d="M22 9 l-4 -9 m4 9 l2 -10 m-2 10 l6 -8"
        stroke={C.f}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </g>
  );
}

export function Swimmer({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle cx={0} cy={-4} r={7} fill={C.o} />
      <path
        d="M-4 3 q-14 -6 -24 3 M5 3 q14 -8 26 0"
        stroke={C.o}
        strokeWidth={4.5}
        fill="none"
        strokeLinecap="round"
      />
      <Ripples x={0} y={6} rx={13} />
    </g>
  );
}

export function Hut({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-26} y={-22} width={52} height={24} fill={C.sl} stroke={C.fd} strokeWidth={1.5} />
      <path d="M-34 -22 L0 -48 L34 -22Z" fill={C.o} />
      <rect x={-6} y={-14} width={12} height={16} fill={C.t} />
    </g>
  );
}

interface FieldProps {
  x1: number;
  x2: number;
  xt1: number;
  xt2: number;
  yt: number;
  yb: number;
  n: number;
}

/** Perspective rice field: furrow lines plus rows of seedlings. */
export function Field({ x1, x2, xt1, xt2, yt, yb, n }: FieldProps) {
  const lines: ReactElement[] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    lines.push(
      <line
        key={`l${i}`}
        x1={x1 + (x2 - x1) * f}
        y1={yb}
        x2={xt1 + (xt2 - xt1) * f}
        y2={yt}
        stroke={C.f}
        strokeOpacity={0.28}
        strokeWidth={1.2}
      />,
    );
  }
  const plants: ReactElement[] = [];
  for (let j = 1; j <= 9; j++) {
    const t = j / 10;
    const y = yt + (yb - yt) * t * t;
    const xa = xt1 + (x1 - xt1) * t * t;
    const xb = xt2 + (x2 - xt2) * t * t;
    const k = 0.35 + t * 1.2;
    for (let i = 0; i < n; i++) {
      const px = xa + (xb - xa) * ((i + 0.5) / n);
      plants.push(
        <path
          key={`p${j}-${i}`}
          d={`M${px} ${y} l${-2 * k} ${-4 * k} M${px} ${y} l0 ${-5 * k} M${px} ${y} l${2 * k} ${-4 * k}`}
          stroke={C.f}
          strokeWidth={0.9 + t * 0.8}
          strokeLinecap="round"
          fill="none"
        />,
      );
    }
  }
  return (
    <>
      <polygon points={`${x1},${yb} ${x2},${yb} ${xt2},${yt} ${xt1},${yt}`} fill="#b9e3cb" />
      {lines}
      {plants}
    </>
  );
}

export function WaveBand({ y, a, color, opacity }: { y: number; a: number; color: string; opacity: number }) {
  return (
    <path
      d={`M0 ${y} q50 ${-a} 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 V400 H0z`}
      fill={color}
      opacity={opacity}
    />
  );
}
