// 店内の絵。座標は 390x560。奥(back)と手前(front)の間に客が立つ。
export type TimeId = 'morning' | 'evening' | 'night';

export const times: Record<TimeId, {
  label: string; skyTop: string; skyLow: string; town: string; orb: string; orbX: number; orbY: number;
  lights: string; tint: string; tintOpacity: number; glow: number; rain: boolean;
}> = {
  morning: { label: '朝', skyTop: '#a8c6bd', skyLow: '#eedcb4', town: '#68807a', orb: '#fff3cc', orbX: 110, orbY: 118, lights: '#68807a', tint: '#fff', tintOpacity: 0, glow: 0.2, rain: false },
  evening: { label: '夕方', skyTop: '#b9606a', skyLow: '#e6a560', town: '#4d3448', orb: '#ffdc98', orbX: 258, orbY: 150, lights: '#ffd585', tint: '#e09a5c', tintOpacity: 0.24, glow: 0.65, rain: false },
  night: { label: '雨の夜', skyTop: '#1d2645', skyLow: '#35486a', town: '#141a2e', orb: '#cbd3e4', orbX: 112, orbY: 116, lights: '#ffcd74', tint: '#4a528a', tintOpacity: 0.4, glow: 1, rain: true },
};

const WINDOW = 'M64 344V168C64 90 122 52 195 52S326 90 326 168V344Z';

export function back(): string {
  return `
  <defs><clipPath id="win"><path d="${WINDOW}"/></clipPath></defs>
  <rect width="390" height="560" fill="#2f4a3c"/>
  <g stroke="#375443" stroke-width="10"><path d="M18 0V344M48 0V344M342 0V344M372 0V344"/></g>
  <!-- 腰板 -->
  <rect y="344" width="390" height="216" fill="#5a3423"/>
  <g stroke="#472719" stroke-width="3"><path d="M30 356V470M92 356V470M154 356V470M216 356V470M278 356V470M340 356V470"/></g>
  <g clip-path="url(#win)">
    <rect x="64" y="52" width="262" height="292" fill="var(--sky-top)"/>
    <path d="M64 344V232C150 202 250 212 326 240V344Z" fill="var(--sky-low)"/>
    <circle r="17" fill="var(--orb)" style="cx:var(--orb-x);cy:var(--orb-y)"/>
    <g fill="var(--town)">
      <path d="M64 344V270L92 252L120 270V286H132V214L146 184L160 214V344Z"/>
      <path d="M150 344V282Q170 276 186 258Q202 276 222 282V344Z"/>
      <path d="M216 344V246Q240 214 264 246V344ZM237 226V200H243V226Z"/>
      <path d="M258 344V290L270 288Q292 280 297 262Q302 280 326 288V344Z"/>
    </g>
    <g fill="var(--lights)"><path d="M142 230h8v10h-8zM90 288h9v9h-9zM178 296h9v12h-9zM236 262h8v11h-8zM292 304h10v9h-10z"/></g>
    <path d="M64 200Q195 236 326 200" stroke="#231713" stroke-width="1.5" fill="none"/>
    <g fill="#c8502f"><ellipse cx="110" cy="218" rx="7" ry="9"/><ellipse cx="280" cy="218" rx="7" ry="9"/></g>
    <g class="rain" stroke="#b9d3e6" stroke-width="1.4" stroke-linecap="round">
      <path d="M84 92l-5 18M128 62l-5 18M176 112l-5 18M224 72l-5 18M278 122l-5 18M308 82l-5 18M100 182l-5 18M152 222l-5 18M206 172l-5 18M254 212l-5 18M300 192l-5 18M82 272l-5 18M134 302l-5 18M188 272l-5 18M240 312l-5 18M286 282l-5 18M116 132l-5 18M264 164l-5 18"/>
    </g>
    <!-- 色ガラス -->
    <g opacity=".82">
      <rect x="64" y="52" width="262" height="118" fill="#3f6d62" opacity=".35"/>
      <circle cx="195" cy="170" r="54" fill="#d39a3a"/>
      <circle cx="195" cy="170" r="30" fill="#a8402f"/>
      <g stroke="#3a2016" stroke-width="3" fill="none"><circle cx="195" cy="170" r="54"/><circle cx="195" cy="170" r="30"/><path d="M195 170V52M195 170L100 82M195 170L290 82M195 170L70 140M195 170L320 140"/></g>
    </g>
  </g>
  <path d="${WINDOW}" fill="none" stroke="#6e4027" stroke-width="13"/>
  <path d="${WINDOW}" fill="none" stroke="#c39447" stroke-width="2"/>
  <path d="M195 170V344M64 170H326M129 170V344M261 170V344" stroke="#6e4027" stroke-width="5"/>
  <rect x="50" y="340" width="290" height="13" rx="3" fill="#85512f"/>
  <!-- 棚 -->
  <g fill="#6e4027"><path d="M0 152h54v8H0zM0 252h54v8H0zM336 152h54v8h-54zM336 252h54v8h-54z"/></g>
  <g fill="#cfe0cf" fill-opacity=".5"><rect x="6" y="118" width="19" height="34" rx="5"/><rect x="30" y="126" width="18" height="26" rx="5"/></g>
  <g fill="#5e3520"><rect x="8" y="134" width="15" height="16" rx="3"/><rect x="32" y="138" width="14" height="12" rx="3"/></g>
  <g fill="#eadfc2"><path d="M8 232h18v12q0 8-9 8t-9-8zM30 232h18v12q0 8-9 8t-9-8z"/></g>
  <g fill="#9c3b32"><path d="M342 214h9v38h-9z"/></g><path d="M353 208h8v44h-8z" fill="#c39447"/><path d="M363 220h11v32h-11z" fill="#4e7078"/>
  <!-- ラジオ -->
  <rect x="340" y="112" width="44" height="40" rx="14" fill="#9c5a32"/>
  <g stroke="#3a2016" stroke-width="2"><path d="M348 124h18M348 130h18M348 136h18"/></g><circle cx="375" cy="130" r="5" fill="#eadfc2"/><circle cx="356" cy="145" r="3" fill="#c39447"/><circle cx="372" cy="145" r="3" fill="#c39447"/>
  <!-- 柱時計 -->
  <g><rect x="12" y="282" width="30" height="58" rx="4" fill="#6e4027"/><circle cx="27" cy="282" r="22" fill="#6e4027"/><circle cx="27" cy="282" r="16" fill="#eadfc2"/><path d="M27 282V271M27 282L35 286" stroke="#3a2016" stroke-width="2.5"/><g class="pendulum"><path d="M27 302v24" stroke="#c39447" stroke-width="2"/><circle cx="27" cy="329" r="6" fill="#c39447"/></g></g>`;
}

