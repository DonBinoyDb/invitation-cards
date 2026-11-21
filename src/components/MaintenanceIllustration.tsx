import React from 'react';

const MaintenanceIllustration: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Ambient background glow */}
      <div className="absolute w-64 h-64 md:w-80 md:h-80 rounded-full bg-gradient-to-tr from-brand-gold/15 via-amber-200/10 to-transparent blur-2xl -z-10 animate-pulse pointer-events-none" />

      <svg
        viewBox="0 0 400 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full max-w-[280px] sm:max-w-[340px] md:max-w-[380px] h-auto drop-shadow-sm"
      >
        <defs>
          {/* Gold Gradients */}
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DFBA73" />
            <stop offset="50%" stopColor="#B89745" />
            <stop offset="100%" stopColor="#8C6E28" />
          </linearGradient>

          <linearGradient id="goldLightGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F5E5C0" />
            <stop offset="100%" stopColor="#D4AF57" />
          </linearGradient>

          <linearGradient id="paperGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F9F6F0" />
          </linearGradient>

          <linearGradient id="tableGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E2DCD2" />
            <stop offset="50%" stopColor="#EFECE5" />
            <stop offset="100%" stopColor="#E2DCD2" />
          </linearGradient>

          <linearGradient id="darkAccGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2A2A2A" />
            <stop offset="100%" stopColor="#111111" />
          </linearGradient>

          {/* Soft Drop Shadow for Cards */}
          <filter id="softShadow" x="-10%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#111111" floodOpacity="0.08" />
          </filter>
        </defs>

        {/* --- Background Architectural Archway --- */}
        <path
          d="M 120 270 V 120 A 80 80 0 0 1 280 120 V 270"
          stroke="url(#goldGrad)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          opacity="0.5"
        />
        <path
          d="M 130 270 V 125 A 70 70 0 0 1 270 125 V 270"
          stroke="url(#goldGrad)"
          strokeWidth="0.75"
          opacity="0.3"
        />

        {/* Decorative Arch Keystones / Flourishes */}
        <circle cx="200" cy="40" r="3.5" fill="url(#goldGrad)" />
        <path d="M 195 40 Q 200 32 205 40" stroke="url(#goldGrad)" strokeWidth="1.2" fill="none" />
        <line x1="200" y1="44" x2="200" y2="52" stroke="url(#goldGrad)" strokeWidth="1" strokeDasharray="2 2" />

        {/* --- Worktable Surface Baseline --- */}
        <ellipse cx="200" cy="275" rx="150" ry="16" fill="url(#tableGrad)" />
        <line x1="60" y1="275" x2="340" y2="275" stroke="#D3CCC0" strokeWidth="1.5" strokeLinecap="round" />

        {/* --- Studio Easel / Stand --- */}
        {/* Easel rear leg */}
        <line x1="200" y1="90" x2="200" y2="265" stroke="#3D3A37" strokeWidth="3.5" strokeLinecap="round" />
        {/* Easel side legs */}
        <line x1="200" y1="90" x2="135" y2="272" stroke="#262423" strokeWidth="4" strokeLinecap="round" />
        <line x1="200" y1="90" x2="265" y2="272" stroke="#262423" strokeWidth="4" strokeLinecap="round" />
        {/* Easel shelf bar */}
        <rect x="110" y="224" width="180" height="7" rx="3" fill="#1C1B1A" />
        {/* Top peg */}
        <rect x="194" y="84" width="12" height="18" rx="2" fill="url(#goldGrad)" />
        <circle cx="200" cy="93" r="2.5" fill="#111111" />

        {/* --- Wedding Invitation Envelope (Angled in background) --- */}
        <g transform="rotate(-7 185 190)" filter="url(#softShadow)">
          <rect x="130" y="130" width="120" height="85" rx="4" fill="#F4EFE6" stroke="#DCD3C3" strokeWidth="1" />
          <path d="M 130 130 L 190 175 L 250 130" stroke="url(#goldGrad)" strokeWidth="1.2" fill="none" opacity="0.7" />
          {/* Gold envelope lining */}
          <path d="M 133 131 L 190 172 L 247 131" stroke="url(#goldLightGrad)" strokeWidth="0.8" fill="none" opacity="0.4" />
        </g>

        {/* --- Main Wedding Invitation Card on Easel --- */}
        <g transform="rotate(2 205 175)" filter="url(#softShadow)">
          {/* Card Body */}
          <rect x="145" y="110" width="115" height="118" rx="4" fill="url(#paperGrad)" stroke="#E5DEC9" strokeWidth="1" />
          
          {/* Inner Ornate Gold Border */}
          <rect x="151" y="116" width="103" height="106" rx="2" fill="none" stroke="url(#goldGrad)" strokeWidth="1" />
          <rect x="154" y="119" width="97" height="100" rx="1.5" fill="none" stroke="url(#goldGrad)" strokeWidth="0.5" strokeDasharray="3 2" />

          {/* Corner Floral Ornaments on Card */}
          <path d="M 154 125 A 6 6 0 0 1 160 119" stroke="url(#goldGrad)" strokeWidth="1" fill="none" />
          <path d="M 245 119 A 6 6 0 0 1 251 125" stroke="url(#goldGrad)" strokeWidth="1" fill="none" />
          <path d="M 154 213 A 6 6 0 0 0 160 219" stroke="url(#goldGrad)" strokeWidth="1" fill="none" />
          <path d="M 245 219 A 6 6 0 0 0 251 213" stroke="url(#goldGrad)" strokeWidth="1" fill="none" />

          {/* Card Monogram / Header Crest */}
          <circle cx="202" cy="138" r="9" fill="none" stroke="url(#goldGrad)" strokeWidth="0.9" />
          <path d="M 199 135 L 202 142 L 205 135" stroke="url(#goldGrad)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />

          {/* Calligraphy Simulated Lines */}
          <line x1="172" y1="155" x2="232" y2="155" stroke="url(#goldGrad)" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="166" y1="165" x2="238" y2="165" stroke="#9A9286" strokeWidth="1" strokeLinecap="round" />
          <line x1="176" y1="173" x2="228" y2="173" stroke="#B8B0A2" strokeWidth="0.9" strokeLinecap="round" />
          <line x1="184" y1="181" x2="220" y2="181" stroke="#B8B0A2" strokeWidth="0.8" strokeLinecap="round" />

          {/* Luxury Wax Seal Stamp on Card */}
          <circle cx="202" cy="198" r="8" fill="url(#goldGrad)" />
          <circle cx="202" cy="198" r="6" fill="#A48336" />
          <path d="M 200 196 L 202 201 L 205 196" stroke="#FFFFFF" strokeWidth="0.9" strokeLinecap="round" />
        </g>

        {/* --- Crafting & Maintenance Artisan Tools --- */}

        {/* Golden Compass / Drafting Divider (symbol of precision design & calibration) */}
        <g transform="translate(85, 175) rotate(-15)">
          <circle cx="25" cy="15" r="4.5" fill="url(#goldGrad)" stroke="#111" strokeWidth="0.8" />
          <line x1="25" y1="15" x2="10" y2="85" stroke="url(#goldGrad)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="25" y1="15" x2="40" y2="85" stroke="url(#goldGrad)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 14 55 Q 25 50 36 55" stroke="url(#goldGrad)" strokeWidth="1.2" fill="none" />
          {/* Compass needle tips */}
          <polygon points="9,85 11,85 10,92" fill="#555" />
          <polygon points="39,85 41,85 40,92" fill="#555" />
        </g>

        {/* Elegant Calligraphy Dip Pen (Crafting in action) */}
        <g transform="translate(260, 140) rotate(32)">
          {/* Pen handle (dark wood) */}
          <path d="M 10 0 L 14 0 L 13 85 L 11 85 Z" fill="url(#darkAccGrad)" />
          {/* Gold ferrule collar */}
          <rect x="10" y="85" width="4" height="10" rx="0.5" fill="url(#goldLightGrad)" />
          {/* Golden nib */}
          <polygon points="12,106 9,95 15,95" fill="url(#goldGrad)" stroke="#8C6E28" strokeWidth="0.5" />
          <line x1="12" y1="95" x2="12" y2="104" stroke="#4A3B18" strokeWidth="0.6" />
          <circle cx="12" cy="99" r="0.75" fill="#4A3B18" />
        </g>

        {/* Architect / Artisan Precision Ruler lying on table */}
        <g transform="translate(230, 260) rotate(-6)">
          <rect x="0" y="0" width="85" height="11" rx="1.5" fill="url(#goldLightGrad)" stroke="url(#goldGrad)" strokeWidth="0.8" />
          {/* Measurement notches */}
          <line x1="8" y1="0" x2="8" y2="5" stroke="#7A6025" strokeWidth="0.8" />
          <line x1="15" y1="0" x2="15" y2="3" stroke="#7A6025" strokeWidth="0.6" />
          <line x1="22" y1="0" x2="22" y2="3" stroke="#7A6025" strokeWidth="0.6" />
          <line x1="29" y1="0" x2="29" y2="5" stroke="#7A6025" strokeWidth="0.8" />
          <line x1="36" y1="0" x2="36" y2="3" stroke="#7A6025" strokeWidth="0.6" />
          <line x1="43" y1="0" x2="43" y2="3" stroke="#7A6025" strokeWidth="0.6" />
          <line x1="50" y1="0" x2="50" y2="5" stroke="#7A6025" strokeWidth="0.8" />
          <line x1="57" y1="0" x2="57" y2="3" stroke="#7A6025" strokeWidth="0.6" />
          <line x1="64" y1="0" x2="64" y2="3" stroke="#7A6025" strokeWidth="0.6" />
          <line x1="71" y1="0" x2="71" y2="5" stroke="#7A6025" strokeWidth="0.8" />
          <line x1="78" y1="0" x2="78" y2="3" stroke="#7A6025" strokeWidth="0.6" />
        </g>

        {/* Delicate Botanical Sprig / Olive Branch */}
        <g transform="translate(100, 240) rotate(-20)" stroke="url(#goldGrad)" strokeWidth="1" fill="none">
          <path d="M 0 30 Q 20 15 45 10" />
          {/* Leaves */}
          <path d="M 12 23 Q 8 14 15 13 Q 18 19 12 23" fill="#D8BE7D" opacity="0.6" />
          <path d="M 25 18 Q 28 8 35 11 Q 32 17 25 18" fill="#D8BE7D" opacity="0.6" />
          <path d="M 38 13 Q 36 3 44 4 Q 44 11 38 13" fill="#D8BE7D" opacity="0.6" />
        </g>

        {/* --- Floating Sparkles & Crafting Stars --- */}
        {/* Star 1 (Top Left) */}
        <path
          d="M 115 85 Q 115 95 105 95 Q 115 95 115 105 Q 115 95 125 95 Q 115 95 115 85"
          fill="url(#goldGrad)"
          className="animate-pulse"
        />

        {/* Star 2 (Top Right) */}
        <path
          d="M 290 80 Q 290 90 280 90 Q 290 90 290 100 Q 290 90 300 90 Q 290 90 290 80"
          fill="url(#goldGrad)"
        />

        {/* Star 3 (Mid Right) */}
        <path
          d="M 315 170 Q 315 176 309 176 Q 315 176 315 182 Q 315 176 321 176 Q 315 176 315 170"
          fill="url(#goldLightGrad)"
          className="animate-pulse"
        />

        {/* Star 4 (Bottom Left) */}
        <circle cx="85" cy="225" r="2" fill="url(#goldGrad)" />
        <circle cx="318" cy="130" r="1.5" fill="url(#goldGrad)" />
        <circle cx="130" cy="65" r="1.5" fill="url(#goldLightGrad)" />
      </svg>
    </div>
  );
};

export default MaintenanceIllustration;

