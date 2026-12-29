// Original flat illustrations of the Paalam family, drawn as inline SVG so their parts can move.
// Thatha (grandfather) and Amma (mother) wave, blink and breathe; motion is off when the user prefers less motion.

const SKIN = "#b9784f";
const SKIN_SHADE = "#a1663f";

export const thatha = `
<svg class="char thatha" viewBox="0 0 200 240" role="img" aria-label="Thatha, the grandfather, waving">
  <ellipse cx="100" cy="232" rx="70" ry="7" fill="rgba(74,39,20,0.12)"/>
  <g class="body">
    <path d="M38 236 C40 178 62 156 100 156 C138 156 160 178 162 236 Z" fill="#f4efe6"/>
    <path d="M100 160 L100 236" stroke="#e2d8c8" stroke-width="3"/>
    <path d="M70 160 C80 176 120 176 130 160" fill="none" stroke="#c9a46a" stroke-width="5"/>
    <rect x="86" y="132" width="28" height="26" rx="10" fill="${SKIN_SHADE}"/>
    <g class="head">
      <ellipse cx="100" cy="98" rx="40" ry="44" fill="${SKIN}"/>
      <ellipse cx="60" cy="100" rx="7" ry="10" fill="${SKIN_SHADE}"/>
      <ellipse cx="140" cy="100" rx="7" ry="10" fill="${SKIN_SHADE}"/>
      <path d="M62 82 C64 56 82 48 100 48 C118 48 136 56 138 82 C130 70 118 66 100 66 C82 66 70 70 62 82 Z" fill="#e9e4dc"/>
      <path d="M64 78 C60 92 60 104 64 112 L68 86 Z M136 78 C140 92 140 104 136 112 L132 86 Z" fill="#e9e4dc"/>
      <path d="M74 84 Q84 79 92 84 M108 84 Q116 79 126 84" stroke="#e9e4dc" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g class="eyes">
        <circle cx="84" cy="98" r="4.5" fill="#2b1d16"/>
        <circle cx="116" cy="98" r="4.5" fill="#2b1d16"/>
      </g>
      <circle cx="84" cy="98" r="13" fill="none" stroke="#5b3a29" stroke-width="3"/>
      <circle cx="116" cy="98" r="13" fill="none" stroke="#5b3a29" stroke-width="3"/>
      <path d="M97 98 L103 98" stroke="#5b3a29" stroke-width="3"/>
      <path d="M100 104 Q96 114 100 116" stroke="${SKIN_SHADE}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M78 122 Q100 112 122 122 Q112 128 100 126 Q88 128 78 122 Z" fill="#e9e4dc"/>
      <path d="M90 128 Q100 134 110 128" stroke="#7a2e1f" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M88 64 L112 64" stroke="#d34a2c" stroke-width="0"/>
      <rect x="92" y="70" width="16" height="4" rx="2" fill="#f2f0ea"/>
      <circle cx="100" cy="76" r="2.4" fill="#d34a2c"/>
    </g>
    <g class="arm wave">
      <path d="M148 184 C162 168 168 146 166 126" stroke="#f4efe6" stroke-width="22" fill="none" stroke-linecap="round"/>
      <circle cx="166" cy="118" r="12" fill="${SKIN}"/>
    </g>
    <path d="M52 186 C46 204 50 222 64 228" stroke="#f4efe6" stroke-width="22" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;

export const amma = `
<svg class="char amma" viewBox="0 0 200 240" role="img" aria-label="Amma, the mother, waving">
  <ellipse cx="100" cy="232" rx="70" ry="7" fill="rgba(74,39,20,0.12)"/>
  <g class="body">
    <path d="M38 236 C40 180 62 158 100 158 C138 158 160 180 162 236 Z" fill="#1f6f6a"/>
    <path d="M58 172 C86 196 120 214 150 236 L120 236 C98 218 72 200 54 186 Z" fill="#e0a43b"/>
    <path d="M58 172 C86 196 120 214 150 236" stroke="#c4572f" stroke-width="4" fill="none"/>
    <rect x="86" y="134" width="28" height="26" rx="10" fill="${SKIN_SHADE}"/>
    <g class="head">
      <path d="M56 110 C50 70 70 46 100 46 C130 46 150 70 144 110 C150 140 146 160 132 168 L68 168 C54 160 50 140 56 110 Z" fill="#2b1d16"/>
      <ellipse cx="100" cy="100" rx="38" ry="42" fill="${SKIN}"/>
      <path d="M62 88 C66 60 84 52 100 52 C116 52 134 60 138 88 C126 72 114 66 100 70 C86 66 74 72 62 88 Z" fill="#2b1d16"/>
      <path d="M100 52 L100 70" stroke="#d34a2c" stroke-width="3"/>
      <g class="eyes">
        <circle cx="85" cy="100" r="4.5" fill="#2b1d16"/>
        <circle cx="115" cy="100" r="4.5" fill="#2b1d16"/>
      </g>
      <path d="M78 90 Q85 86 92 90 M108 90 Q115 86 122 90" stroke="#2b1d16" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="82" r="3.6" fill="#d34a2c"/>
      <path d="M100 106 Q97 114 100 116" stroke="${SKIN_SHADE}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M88 124 Q100 134 112 124" stroke="#7a2e1f" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="76" cy="116" r="6" fill="#d98a6a" opacity="0.45"/>
      <circle cx="124" cy="116" r="6" fill="#d98a6a" opacity="0.45"/>
      <circle cx="62" cy="110" r="4" fill="#e0a43b"/>
      <circle cx="138" cy="110" r="4" fill="#e0a43b"/>
      <g class="flowers"><circle cx="142" cy="66" r="5" fill="#fff"/><circle cx="148" cy="76" r="5" fill="#fff"/><circle cx="150" cy="88" r="5" fill="#fff"/></g>
    </g>
    <g class="arm wave">
      <path d="M148 186 C162 170 168 148 166 128" stroke="#1f6f6a" stroke-width="20" fill="none" stroke-linecap="round"/>
      <circle cx="166" cy="120" r="11" fill="${SKIN}"/>
      <path d="M158 140 L172 140" stroke="#e0a43b" stroke-width="4" stroke-linecap="round"/>
    </g>
    <path d="M52 188 C46 206 50 222 64 228" stroke="#1f6f6a" stroke-width="20" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;

// Mount characters into every element that asks for one: <div data-char="thatha"></div>
export function mountCharacters(root = document) {
  root.querySelectorAll("[data-char]").forEach((el) => {
    if (el.dataset.mounted) return;
    el.innerHTML = el.dataset.char === "amma" ? amma : thatha;
    el.dataset.mounted = "1";
  });
}
