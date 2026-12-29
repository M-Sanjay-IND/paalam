// Original flat illustrations of the Paalam family, drawn as inline SVG so their parts can move.
// Thatha, Paati, Amma, the grandson and the granddaughter wave, blink and breathe; motion is off when the user prefers less motion.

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

export const paati = `
<svg class="char paati" viewBox="0 0 200 240" role="img" aria-label="Paati, the grandmother, waving">
  <ellipse cx="100" cy="232" rx="70" ry="7" fill="rgba(74,39,20,0.12)"/>
  <g class="body">
    <path d="M38 236 C40 180 62 158 100 158 C138 158 160 180 162 236 Z" fill="#9e2a22"/>
    <path d="M56 174 C84 196 118 214 148 236 L122 236 C100 218 74 202 54 188 Z" fill="#e0a43b"/>
    <path d="M56 174 C84 196 118 214 148 236" stroke="#f2c14e" stroke-width="3" fill="none"/>
    <path d="M60 228 L140 228" stroke="#e0a43b" stroke-width="6"/>
    <rect x="86" y="134" width="28" height="26" rx="10" fill="${SKIN_SHADE}"/>
    <g class="head">
      <circle cx="140" cy="62" r="20" fill="#d9d4cc"/>
      <g class="flowers"><circle cx="152" cy="50" r="4.5" fill="#fff"/><circle cx="158" cy="60" r="4.5" fill="#fff"/><circle cx="158" cy="72" r="4.5" fill="#fff"/></g>
      <ellipse cx="100" cy="100" rx="38" ry="42" fill="${SKIN}"/>
      <path d="M62 92 C62 62 82 52 100 52 C118 52 138 62 138 92 C128 72 116 66 100 68 C84 66 72 72 62 92 Z" fill="#d9d4cc"/>
      <path d="M100 52 L100 68" stroke="#b9b2a7" stroke-width="2.5"/>
      <g class="eyes">
        <circle cx="85" cy="102" r="4.2" fill="#2b1d16"/>
        <circle cx="115" cy="102" r="4.2" fill="#2b1d16"/>
      </g>
      <circle cx="85" cy="102" r="12" fill="none" stroke="#8a5a2b" stroke-width="2.6"/>
      <circle cx="115" cy="102" r="12" fill="none" stroke="#8a5a2b" stroke-width="2.6"/>
      <path d="M97 102 L103 102" stroke="#8a5a2b" stroke-width="2.6"/>
      <path d="M78 88 Q85 85 92 88 M108 88 Q115 85 122 88" stroke="#b9b2a7" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="80" r="3.6" fill="#d34a2c"/>
      <path d="M100 108 Q97 116 100 118" stroke="${SKIN_SHADE}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M86 126 Q100 136 114 126" stroke="#7a2e1f" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M72 118 Q76 122 80 120 M120 120 Q124 122 128 118" stroke="${SKIN_SHADE}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="76" cy="114" r="6" fill="#d98a6a" opacity="0.4"/>
      <circle cx="124" cy="114" r="6" fill="#d98a6a" opacity="0.4"/>
      <circle cx="62" cy="112" r="4" fill="#e0a43b"/>
      <circle cx="138" cy="112" r="4" fill="#e0a43b"/>
      <circle cx="92" cy="114" r="1.6" fill="#e0a43b"/>
    </g>
    <g class="arm wave">
      <path d="M148 186 C162 170 168 148 166 128" stroke="#9e2a22" stroke-width="20" fill="none" stroke-linecap="round"/>
      <circle cx="166" cy="120" r="11" fill="${SKIN}"/>
      <path d="M157 140 L173 140 M158 146 L172 146" stroke="#e0a43b" stroke-width="3" stroke-linecap="round"/>
    </g>
    <path d="M52 188 C46 206 50 222 64 228" stroke="#9e2a22" stroke-width="20" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;

export const grandson = `
<svg class="char grandson" viewBox="0 0 200 240" role="img" aria-label="The grandson, holding his phone and waving">
  <ellipse cx="100" cy="232" rx="70" ry="7" fill="rgba(74,39,20,0.12)"/>
  <g class="body">
    <path d="M38 236 C40 180 62 158 100 158 C138 158 160 180 162 236 Z" fill="#5e8a4a"/>
    <path d="M84 160 L100 182 L116 160" fill="#4c7a3c"/>
    <path d="M100 182 L100 236" stroke="#4c7a3c" stroke-width="3"/>
    <rect x="86" y="134" width="28" height="26" rx="10" fill="${SKIN_SHADE}"/>
    <g class="head">
      <ellipse cx="100" cy="100" rx="38" ry="42" fill="${SKIN}"/>
      <ellipse cx="62" cy="102" rx="6" ry="9" fill="${SKIN_SHADE}"/>
      <ellipse cx="138" cy="102" rx="6" ry="9" fill="${SKIN_SHADE}"/>
      <path d="M60 96 C56 60 80 44 104 46 C128 46 146 62 140 96 C136 80 126 70 110 70 C98 74 80 72 66 80 C62 86 61 90 60 96 Z" fill="#1f1410"/>
      <g class="eyes">
        <circle cx="85" cy="100" r="4.5" fill="#2b1d16"/>
        <circle cx="115" cy="100" r="4.5" fill="#2b1d16"/>
      </g>
      <path d="M76 88 Q85 83 93 88 M107 88 Q115 83 124 88" stroke="#1f1410" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M100 106 Q97 114 100 116" stroke="${SKIN_SHADE}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M86 122 Q100 134 114 122" stroke="#7a2e1f" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    </g>
    <g class="arm wave">
      <path d="M148 186 C162 170 168 148 166 128" stroke="#5e8a4a" stroke-width="20" fill="none" stroke-linecap="round"/>
      <circle cx="166" cy="120" r="11" fill="${SKIN}"/>
    </g>
    <path d="M52 188 C50 200 62 206 80 200" stroke="#5e8a4a" stroke-width="20" fill="none" stroke-linecap="round"/>
    <rect x="78" y="182" width="18" height="30" rx="4" fill="#2b1d16"/>
    <rect x="81" y="186" width="12" height="20" rx="2" fill="#f2c14e"/>
    <circle cx="82" cy="200" r="8" fill="${SKIN}"/>
  </g>
