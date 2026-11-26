// Ilustraciones originales de las imágenes de perfil (dibujadas para este proyecto, sin derechos de autor).
// Cada una se dibuja sobre un lienzo de 100×100; el degradado de fondo lo pone ProfileAvatar.
// Para agregar una nueva: dibújala aquí y regístrala en avatarOptions.js con el mismo id.

const SKINS = { light: '#f3c9a5', tan: '#d9a074', brown: '#a8714a', dark: '#6e4529' };

// Cabeza y hombros. "hair" decide el peinado; children se dibuja encima (accesorios).
function Bust({ skin = 'light', hair = '#2b1d14', style = 'short', shirt = '#1f2937', children }) {
  const tone = SKINS[skin];
  return (
    <>
      {style === 'long' && <path d="M29 46C26 16 74 16 71 46L74 80H26Z" fill={hair} />}
      {style === 'afro' && <circle cx="50" cy="38" r="25" fill={hair} />}
      <path d="M10 100C10 76 29 68 50 68S90 76 90 100Z" fill={shirt} />
      <rect x="43" y="58" width="14" height="16" rx="5" fill={tone} />
      <ellipse cx="50" cy="44" rx="17" ry="19" fill={tone} />
      <circle cx="32.5" cy="46" r="3.2" fill={tone} />
      <circle cx="67.5" cy="46" r="3.2" fill={tone} />
      {style === 'short' && <path d="M32 43C31 20 69 20 68 43C62 33 38 33 32 43Z" fill={hair} />}
      {style === 'long' && <path d="M32 42C35 22 65 22 68 42C58 33 42 33 32 42Z" fill={hair} />}
      {style === 'afro' && <path d="M34 38C36 28 64 28 66 38C58 33 42 33 34 38Z" fill={hair} />}
      {style === 'mohawk' && <path d="M43 30L44 10L49 24L53 6L56 24L60 12L58 32Z" fill={hair} />}
      <circle cx="43" cy="46" r="1.9" fill="#1b1b1b" />
      <circle cx="57" cy="46" r="1.9" fill="#1b1b1b" />
      <path d="M44 54Q50 59 56 54" stroke="#7a3b2e" strokeWidth="2" strokeLinecap="round" fill="none" />
      {children}
    </>
  );
}

const Headphones = () => (
  <>
    <path d="M30 44C30 20 70 20 70 44" stroke="#1c1c1c" strokeWidth="4.5" fill="none" strokeLinecap="round" />
    <rect x="26" y="41" width="8" height="15" rx="3.5" fill="#ef4444" />
    <rect x="66" y="41" width="8" height="15" rx="3.5" fill="#ef4444" />
  </>
);

const Sunglasses = () => (
  <>
    <rect x="34" y="41" width="13" height="9" rx="3" fill="#0b0b0b" />
    <rect x="53" y="41" width="13" height="9" rx="3" fill="#0b0b0b" />
    <path d="M47 45H53" stroke="#0b0b0b" strokeWidth="2" />
  </>
);

const Mic = ({ x = 70, y = 62 }) => (
  <g transform={`rotate(-25 ${x} ${y})`}>
    <rect x={x - 3} y={y} width="6" height="26" rx="3" fill="#2d2d2d" />
    <circle cx={x} cy={y - 2} r="7.5" fill="#cfcfcf" />
    <path d={`M${x - 7} ${y - 2}H${x + 7}`} stroke="#8b8b8b" strokeWidth="1.5" />
  </g>
);

const Guitar = ({ body = '#b45309' }) => (
  <g transform="rotate(-35 30 82)">
    <rect x="28" y="34" width="5" height="38" rx="2" fill="#4b2e16" />
    <rect x="26" y="26" width="9" height="11" rx="2" fill="#2b1a0d" />
    <ellipse cx="30.5" cy="80" rx="15" ry="13" fill={body} />
    <ellipse cx="30.5" cy="72" rx="10" ry="9" fill={body} />
    <circle cx="30.5" cy="77" r="4" fill="#1f1209" />
  </g>
);

