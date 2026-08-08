// Six simple, original flat-design scene illustrations for Picture
// Description mode. Order must match backend/src/services/coach-prompt.service.ts
// PICTURE_SCENES exactly - the current scene index is derived independently
// on both sides from "how many coach turns happened so far", not passed
// explicitly, so the two lists have to stay in the same order.

export interface PictureSceneMeta {
  id: string;
  title: string;
}

export const PICTURE_SCENE_META: PictureSceneMeta[] = [
  { id: "office-meeting", title: "Office Meeting" },
  { id: "kitchen", title: "Home Kitchen" },
  { id: "park", title: "City Park" },
  { id: "server-room", title: "Data Center" },
  { id: "airport", title: "Airport Departure Area" },
  { id: "market", title: "Grocery Market" },
];

const PALETTE = {
  bg: "#1A2028",
  panel: "#0A0D10",
  accent: "#2FA8FF",
  up: "#2FD675",
  warn: "#F5A623",
  down: "#FF5C5C",
  muted: "#7C8A99",
  light: "#E8EDF2",
};

function Person({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <circle cx={String(x)} cy={String(y)} r="16" fill={color} />
      <rect x={String(x - 18)} y={String(y + 14)} width="36" height="45" rx="10" fill={color} />
    </g>
  );
}

