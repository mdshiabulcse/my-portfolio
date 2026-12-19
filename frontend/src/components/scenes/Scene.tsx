import { useId } from "react";
import { Boat, C, Farmer, Field, Fish, Hut, Lotus, Pad, Palm, Ripples, Sun, Swimmer, WaveBand } from "./parts";

export const SCENE_NAMES = ["land", "paddy", "river", "pond", "village", "strip", "wave"] as const;
export type SceneName = (typeof SCENE_NAMES)[number];

export function isSceneName(value: string | null | undefined): value is SceneName {
  return !!value && (SCENE_NAMES as readonly string[]).includes(value);
}

function SkyGradient({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.sa} />
          <stop offset="1" stopColor={C.tl} />
        </linearGradient>
      </defs>
    </>
  );
}

function Land({ sky }: { sky: string }) {
  return (
    <svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <SkyGradient id={sky} />
      <rect width="800" height="300" fill={`url(#${sky})`} />
      <Sun x={610} y={98} r={40} />
      <path d="M0 190 C120 140 220 172 330 150 S560 128 800 176 V300 H0Z" fill={C.s} opacity={0.55} />
      <path d="M0 214 C140 176 260 206 400 186 S650 172 800 200 V300 H0Z" fill={C.m} opacity={0.85} />
      <Palm x={64} y={216} h={92} />
      <Palm x={120} y={214} h={70} s={0.8} />
      <Palm x={748} y={206} h={84} s={-1} />
      <Field x1={0} x2={470} xt1={130} xt2={400} yt={214} yb={300} n={13} />
      <path
        d="M470 214 C560 222 610 240 660 258 S800 280 800 300 H520 C560 270 520 240 470 214Z"
        fill={C.sl}
      />
      <g stroke={C.f} strokeOpacity={0.35} fill="none" strokeWidth={1.5}>
        <path d="M560 262 q14 -6 28 0 t28 0" />
        <path d="M640 284 q14 -6 28 0 t28 0" />
        <path d="M600 250 q10 -4 20 0 t20 0" />
      </g>
      <Boat x={700} y={268} k={0.9} />
      <Fish x={600} y={262} k={0.9} rot={-25} />
      <Ripples x={600} y={270} rx={10} />
      <Farmer x={282} y={262} />
      <Farmer x={380} y={240} k={0.7} />
    </svg>
  );
}

function Pond() {
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="400" height="220" fill={C.sl} />
      <ellipse cx={200} cy={130} rx={230} ry={86} fill={C.s} opacity={0.5} />
      <path d="M0 0H400V50Q300 30 200 50T0 50Z" fill={C.m} opacity={0.8} />
      <Palm x={40} y={56} h={60} />
      <Ripples x={120} y={150} rx={16} />
      <Swimmer x={120} y={146} k={1.2} />
      <Pad x={260} y={150} rx={22} />
      <Pad x={310} y={176} rx={16} />
      <Pad x={220} y={185} rx={18} />
      <Lotus x={262} y={142} />
      <Lotus x={322} y={172} k={0.7} />
      <Ripples x={210} y={180} rx={18} />
    </svg>
  );
}

function River({ sky }: { sky: string }) {
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <SkyGradient id={sky} />
      <rect width="400" height="220" fill={`url(#${sky})`} />
      <Sun x={320} y={60} r={22} />
      <path d="M0 110 C80 88 160 102 240 90 S360 80 400 96 V220 H0Z" fill={C.m} opacity={0.8} />
      <path d="M0 128 C100 120 200 150 300 146 S400 170 400 170 V220 H0Z" fill={C.sl} />
      <path d="M0 152 C120 140 240 176 400 150 V220 H0Z" fill={C.s} opacity={0.6} />
      <g stroke={C.f} strokeOpacity={0.35} fill="none" strokeWidth={1.4}>
        <path d="M40 190 q12 -6 24 0 t24 0" />
        <path d="M250 200 q12 -6 24 0 t24 0" />
      </g>
      <Boat x={170} y={160} k={0.85} />
      <Fish x={290} y={170} k={0.9} rot={-20} />
      <Ripples x={290} y={182} rx={10} />
      <Palm x={30} y={118} h={56} />
    </svg>
  );
}

function Paddy({ sky }: { sky: string }) {
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <SkyGradient id={sky} />
      <rect width="400" height="220" fill={`url(#${sky})`} />
      <Sun x={320} y={52} r={20} />
      <path d="M0 92 C100 70 220 96 400 78 V220 H0Z" fill={C.m} opacity={0.8} />
      <Field x1={-20} x2={420} xt1={60} xt2={340} yt={100} yb={220} n={16} />
      <Farmer x={150} y={196} k={0.95} />
      <Farmer x={255} y={150} k={0.6} />
      <Palm x={36} y={100} h={48} />
    </svg>
  );
}

function Village({ sky }: { sky: string }) {
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <SkyGradient id={sky} />
      <rect width="400" height="220" fill={`url(#${sky})`} />
      <Sun x={90} y={86} r={32} />
      <path d="M0 120 C100 90 220 126 400 100 V220 H0Z" fill={C.s} opacity={0.6} />
      <path d="M0 150 C120 130 260 160 400 140 V220 H0Z" fill={C.m} />
      <Hut x={250} y={168} k={1.2} />
      <Palm x={330} y={170} h={86} />
      <Palm x={360} y={172} h={60} s={0.8} />
      <Palm x={170} y={176} h={64} />
      <path d="M0 190 C100 180 220 200 400 188 V220 H0Z" fill={C.f} opacity={0.7} />
    </svg>
  );
}

function Strip({ sky }: { sky: string }) {
  return (
    <svg viewBox="0 0 1200 92" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <SkyGradient id={sky} />
      <rect width="1200" height="92" fill={`url(#${sky})`} />
      <path d="M0 50 C200 20 400 60 600 38 S1000 22 1200 46 V92 H0Z" fill={C.s} opacity={0.6} />
      <path d="M0 66 C200 50 400 80 600 62 S1000 54 1200 68 V92 H0Z" fill={C.f} opacity={0.85} />
      {[100, 330, 620, 900, 1120].map((x) => (
        <Lotus key={x} x={x} y={76} k={0.6} />
      ))}
      <Fish x={450} y={70} k={0.7} rot={-15} />
    </svg>
  );
}

function Wave() {
  return (
    <svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <rect width="400" height="40" fill={C.sl} />
      <WaveBand y={22} a={10} color={C.s} opacity={0.8} />
      <WaveBand y={30} a={8} color={C.f} opacity={0.8} />
    </svg>
  );
}

interface SceneProps {
  name: SceneName;
  className?: string;
}

/** Inline-SVG village illustration. Rendered on the server; no client JS. */
export function Scene({ name, className = "" }: SceneProps) {
  const sky = `sky${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <div className={`scene ${className}`} aria-hidden="true">
      {name === "land" && <Land sky={sky} />}
      {name === "pond" && <Pond />}
      {name === "river" && <River sky={sky} />}
      {name === "paddy" && <Paddy sky={sky} />}
      {name === "village" && <Village sky={sky} />}
      {name === "strip" && <Strip sky={sky} />}
      {name === "wave" && <Wave />}
    </div>
  );
}
