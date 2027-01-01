// 客の立ち絵。座標は 240x340。
export type Expr = 'normal' | 'smile' | 'surprise';
type Face = { brows: string; eye: number; mouth: string; mouthFill: string };

const yunoFace: Record<Expr, Face> = {
    normal:   { brows:'M100 82 L114 81 M126 81 L140 82', eye:3.5, mouth:'M113 111 L127 111', mouthFill:'none' },
    smile:    { brows:'M100 81 Q107 77 114 80 M126 80 Q133 77 140 81', eye:1.6, mouth:'M111 108 Q120 117 129 108', mouthFill:'none' },
    surprise: { brows:'M100 76 Q107 70 114 75 M126 75 Q133 70 140 76', eye:5.5, mouth:'M115 109 Q120 104 125 109 Q125 118 120 118 Q115 118 115 109Z', mouthFill:'#8c3d4a' }
};

function yuno(f: Face): string {
  return `
  <path d="M120 112 C90 112 78 130 70 160 L18 340 L222 340 L170 160 C162 130 150 112 120 112Z" fill="#5a2f4f"/>
  <path d="M120 150 L96 340 L144 340Z" fill="#3f1f38"/>
  <path d="M82 96 L104 150 L120 132 L136 150 L158 96 L140 128 L100 128Z" fill="#7d4569"/>
  <ellipse cx="120" cy="40" rx="22" ry="24" fill="#2a2433"/>
  <path d="M98 20 L146 56" stroke="#c99a45" stroke-width="4" stroke-linecap="round"/>
  <path d="M76 100 C66 56 90 46 120 46 C150 46 174 56 164 100 L168 128 L148 108 L92 108 L72 128Z" fill="#2a2433"/>
  <path d="M90 88 C90 62 104 56 120 56 C136 56 150 62 150 88 C150 112 134 128 120 128 C106 128 90 112 90 88Z" fill="#e9c4a8"/>
  <path d="M88 90 C88 62 106 52 124 56 C112 70 102 76 88 90Z M124 56 C144 56 154 70 152 92 C142 80 132 70 124 56Z" fill="#2a2433"/>
  <path d="${f.brows}" stroke="#2a2433" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="107" cy="92" rx="3.5" ry="${f.eye}" fill="#2a2433"/>
  <ellipse cx="133" cy="92" rx="3.5" ry="${f.eye}" fill="#2a2433"/>
  <path d="${f.mouth}" stroke="#8c3d4a" stroke-width="2.5" fill="${f.mouthFill}" stroke-linecap="round"/>
  <circle cx="88" cy="104" r="4" fill="#c99a45"/><circle cx="152" cy="104" r="4" fill="#c99a45"/>
  <path d="M104 214 C96 240 98 258 120 260 C142 258 144 240 136 214 L128 220 L112 220Z" fill="#cbb78c"/>
  <path d="M108 218 L132 218" stroke="#7a6542" stroke-width="3"/>
  <path d="M70 196 C84 236 96 244 108 244 M170 196 C156 236 144 244 132 244" stroke="#7d4569" stroke-width="18" fill="none" stroke-linecap="round"/>
  <circle cx="108" cy="244" r="9" fill="#e9c4a8"/><circle cx="132" cy="244" r="9" fill="#e9c4a8"/>
  `;
}

const theoFace: Record<Expr, Face> = {
    normal:   { brows:'M92 74 L110 74 M130 74 L148 74', eye:3.5, mouth:'M112 118 Q120 122 128 118', mouthFill:'none' },
    smile:    { brows:'M92 73 Q101 68 110 72 M130 72 Q139 68 148 73', eye:1.5, mouth:'M108 114 Q120 134 132 114Z', mouthFill:'#8c3d4a' },
    surprise: { brows:'M92 70 Q101 62 110 68 M130 68 Q139 62 148 70', eye:6, mouth:'M114 118 Q120 110 126 118 Q126 128 120 128 Q114 128 114 118Z', mouthFill:'#8c3d4a' }
};