export function PictureSceneSvg({ id }: { id: string }) {
  switch (id) {
    case "office-meeting":
      return (
        <svg viewBox="0 0 400 260" className="w-full">
          <rect width="400" height="260" fill={PALETTE.bg} />
          <rect x="280" y="20" width="100" height="80" rx="4" fill={PALETTE.panel} />
          <rect x="295" y="55" width="14" height="35" fill={PALETTE.accent} opacity="0.5" />
          <rect x="315" y="40" width="14" height="50" fill={PALETTE.accent} opacity="0.6" />
          <rect x="335" y="65" width="14" height="25" fill={PALETTE.accent} opacity="0.4" />
          <rect x="355" y="45" width="14" height="45" fill={PALETTE.accent} opacity="0.5" />
          <rect x="30" y="20" width="120" height="80" rx="4" fill={PALETTE.light} />
          <rect x="45" y="70" width="14" height="20" fill={PALETTE.up} />
          <rect x="65" y="55" width="14" height="35" fill={PALETTE.warn} />
          <rect x="85" y="65" width="14" height="25" fill={PALETTE.accent} />
          <rect x="105" y="45" width="14" height="45" fill={PALETTE.down} />
          <ellipse cx="200" cy="190" rx="120" ry="35" fill="#2A313B" />
          <rect x="175" y="163" width="50" height="30" rx="3" fill={PALETTE.muted} />
          <rect x="180" y="167" width="40" height="20" fill={PALETTE.accent} />
          <Person x={115} y={150} color={PALETTE.warn} />
          <Person x={200} y={140} color={PALETTE.accent} />
          <Person x={285} y={150} color={PALETTE.up} />
        </svg>
      );

    case "kitchen":
      return (
        <svg viewBox="0 0 400 260" className="w-full">
          <rect width="400" height="260" fill={PALETTE.bg} />
          <rect x="150" y="30" width="70" height="50" rx="4" fill={PALETTE.panel} />
          <circle cx="185" cy="55" r="22" fill={PALETTE.warn} opacity="0.85" />
          <rect x="30" y="70" width="80" height="150" rx="6" fill="#C7D0D9" />
          <rect x="40" y="90" width="60" height="4" fill={PALETTE.muted} />
          <rect x="40" y="150" width="60" height="4" fill={PALETTE.muted} />
          <rect x="130" y="130" width="90" height="20" rx="3" fill="#5A6472" />
          <ellipse cx="150" cy="130" rx="16" ry="8" fill={PALETTE.muted} />
          <rect x="143" y="112" width="14" height="20" fill={PALETTE.muted} />
          <rect x="260" y="150" width="110" height="10" fill="#5A6472" />
          <rect x="270" y="160" width="10" height="60" fill="#5A6472" />
          <rect x="340" y="160" width="10" height="60" fill="#5A6472" />
          <ellipse cx="315" cy="150" rx="35" ry="10" fill="#8B6F47" />
          <circle cx="300" cy="142" r="8" fill={PALETTE.down} />
          <circle cx="315" cy="140" r="8" fill={PALETTE.warn} />
          <circle cx="328" cy="144" r="8" fill={PALETTE.up} />
        </svg>
      );

    case "park":
      return (
        <svg viewBox="0 0 400 260" className="w-full">
          <rect width="400" height="260" fill="#16321F" />
          <circle cx="60" cy="45" r="22" fill={PALETTE.light} opacity="0.15" />
          <circle cx="90" cy="55" r="16" fill={PALETTE.light} opacity="0.15" />
          <circle cx="330" cy="35" r="18" fill={PALETTE.light} opacity="0.12" />
          <path d="M0 190 Q200 150 400 190 L400 260 L0 260 Z" fill="#A9885B" opacity="0.5" />
          <circle cx="70" cy="120" r="30" fill={PALETTE.up} />
          <rect x="63" y="140" width="14" height="40" fill="#8B6F47" />
          <circle cx="320" cy="100" r="34" fill={PALETTE.up} />
          <rect x="312" y="125" width="16" height="50" fill="#8B6F47" />
          <rect x="150" y="195" width="70" height="8" fill="#8B6F47" />
          <rect x="155" y="203" width="6" height="20" fill="#5A4633" />
          <rect x="210" y="203" width="6" height="20" fill="#5A4633" />
          <circle cx="250" cy="175" r="8" fill={PALETTE.warn} />
          <rect x="244" y="183" width="12" height="22" rx="4" fill={PALETTE.warn} />
        </svg>
      );

    case "server-room":
      return (
        <svg viewBox="0 0 400 260" className="w-full">
          <rect width="400" height="260" fill={PALETTE.bg} />
          {[60, 170, 280].map((x) => (
            <g key={x}>
              <rect x={x} y="30" width="70" height="170" rx="4" fill={PALETTE.panel} stroke="#2A313B" strokeWidth="2" />
              {[0, 1, 2, 3, 4].map((row) => (
                <g key={row}>
                  <rect x={x + 10} y={50 + row * 30} width="50" height="18" fill="#1A2028" />
                  <circle cx={x + 18} cy={59 + row * 30} r="3" fill={row % 2 === 0 ? PALETTE.up : PALETTE.warn} />
                  <circle cx={x + 28} cy={59 + row * 30} r="3" fill={PALETTE.accent} />
                </g>
              ))}
            </g>
          ))}
          <rect x="0" y="230" width="400" height="6" fill="#2A313B" />
          <path d="M95 233 Q140 220 165 233" stroke={PALETTE.muted} strokeWidth="3" fill="none" />
          <circle cx="165" cy="195" r="14" fill={PALETTE.warn} />
          <rect x="153" y="207" width="24" height="30" rx="8" fill={PALETTE.accent} />
        </svg>
      );

    case "airport":
      return (
        <svg viewBox="0 0 400 260" className="w-full">
          <rect width="400" height="260" fill={PALETTE.bg} />
          <rect x="20" y="20" width="140" height="70" rx="4" fill={PALETTE.panel} />
          <rect x="35" y="35" width="110" height="8" fill={PALETTE.up} />
          <rect x="35" y="50" width="90" height="6" fill={PALETTE.muted} />
          <rect x="35" y="62" width="100" height="6" fill={PALETTE.muted} />
          <rect x="35" y="74" width="70" height="6" fill={PALETTE.warn} />
          <rect x="240" y="20" width="140" height="90" rx="4" fill={PALETTE.panel} />
          <path d="M255 90 L320 55 L365 60 L320 75 Z" fill={PALETTE.accent} opacity="0.8" />
          <rect x="60" y="150" width="70" height="35" rx="6" fill={PALETTE.accent} />
          <rect x="60" y="182" width="70" height="10" fill="#1E7DBF" />
          <rect x="160" y="150" width="70" height="35" rx="6" fill={PALETTE.accent} />
          <rect x="160" y="182" width="70" height="10" fill="#1E7DBF" />
          <Person x={95} y={140} color={PALETTE.warn} />
          <Person x={195} y={140} color={PALETTE.up} />
          <rect x="220" y="175" width="26" height="34" rx="4" fill={PALETTE.down} />
          <rect x="228" y="168" width="10" height="10" fill={PALETTE.muted} />
        </svg>
      );

    case "market":
    default:
      return (
        <svg viewBox="0 0 400 260" className="w-full">
          <rect width="400" height="260" fill={PALETTE.bg} />
          <rect x="30" y="40" width="140" height="16" fill="#8B6F47" />
          <rect x="30" y="90" width="140" height="16" fill="#8B6F47" />
          {[45, 65, 85, 105, 125, 145].map((cx) => (
            <circle key={`apple-${cx}`} cx={cx} cy="34" r="9" fill={PALETTE.down} />
          ))}
          {[45, 65, 85, 105, 125, 145].map((cx) => (
            <circle key={`orange-${cx}`} cx={cx} cy="84" r="9" fill={PALETTE.warn} />
          ))}
          <ellipse cx="240" cy="200" rx="8" ry="18" fill="#3A424D" />
          <ellipse cx="300" cy="200" rx="8" ry="18" fill="#3A424D" />
          <path d="M225 150 L320 150 L310 195 L235 195 Z" fill="none" stroke={PALETTE.muted} strokeWidth="4" />
          <rect x="200" y="140" width="20" height="8" fill={PALETTE.muted} />
          <rect x="330" y="150" width="60" height="60" fill="#2A313B" />
          <rect x="330" y="150" width="60" height="10" fill={PALETTE.accent} />
          <Person x={360} y={130} color={PALETTE.up} />
        </svg>
      );
  }
}
