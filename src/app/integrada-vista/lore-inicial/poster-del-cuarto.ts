/**
 * The poster on the programmer's wall: an Angular mecha. Damian's own drawing (`gemini-svg.svg`,
 * 2026-12-20), 300 × 400, as he sent it but for two things: its ids carry a prefix, because the
 * whole page shares them, and its glows are wide translucent strokes, not blurs: the camera zooms
 * over it, and a filter is drawn again in every frame.
 */
export const POSTER = { ancho: 300, alto: 400 } as const;

export const DIBUJO_DEL_POSTER = `
  <defs>
  <radialGradient id="lore-poster-bgGlow" cx="50%" cy="46%" r="60%">
  <stop offset="0%" stop-color="#3B2654" />
  <stop offset="55%" stop-color="#241936" />
  <stop offset="100%" stop-color="#171024" />
  </radialGradient>
  <linearGradient id="lore-poster-angularRed" x1="0%" y1="0%" x2="100%" y2="100%">
  <stop offset="0%" stop-color="#FF7B54" />
  <stop offset="45%" stop-color="#F14668" />
  <stop offset="100%" stop-color="#B8255F" />
  </linearGradient>
  <linearGradient id="lore-poster-angularLight" x1="0%" y1="0%" x2="0%" y2="100%">
  <stop offset="0%" stop-color="#FF9E7A" />
  <stop offset="100%" stop-color="#E6426B" />
  </linearGradient>
  <linearGradient id="lore-poster-darkArmor" x1="0%" y1="0%" x2="0%" y2="100%">
  <stop offset="0%" stop-color="#3E2D5C" />
  <stop offset="100%" stop-color="#251A3B" />
  </linearGradient>
  <linearGradient id="lore-poster-midArmor" x1="0%" y1="0%" x2="100%" y2="100%">
  <stop offset="0%" stop-color="#58427D" />
  <stop offset="100%" stop-color="#34254F" />
  </linearGradient>
  <linearGradient id="lore-poster-tealGlow" x1="0%" y1="0%" x2="100%" y2="0%">
  <stop offset="0%" stop-color="#2BD2C9" />
  <stop offset="50%" stop-color="#7AF7EA" />
  <stop offset="100%" stop-color="#2BD2C9" />
  </linearGradient>
  </defs>
  <rect width="300" height="400" fill="url(#lore-poster-bgGlow)" />
  <circle cx="150" cy="180" r="108" fill="none" stroke="#4D376E" stroke-width="1.2" opacity="0.7" />
  <circle cx="150" cy="180" r="88" fill="none" stroke="#F14668" stroke-width="1" stroke-dasharray="14 8 4 8" opacity="0.45" />
  <circle cx="150" cy="180" r="68" fill="none" stroke="#4CE0D2" stroke-width="0.8" opacity="0.35" />
  <line x1="28" y1="342" x2="272" y2="342" stroke="#4D376E" stroke-width="1.5" />
  <line x1="65" y1="350" x2="235" y2="350" stroke="#F14668" stroke-width="1" opacity="0.5" />
  <ellipse cx="150" cy="342" rx="82" ry="9" fill="#120C1D" opacity="0.85" />
  <g fill="#FFD166">
  <path d="M58,108 L60,114 L66,116 L60,118 L58,124 L56,118 L50,116 L56,114 Z" />
  <path d="M242,148 L243.5,152.5 L248,154 L243.5,155.5 L242,160 L240.5,155.5 L236,154 L240.5,152.5 Z" />
  <circle cx="222" cy="86" r="2.2" />
  <circle cx="72" cy="242" r="2" />
  </g>
  <g fill="#4CE0D2" font-family="monospace" font-size="18" font-weight="bold" opacity="0.75">
  <text x="38" y="205">{</text>
  <text x="250" y="205">}</text>
  </g>
  <g fill="#FF7B54" font-family="monospace" font-size="12" font-weight="bold" opacity="0.65">
  <text x="48" y="275">&lt;/&gt;</text>
  <text x="230" y="268">&lt;/&gt;</text>
  </g>
  <g>
  <polygon points="105,130 56,96 42,138 92,162" fill="url(#lore-poster-darkArmor)" stroke="#6C5296" stroke-width="1.2" />
  <polygon points="94,134 62,110 53,134 86,150" fill="url(#lore-poster-angularRed)" opacity="0.85" />
  <polygon points="195,130 244,96 258,138 208,162" fill="url(#lore-poster-darkArmor)" stroke="#6C5296" stroke-width="1.2" />
  <polygon points="206,134 238,110 247,134 214,150" fill="url(#lore-poster-angularRed)" opacity="0.85" />
  </g>
  <g>
  <polygon points="118,224 140,224 138,268 112,268" fill="url(#lore-poster-darkArmor)" />
  <polygon points="110,268 140,268 134,328 102,328" fill="url(#lore-poster-midArmor)" stroke="#6C5296" stroke-width="1" />
  <polygon points="118,262 135,262 132,276 115,276" fill="url(#lore-poster-angularRed)" />
  <polygon points="108,284 128,284 124,316 105,316" fill="#2A1E40" />
  <polygon points="94,328 136,328 142,340 86,340" fill="url(#lore-poster-angularRed)" />
  <polygon points="94,328 116,328 114,340 86,340" fill="url(#lore-poster-angularLight)" />
  <polygon points="160,224 182,224 188,268 162,268" fill="url(#lore-poster-darkArmor)" />
  <polygon points="160,268 190,268 198,328 166,328" fill="url(#lore-poster-midArmor)" stroke="#6C5296" stroke-width="1" />
  <polygon points="165,262 182,262 185,276 168,276" fill="url(#lore-poster-angularRed)" />
  <polygon points="172,284 192,284 195,316 176,316" fill="#2A1E40" />
  <polygon points="164,328 206,328 214,340 158,340" fill="url(#lore-poster-angularRed)" />
  <polygon points="184,328 206,328 214,340 186,340" fill="#A62055" />
  </g>
  <g>
  <polygon points="122,196 178,196 170,222 130,222" fill="#211633" />
  <polygon points="134,214 166,214 160,242 150,250 140,242" fill="url(#lore-poster-midArmor)" stroke="#6C5296" stroke-width="1" />
  <polygon points="144,218 156,218 154,236 150,241 146,236" fill="url(#lore-poster-angularRed)" />
  <polygon points="116,212 134,216 132,240 110,236" fill="url(#lore-poster-darkArmor)" stroke="#6C5296" stroke-width="1" />
  <polygon points="184,212 166,216 168,240 190,236" fill="url(#lore-poster-darkArmor)" stroke="#6C5296" stroke-width="1" />
  </g>
  <g>
  <polygon points="84,158 106,158 102,196 80,196" fill="#231736" />
  <polygon points="74,192 104,192 98,236 68,236" fill="url(#lore-poster-midArmor)" stroke="#6C5296" stroke-width="1" />
  <polygon points="70,204 86,204 82,226 68,226" fill="url(#lore-poster-angularRed)" />
  <rect x="74" y="236" width="20" height="12" rx="2" fill="#201531" stroke="#6C5296" stroke-width="1" />
  <line x1="84" y1="248" x2="84" y2="262" stroke="#4CE0D2" stroke-width="2" opacity="0.7" />
  <polygon points="194,158 216,158 220,196 198,196" fill="#231736" />
  <polygon points="196,192 226,192 232,236 202,236" fill="url(#lore-poster-midArmor)" stroke="#6C5296" stroke-width="1" />
  <polygon points="214,204 230,204 232,226 218,226" fill="url(#lore-poster-angularRed)" />
  <rect x="206" y="236" width="20" height="12" rx="2" fill="#201531" stroke="#6C5296" stroke-width="1" />
  </g>
  <g>
  <polygon points="108,118 72,130 62,158 104,162" fill="url(#lore-poster-angularRed)" stroke="#FF9E7A" stroke-width="1" />
  <polygon points="106,124 78,134 72,152 100,155" fill="#2A1E40" opacity="0.45" />
  <polygon points="192,118 228,130 238,158 196,162" fill="url(#lore-poster-angularRed)" stroke="#B8255F" stroke-width="1" />
  <polygon points="194,124 222,134 228,152 200,155" fill="#1E1430" opacity="0.45" />
  </g>
  <g>
  <polygon points="106,120 150,108 194,120 184,196 150,210 116,196" fill="url(#lore-poster-darkArmor)" stroke="#6C5296" stroke-width="1.2" />
  <polygon points="150,122 186,134 179,180 150,196 121,180 114,134" fill="url(#lore-poster-angularRed)" />
  <polygon points="150,122 186,134 179,180 150,196" fill="#A62055" opacity="0.32" />
  <polygon points="150,132 172,178 162,178 158,169 142,169 138,178 128,178" fill="#FFF0E6" />
  <polygon points="150,145 155,160 145,160" fill="url(#lore-poster-angularRed)" />
  </g>
  <g>
  <rect x="142" y="100" width="16" height="12" fill="#211633" />
  <polygon points="130,78 150,68 170,78 172,102 150,110 128,102" fill="url(#lore-poster-midArmor)" stroke="#6C5296" stroke-width="1.2" />
  <polygon points="134,88 150,92 166,88 164,95 150,98 136,95" fill="url(#lore-poster-tealGlow)" stroke="#4CE0D2" stroke-opacity=".35" stroke-width="5" stroke-linejoin="round" />
  <polygon points="142,100 158,100 155,108 145,108" fill="url(#lore-poster-angularRed)" />
  <polygon points="150,76 114,52 134,78 150,82" fill="url(#lore-poster-angularLight)" />
  <polygon points="150,76 186,52 166,78 150,82" fill="url(#lore-poster-angularRed)" />
  <polygon points="147,74 150,64 153,74 150,82" fill="#FFD166" />
  </g>
`;