</svg>`;

export const granddaughter = `
<svg class="char granddaughter" viewBox="0 0 200 240" role="img" aria-label="The granddaughter, holding her phone and waving">
  <ellipse cx="100" cy="232" rx="70" ry="7" fill="rgba(74,39,20,0.12)"/>
  <g class="body">
    <path d="M136 92 C150 116 154 150 146 176" stroke="#1f1410" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="146" cy="182" r="7" fill="#d34a2c"/>
    <path d="M38 236 C40 180 62 158 100 158 C138 158 160 180 162 236 Z" fill="#e0a43b"/>
    <path d="M78 160 Q100 178 122 160" fill="none" stroke="#c4572f" stroke-width="5"/>
    <path d="M40 216 L160 216" stroke="#c4572f" stroke-width="4" stroke-dasharray="6 6"/>
    <rect x="86" y="134" width="28" height="26" rx="10" fill="${SKIN_SHADE}"/>
    <g class="head">
      <path d="M60 104 C54 62 78 46 102 46 C128 46 148 62 140 104 C138 84 128 72 112 70 C98 76 80 74 66 84 C62 90 61 96 60 104 Z" fill="#1f1410"/>
      <ellipse cx="100" cy="102" rx="37" ry="41" fill="${SKIN}"/>
      <path d="M64 92 C64 62 84 52 102 52 C122 52 138 64 136 92 C128 76 116 70 104 72 C90 70 74 76 64 92 Z" fill="#1f1410"/>
      <circle cx="132" cy="64" r="5" fill="#d34a2c"/>
      <g class="eyes">
        <circle cx="86" cy="102" r="4.5" fill="#2b1d16"/>
        <circle cx="114" cy="102" r="4.5" fill="#2b1d16"/>
      </g>
      <path d="M78 92 Q86 88 93 92 M107 92 Q114 88 122 92" stroke="#1f1410" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="86" r="2.6" fill="#d34a2c"/>
      <path d="M100 108 Q97 116 100 118" stroke="${SKIN_SHADE}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M87 126 Q100 136 113 126" stroke="#7a2e1f" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="77" cy="118" r="6" fill="#d98a6a" opacity="0.45"/>
      <circle cx="123" cy="118" r="6" fill="#d98a6a" opacity="0.45"/>
      <circle cx="63" cy="112" r="3.5" fill="#f2c14e"/>
      <circle cx="137" cy="112" r="3.5" fill="#f2c14e"/>
    </g>
    <g class="arm wave">
      <path d="M148 186 C162 170 168 148 166 128" stroke="#e0a43b" stroke-width="20" fill="none" stroke-linecap="round"/>
      <circle cx="166" cy="120" r="11" fill="${SKIN}"/>
    </g>
    <path d="M52 188 C50 200 62 206 80 200" stroke="#e0a43b" stroke-width="20" fill="none" stroke-linecap="round"/>
    <rect x="78" y="182" width="18" height="30" rx="4" fill="#2b1d16"/>
    <rect x="81" y="186" width="12" height="20" rx="2" fill="#f7e3c4"/>
    <circle cx="82" cy="200" r="8" fill="${SKIN}"/>
  </g>
</svg>`;

// Mount characters into every element that asks for one: <div data-char="thatha"></div>
export function mountCharacters(root = document) {
  root.querySelectorAll("[data-char]").forEach((el) => {
    if (el.dataset.mounted) return;
    el.innerHTML = { thatha, paati, amma, grandson, granddaughter }[el.dataset.char] || thatha;
    el.dataset.mounted = "1";
  });
}