export const AVATAR_ART = {
  rock: () => (
    <Bust style="long" hair="#3b2314" shirt="#7f1d1d">
      <Guitar />
    </Bust>
  ),
  pop: () => (
    <Bust style="long" hair="#f9a8d4" skin="tan" shirt="#a21caf">
      <Mic />
    </Bust>
  ),
  jazz: () => (
    <Bust skin="brown" hair="#111827" shirt="#1e293b">
      <ellipse cx="50" cy="31" rx="26" ry="5" fill="#2b2118" />
      <path d="M35 31C35 14 65 14 65 31Z" fill="#3b2f23" />
      <rect x="35" y="27" width="30" height="4" fill="#b91c1c" />
      <path d="M72 58C82 58 84 74 76 84C72 90 64 88 66 82" stroke="#f59e0b" strokeWidth="6" fill="none" strokeLinecap="round" />
    </Bust>
  ),
  classical: () => (
    <Bust hair="#6b7280" shirt="#111827">
      <path d="M44 70L50 74L44 78Z M56 70L50 74L56 78Z" fill="#dc2626" />
      <ellipse cx="28" cy="72" rx="11" ry="8" fill="#92400e" transform="rotate(-25 28 72)" />
      <path d="M12 58L40 74" stroke="#3b1d0a" strokeWidth="2.5" />
    </Bust>
  ),
  electronic: () => (
    <Bust skin="tan" hair="#0f172a" shirt="#312e81">
      <Headphones />
      <Sunglasses />
    </Bust>
  ),
  hiphop: () => (
    <Bust skin="dark" hair="#0b0b0b" shirt="#334155">
      <path d="M32 38C32 18 68 18 68 38Z" fill="#dc2626" />
      <path d="M30 38H76" stroke="#991b1b" strokeWidth="5" strokeLinecap="round" />
      <path d="M38 72C40 86 60 86 62 72" stroke="#fbbf24" strokeWidth="3" fill="none" />
      <circle cx="50" cy="84" r="4.5" fill="#fbbf24" />
    </Bust>
  ),
  latin: () => (
    <Bust skin="tan" hair="#1c1917" shirt="#be123c">
      <ellipse cx="50" cy="32" rx="30" ry="6" fill="#1c1917" />
      <path d="M36 32C36 16 64 16 64 32Z" fill="#292524" />
      <circle cx="22" cy="70" r="8" fill="#f59e0b" />
      <rect x="20.5" y="76" width="3" height="14" fill="#7c2d12" />
      <circle cx="78" cy="70" r="8" fill="#22c55e" />
      <rect x="76.5" y="76" width="3" height="14" fill="#7c2d12" />
    </Bust>
  ),
  country: () => (
    <Bust hair="#78350f" shirt="#1d4ed8">
      <ellipse cx="50" cy="31" rx="31" ry="6" fill="#a16207" />
      <path d="M34 31C33 12 67 12 66 31Z" fill="#b7791f" />
      <rect x="34" y="26" width="32" height="4" fill="#78350f" />
      <Guitar body="#d97706" />
    </Bust>
  ),
  metal: () => (
    <Bust style="long" hair="#0a0a0a" shirt="#18181b">
      <path d="M50 94L46 88L50 90L54 88Z" fill="#a1a1aa" />
      <path d="M72 64L72 50M72 64L78 52M72 64L66 52" stroke="#f4f4f5" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="72" cy="68" r="7" fill="#f3c9a5" />
    </Bust>
  ),
  piano: () => (
    <>
      <rect x="10" y="30" width="80" height="40" rx="4" fill="#f8fafc" />
      {[22, 34, 46, 58, 70, 82].map((x) => (
        <line key={x} x1={x} y1="30" x2={x} y2="70" stroke="#94a3b8" strokeWidth="1" />
      ))}
      {[17, 29, 53, 65, 77].map((x) => (
        <rect key={x} x={x} y="30" width="8" height="24" rx="1.5" fill="#0f172a" />
      ))}
    </>
  ),
  singer: () => (
    <Bust style="long" skin="light" hair="#7c2d12" shirt="#6d28d9">
      <Mic x={68} y={64} />
    </Bust>
  ),
  rockstar: () => (
    <Bust style="mohawk" skin="light" hair="#ef4444" shirt="#111827">
      <Sunglasses />
      <Guitar body="#dc2626" />
    </Bust>
  ),
  diva: () => (
    <Bust style="afro" skin="dark" hair="#0f0f0f" shirt="#be185d">
      <circle cx="33" cy="55" r="3" fill="#fde047" />
      <circle cx="67" cy="55" r="3" fill="#fde047" />
      <Mic x={70} y={66} />
    </Bust>
  ),
  dj: () => (
    <Bust skin="brown" hair="#0f172a" shirt="#0e7490">
      <Headphones />
      <circle cx="30" cy="86" r="12" fill="#111827" />
      <circle cx="30" cy="86" r="4" fill="#fb7185" />
      <circle cx="70" cy="86" r="12" fill="#111827" />
      <circle cx="70" cy="86" r="4" fill="#fb7185" />
    </Bust>
  ),
  choir: () => (
    <>
      <g transform="translate(-14 6) scale(0.7)"><Bust skin="light" hair="#92400e" shirt="#4338ca" /></g>
      <g transform="translate(44 6) scale(0.7)"><Bust skin="brown" hair="#111827" shirt="#7c3aed" /></g>
      <g transform="translate(15 20) scale(0.8)"><Bust skin="tan" hair="#1c1917" style="long" shirt="#a21caf" /></g>
    </>
  ),
  vinyl: () => (
    <>
      <circle cx="50" cy="50" r="38" fill="#0b0b0b" />
      {[30, 24, 18].map((r) => (
        <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#3f3f46" strokeWidth="1" />
      ))}
      <circle cx="50" cy="50" r="12" fill="#ef4444" />
      <circle cx="50" cy="50" r="2.5" fill="#0b0b0b" />
      <path d="M72 18L56 46" stroke="#e5e7eb" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  headphones: () => (
    <>
      <path d="M20 58C20 14 80 14 80 58" stroke="#0f172a" strokeWidth="8" fill="none" strokeLinecap="round" />
      <rect x="14" y="52" width="18" height="30" rx="8" fill="#f8fafc" />
      <rect x="68" y="52" width="18" height="30" rx="8" fill="#f8fafc" />
    </>
  ),
  note: () => (
    <path
      d="M40 22L74 14V62C74 69 68 74 61 74S49 69 49 62S55 50 62 50C64 50 66 50.5 68 51V28L46 33V72C46 79 40 84 33 84S21 79 21 72S27 60 34 60C36 60 38 60.5 40 61Z"
      fill="#f8fafc"
    />
  ),
  cassette: () => (
    <>
      <rect x="12" y="26" width="76" height="48" rx="6" fill="#f8fafc" />
      <rect x="20" y="33" width="60" height="22" rx="4" fill="#0f172a" />
      <circle cx="35" cy="44" r="6" fill="#f8fafc" />
      <circle cx="65" cy="44" r="6" fill="#f8fafc" />
      <path d="M30 74L35 62H65L70 74Z" fill="#cbd5e1" />
    </>
  ),
  equalizer: () => (
    <>
      {[18, 32, 46, 60, 74].map((x, index) => {
        const heights = [34, 58, 44, 66, 28];
        return <rect key={x} x={x} y={82 - heights[index]} width="9" height={heights[index]} rx="4" fill="#f8fafc" />;
      })}
    </>
  ),
  mic: () => (
    <>
      <rect x="38" y="14" width="24" height="40" rx="12" fill="#e5e7eb" />
      {[24, 32, 40].map((y) => (
        <line key={y} x1="38" y1={y} x2="62" y2={y} stroke="#9ca3af" strokeWidth="2" />
      ))}
      <path d="M28 46C28 70 72 70 72 46" stroke="#e5e7eb" strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="47" y="66" width="6" height="14" fill="#e5e7eb" />
      <rect x="34" y="80" width="32" height="6" rx="3" fill="#e5e7eb" />
    </>
  ),
  speaker: () => (
    <>
      <rect x="24" y="12" width="52" height="76" rx="8" fill="#111827" />
      <circle cx="50" cy="32" r="8" fill="#374151" />
      <circle cx="50" cy="62" r="16" fill="#374151" />
      <circle cx="50" cy="62" r="7" fill="#9ca3af" />
    </>
  ),
  guest: () => (
    <>
      <circle cx="50" cy="38" r="17" fill="#e5e7eb" />
      <path d="M16 96C16 72 32 64 50 64S84 72 84 96Z" fill="#e5e7eb" />
    </>
  ),
};