export function front(): string {
  return `
  <rect y="452" width="390" height="22" fill="#a56a40"/>
  <rect y="474" width="390" height="86" fill="#6e4027"/>
  <g fill="none" stroke="#57301d" stroke-width="3"><path d="M14 490h100v70H14zM145 490h100v70H145zM276 490h100v70H276z"/></g>
  <rect y="474" width="390" height="5" fill="#c39447"/>
  <!-- サイフォン -->
  <rect x="22" y="446" width="56" height="10" rx="3" fill="#33201a"/><path d="M68 448V372H54" stroke="#33201a" stroke-width="7" fill="none"/>
  <circle cx="44" cy="420" r="22" fill="#d5e3d5" fill-opacity=".5"/><path d="M23 424a22 22 0 0 0 42 0z" fill="#6a3418"/><path d="M30 362h28l-5 34H35z" fill="#d5e3d5" fill-opacity=".6"/><path d="M40 394h8v8h-8z" fill="#c39447"/>
  <!-- カップ -->
  <path class="steam" d="M134 428q-9-10 0-20t0-20" stroke="#f2e8d0" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path class="steam late" d="M148 430q9-10 0-20t0-18" stroke="#f2e8d0" stroke-width="3" fill="none" stroke-linecap="round"/>
  <ellipse cx="141" cy="458" rx="34" ry="7" fill="#e0d3b2"/>
  <path d="M120 434h42v8q0 16-21 16t-21-16z" fill="#f4ebd3"/><path d="M162 438q14 0 10 10t-14 6" stroke="#f4ebd3" stroke-width="4" fill="none"/>
  <path d="M122 443h38" stroke="#9c3b32" stroke-width="3"/>
  <ellipse cx="141" cy="434" rx="21" ry="4.5" fill="#6f3818"/>
  <!-- 猫 -->
  <path class="tail" d="M340 462q34 6 26 40q-3 12 8 16" stroke="#2a2024" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M274 456q0-34 40-34q36 0 36 34z" fill="#2a2024"/>
  <path d="M266 434l2-24 13 12h10l12-12 1 26q-2 18-19 18t-19-20z" fill="#2a2024"/>
  <path d="M274 436q4 4 8 0M290 436q4 4 8 0" stroke="#e5b259" stroke-width="2" fill="none" stroke-linecap="round"/>
  <!-- 灯り -->
  <path d="M318 0V74" stroke="#231713" stroke-width="2"/>
  <path d="M290 102q0-32 28-32t28 32q-7 6-14 0q-7 6-14 0q-7 6-14 0q-7 6-14 0z" fill="#b8542f"/>
  <path d="M318 70v32M304 74q-6 12-5 28M332 74q6 12 5 28" stroke="#e5b259" stroke-width="2" fill="none"/>
  <ellipse cx="318" cy="107" rx="12" ry="5" fill="#ffe3a3"/>`;
}