function theo(f: Face): string {
  return `
  <circle cx="176" cy="196" r="54" fill="#9a6b3c"/>
  <path d="M150 170 Q176 150 210 172" stroke="#6d4726" stroke-width="7" fill="none"/>
  <path d="M120 132 C72 132 52 180 48 240 L44 340 L196 340 L192 240 C188 180 168 132 120 132Z" fill="#6f8a4e"/>
  <path d="M120 140 L120 340" stroke="#536b39" stroke-width="3"/>
  <path d="M88 138 Q120 176 152 138 L140 128 L100 128Z" fill="#efe6cf"/>
  <path d="M158 150 L100 300" stroke="#6d4726" stroke-width="9"/>
  <g fill="#7a4a2b">
    <circle cx="82" cy="66" r="22"/><circle cx="102" cy="44" r="24"/><circle cx="134" cy="42" r="25"/><circle cx="157" cy="64" r="22"/><circle cx="72" cy="92" r="15"/><circle cx="168" cy="90" r="15"/>
  </g>
  <circle cx="120" cy="90" r="42" fill="#f0cda9"/>
  <path d="M80 78 Q98 48 132 56 Q150 58 160 78 Q140 66 128 70 Q108 76 80 78Z" fill="#7a4a2b"/>
  <path d="M146 40 C156 16 176 14 186 20 C180 36 164 46 146 40Z" fill="#8fae5d"/>
  <path d="M146 40 L178 22" stroke="#536b39" stroke-width="2"/>
  <path d="${f.brows}" stroke="#5a341d" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <circle cx="101" cy="94" r="15" fill="#dfeef0" fill-opacity=".45" stroke="#3b3b45" stroke-width="3"/>
  <circle cx="139" cy="94" r="15" fill="#dfeef0" fill-opacity=".45" stroke="#3b3b45" stroke-width="3"/>
  <path d="M116 93 L124 93" stroke="#3b3b45" stroke-width="3"/>
  <ellipse cx="101" cy="95" rx="3.5" ry="${f.eye}" fill="#2a2433"/>
  <ellipse cx="139" cy="95" rx="3.5" ry="${f.eye}" fill="#2a2433"/>
  <path d="${f.mouth}" stroke="#8c3d4a" stroke-width="2.5" fill="${f.mouthFill}" stroke-linecap="round"/>
  <path d="M62 200 Q56 262 96 262 M178 200 Q184 262 144 262" stroke="#7f9c5b" stroke-width="22" fill="none" stroke-linecap="round"/>
  <rect x="100" y="228" width="40" height="52" rx="10" fill="#cfe4e2" fill-opacity=".75"/>
  <rect x="104" y="220" width="32" height="10" rx="3" fill="#6d4726"/>
  <path d="M120 276 L120 244 M120 258 Q108 254 108 244 Q120 246 120 258 M120 252 Q132 248 132 238 Q120 240 120 252" stroke="#4f7a3a" stroke-width="3" fill="#8fae5d"/>
  <circle cx="98" cy="262" r="10" fill="#f0cda9"/><circle cx="142" cy="262" r="10" fill="#f0cda9"/>
  `;
}

const baldFace: Record<Expr, Face> = {
    normal:   { brows:'M92 80 L114 82 M126 82 L148 80', eye:3.5, mouth:'M110 131 L130 131', mouthFill:'none' },
    smile:    { brows:'M92 78 Q103 72 114 78 M126 78 Q137 72 148 78', eye:1.4, mouth:'M106 128 Q120 142 134 128Z', mouthFill:'#7a3b3b' },
    surprise: { brows:'M92 72 Q103 62 114 72 M126 72 Q137 62 148 72', eye:5.5, mouth:'M113 132 Q120 124 127 132 Q127 143 120 143 Q113 143 113 132Z', mouthFill:'#7a3b3b' }
};

function bald(f: Face): string {
  return `
  <path d="M46 150 L194 150 L206 340 L34 340Z" fill="#35506b"/>
  <path d="M92 150 L120 236 L148 150Z" fill="#e8e1cf"/>
  <path d="M92 150 L120 236 L106 340 M148 150 L120 236" stroke="#24384d" stroke-width="5" fill="none"/>
  <path d="M74 216 Q120 268 166 216" stroke="#c99a45" stroke-width="3" fill="none"/>
  <circle cx="166" cy="224" r="13" fill="#c99a45"/><circle cx="166" cy="224" r="8" fill="#f3ecd8"/><path d="M166 224 L166 218 M166 224 L171 226" stroke="#24384d" stroke-width="1.8"/>
  <rect x="82" y="56" width="76" height="92" rx="16" fill="#d9ab8c"/>
  <path d="M70 74 L82 66 L82 112 L70 104Z M170 74 L158 66 L158 112 L170 104Z" fill="#d8d6cf"/>
  <path d="M74 66 L78 34 L166 34 L168 66Z" fill="#4a4540"/>
  <rect x="68" y="60" width="112" height="12" rx="4" fill="#35302c"/>
  <path d="${f.brows}" stroke="#d8d6cf" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="103" cy="92" rx="3.5" ry="${f.eye}" fill="#2a2433"/>
  <ellipse cx="137" cy="92" rx="3.5" ry="${f.eye}" fill="#2a2433"/>
  <circle cx="137" cy="92" r="12" fill="none" stroke="#c99a45" stroke-width="3"/>
  <path d="M148 98 Q166 130 152 152" stroke="#c99a45" stroke-width="1.5" fill="none"/>
  <path d="${f.mouth}" stroke="#7a3b3b" stroke-width="3" fill="${f.mouthFill}" stroke-linecap="round"/>
  <path d="M120 106 C104 100 92 108 84 124 C100 124 112 120 120 114 C128 120 140 124 156 124 C148 108 136 100 120 106Z" fill="#e4e2db"/>
  <path d="M48 162 L40 262 L96 270 M192 162 L200 262 L144 270" stroke="#3f5f7f" stroke-width="24" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="100" cy="270" r="11" fill="#d9ab8c"/><circle cx="140" cy="270" r="11" fill="#d9ab8c"/>
  `;
}

export const figures = {
  yuno: (e: Expr) => yuno(yunoFace[e]),
  theo: (e: Expr) => theo(theoFace[e]),
  bald: (e: Expr) => bald(baldFace[e]),
};
export type GuestId = keyof typeof figures;
