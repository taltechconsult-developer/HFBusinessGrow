import React from 'react';

export type StudioGraphicVariant =
  | 'bunk-bed'
  | 'boardroom-table'
  | 'brass-mirror-console'
  | 'shoe-cabinet'
  | 'storage-ottoman'
  | 'entryway-bench'
  | 'vanity-dresser'
  | 'bar-stools'
  | 'credenza-sideboard'
  | 'boucle-sofa'
  | 'platform-bed'
  | 'custom-piece';

interface StudioFurnitureGraphicProps {
  variant: string;
  alt: string;
  className?: string;
}

const PALETTES: Record<string, { bgTop: string; bgBottom: string; floor: string; accent: string }> = {
  'bunk-bed': { bgTop: '#EEF2F5', bgBottom: '#E0E7ED', floor: '#D3DCE3', accent: '#4C7A9B' },
  'boardroom-table': { bgTop: '#EFECE6', bgBottom: '#E3DDD3', floor: '#D5CDC0', accent: '#B8894A' },
  'brass-mirror-console': { bgTop: '#F5EFE6', bgBottom: '#E9DFCF', floor: '#DDD0BC', accent: '#C49A45' },
  'shoe-cabinet': { bgTop: '#F3EFE9', bgBottom: '#E5DDD2', floor: '#D8CEC0', accent: '#9B6B43' },
  'storage-ottoman': { bgTop: '#EEF2EE', bgBottom: '#DFE7DF', floor: '#D0DBD0', accent: '#2D6A54' },
  'entryway-bench': { bgTop: '#F4F0EA', bgBottom: '#E8E0D5', floor: '#DAD0C2', accent: '#8B5E3C' },
  'vanity-dresser': { bgTop: '#F6F1EE', bgBottom: '#ECE2DC', floor: '#E0D3CB', accent: '#B68A6E' },
  'bar-stools': { bgTop: '#F1EFEA', bgBottom: '#E5E1D8', floor: '#D6D1C6', accent: '#A67C52' },
  'credenza-sideboard': { bgTop: '#F4F2ED', bgBottom: '#E8E3DA', floor: '#DAD4C8', accent: '#9A7A58' },
  'boucle-sofa': { bgTop: '#F5F2ED', bgBottom: '#EAE4DB', floor: '#DDD5C9', accent: '#C4A484' },
  'platform-bed': { bgTop: '#EFEFF2', bgBottom: '#E1E2E8', floor: '#D3D5DD', accent: '#5D667A' },
  'custom-piece': { bgTop: '#F4F1EC', bgBottom: '#E7E1D8', floor: '#DAD3C8', accent: '#9A7A58' },
};

export const StudioFurnitureGraphic: React.FC<StudioFurnitureGraphicProps> = ({
  variant,
  alt,
  className = '',
}) => {
  const palette = PALETTES[variant] || PALETTES['custom-piece'];

  const renderPiece = () => {
    switch (variant) {
      case 'bunk-bed':
        return (
          <g>
            {/* Floor shadow */}
            <ellipse cx="200" cy="242" rx="135" ry="12" fill="rgba(45,41,38,0.12)" />
            {/* Left bookshelf tower */}
            <rect x="64" y="68" width="44" height="170" rx="3" fill="#D5B895" stroke="#8C6D4F" strokeWidth="1.5" />
            <line x1="68" y1="110" x2="104" y2="110" stroke="#8C6D4F" strokeWidth="2" />
            <line x1="68" y1="154" x2="104" y2="154" stroke="#8C6D4F" strokeWidth="2" />
            <line x1="68" y1="198" x2="104" y2="198" stroke="#8C6D4F" strokeWidth="2" />
            {/* Mini books */}
            <rect x="72" y="84" width="7" height="24" rx="1" fill="#4C7A9B" />
            <rect x="81" y="88" width="6" height="20" rx="1" fill="#C4A484" />
            <rect x="89" y="82" width="8" height="26" rx="1" fill="#2D2926" />
            {/* Main frame posts */}
            <rect x="108" y="54" width="10" height="186" rx="2" fill="#C7A37B" stroke="#7A5D41" strokeWidth="1.2" />
            <rect x="278" y="54" width="10" height="186" rx="2" fill="#C7A37B" stroke="#7A5D41" strokeWidth="1.2" />
            {/* Upper bunk */}
            <rect x="118" y="102" width="160" height="16" rx="2" fill="#B8926A" />
            <rect x="122" y="82" width="152" height="20" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
            <rect x="126" y="74" width="32" height="10" rx="4" fill="#7BA2BD" />
            {/* Guardrail */}
            <rect x="118" y="64" width="160" height="6" rx="2" fill="#D5B895" />
            {/* Lower bunk */}
            <rect x="118" y="196" width="160" height="18" rx="2" fill="#B8926A" />
            <rect x="122" y="176" width="152" height="20" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
            <rect x="126" y="168" width="34" height="10" rx="4" fill="#4C7A9B" />
            {/* Under-bed drawers */}
            <rect x="120" y="216" width="76" height="22" rx="2" fill="#E3CEB4" stroke="#8C6D4F" strokeWidth="1" />
            <rect x="199" y="216" width="76" height="22" rx="2" fill="#E3CEB4" stroke="#8C6D4F" strokeWidth="1" />
            <circle cx="158" cy="227" r="2.5" fill="#4C7A9B" />
            <circle cx="237" cy="227" r="2.5" fill="#4C7A9B" />
            {/* Safety Staircase right */}
            <rect x="288" y="198" width="44" height="42" rx="2" fill="#D5B895" stroke="#8C6D4F" strokeWidth="1.2" />
            <rect x="288" y="156" width="32" height="42" rx="2" fill="#DFC5A5" stroke="#8C6D4F" strokeWidth="1.2" />
            <rect x="288" y="114" width="20" height="42" rx="2" fill="#E7D2B8" stroke="#8C6D4F" strokeWidth="1.2" />
          </g>
        );

      case 'boardroom-table':
        return (
          <g>
            <ellipse cx="200" cy="238" rx="145" ry="14" fill="rgba(45,41,38,0.14)" />
            {/* Back executive chairs */}
            {[110, 155, 200, 245, 290].map((cx) => (
              <g key={`bc-${cx}`}>
                <rect x={cx - 12} y="102" width="24" height="36" rx="6" fill="#2A2623" />
                <rect x={cx - 10} y="106" width="20" height="24" rx="4" fill="#3C3632" />
              </g>
            ))}
            {/* Sculptural walnut pedestals */}
            <path d="M115 162 L135 230 L165 230 L155 162 Z" fill="#4A2E1B" />
            <path d="M245 162 L235 230 L265 230 L285 162 Z" fill="#4A2E1B" />
            <rect x="130" y="226" width="140" height="6" rx="2" fill="#B8894A" />
            {/* Long mahogany/walnut tabletop */}
            <polygon points="62,146 338,146 356,166 44,166" fill="#633C24" />
            <rect x="44" y="164" width="312" height="8" rx="2" fill="#452715" />
            {/* Leather center inlay */}
            <polygon points="105,150 295,150 302,160 98,160" fill="#23201E" />
            {/* Brass power port modules */}
            <rect x="142" y="152" width="24" height="6" rx="1.5" fill="#C99E57" />
            <rect x="234" y="152" width="24" height="6" rx="1.5" fill="#C99E57" />
            {/* Front chairs silhouettes */}
            {[125, 200, 275].map((cx) => (
              <g key={`fc-${cx}`}>
                <rect x={cx - 13} y="168" width="26" height="44" rx="5" fill="#1F1D1B" stroke="#3D3834" strokeWidth="1" />
                <rect x={cx - 2} y="212" width="4" height="20" fill="#9A8F83" />
                <line x1={cx - 12} y1="232" x2={cx + 12} y2="232" stroke="#9A8F83" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            ))}
          </g>
        );

      case 'brass-mirror-console':
        return (
          <g>
            <ellipse cx="200" cy="242" rx="108" ry="11" fill="rgba(45,41,38,0.12)" />
            {/* Sunburst Brass Mirror */}
            <circle cx="200" cy="100" r="56" fill="none" stroke="#C49A45" strokeWidth="2" strokeDasharray="3 5" />
            <circle cx="200" cy="100" r="48" fill="#B88E3D" />
            <circle cx="200" cy="100" r="42" fill="#E6EEF2" />
            <path d="M174 78 L216 120" stroke="rgba(255,255,255,0.65)" strokeWidth="6" strokeLinecap="round" />
            <path d="M188 70 L226 108" stroke="rgba(255,255,255,0.45)" strokeWidth="3" strokeLinecap="round" />
            {/* Console Shelf */}
            <rect x="116" y="176" width="168" height="14" rx="2" fill="#5A3722" />
            <rect x="124" y="190" width="152" height="16" rx="2" fill="#462917" />
            {/* Fluted Legs */}
            <rect x="128" y="206" width="8" height="34" fill="#3D2212" />
            <rect x="264" y="206" width="8" height="34" fill="#3D2212" />
            <rect x="128" y="232" width="8" height="8" fill="#C49A45" />
            <rect x="264" y="232" width="8" height="8" fill="#C49A45" />
            {/* Ceramic Vase */}
            <path d="M148 176 C144 164 148 156 153 154 L153 148 L161 148 L161 154 C166 156 170 164 166 176 Z" fill="#D4C7B8" />
            <rect x="220" y="170" width="38" height="6" rx="1" fill="#C49A45" />
          </g>
        );

      case 'shoe-cabinet':
        return (
          <g>
            <ellipse cx="200" cy="242" rx="102" ry="11" fill="rgba(45,41,38,0.13)" />
            {/* Cabinet Body */}
            <rect x="112" y="68" width="176" height="152" rx="4" fill="#8C5A37" />
            <rect x="108" y="64" width="184" height="8" rx="2" fill="#6F4326" />
            {/* Legs */}
            <rect x="122" y="220" width="9" height="20" rx="2" fill="#5C361E" />
            <rect x="269" y="220" width="9" height="20" rx="2" fill="#5C361E" />
            {/* Ventilated Louvre Doors */}
            <rect x="122" y="80" width="74" height="130" rx="2" fill="#A06B44" stroke="#6E4427" strokeWidth="1" />
            <rect x="204" y="80" width="74" height="130" rx="2" fill="#A06B44" stroke="#6E4427" strokeWidth="1" />
            {[92, 104, 116, 128, 140, 152, 164, 176, 188, 200].map((y) => (
              <g key={`slat-${y}`}>
                <line x1="130" y1={y} x2="188" y2={y} stroke="#5B361D" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="212" y1={y} x2="270" y2={y} stroke="#5B361D" strokeWidth="2.4" strokeLinecap="round" />
              </g>
            ))}
            {/* Brass Handles */}
            <rect x="190" y="136" width="3" height="18" rx="1.5" fill="#D5AF63" />
            <rect x="207" y="136" width="3" height="18" rx="1.5" fill="#D5AF63" />
            {/* Decor bowl on top */}
            <path d="M180 56 Q200 68 220 56 Z" fill="#E8E1D5" stroke="#B6A894" strokeWidth="1" />
          </g>
        );

      case 'storage-ottoman':
        return (
          <g>
            <ellipse cx="200" cy="236" rx="122" ry="12" fill="rgba(45,41,38,0.13)" />
            {/* Brass legs */}
            <path d="M108 196 L102 230 L110 230 L118 196 Z" fill="#C49A45" />
            <path d="M292 196 L298 230 L290 230 L282 196 Z" fill="#C49A45" />
            {/* Storage base */}
            <rect x="92" y="146" width="216" height="52" rx="8" fill="#245946" />
            {/* Plinth */}
            <rect x="96" y="192" width="208" height="6" rx="2" fill="#B58B3B" />
            {/* Deep tufted velvet cushion top */}
            <rect x="86" y="114" width="228" height="36" rx="12" fill="#2F6F58" />
            {/* Tufted channel lines */}
            {[124, 162, 200, 238, 276].map((x) => (
              <g key={`tuft-${x}`}>
                <line x1={x} y1="116" x2={x} y2="148" stroke="#1E4B3A" strokeWidth="1.5" />
                <circle cx={x} cy="132" r="2.2" fill="#183D2F" />
              </g>
            ))}
            {/* Throw blanket folded over corner */}
            <path d="M244 114 L290 114 C298 114 302 120 302 132 L302 174 L250 174 Z" fill="#EFE8DC" opacity="0.92" />
            <line x1="254" y1="168" x2="298" y2="168" stroke="#C4A484" strokeWidth="2" />
          </g>
        );

      case 'entryway-bench':
        return (
          <g>
            <ellipse cx="200" cy="242" rx="124" ry="11" fill="rgba(45,41,38,0.13)" />
            {/* Tall Iroko Hall Tree Back */}
            <rect x="116" y="54" width="168" height="122" rx="3" fill="#7D4E2D" />
            {[136, 158, 180, 202, 224, 246, 268].map((x) => (
              <line key={`batten-${x}`} x1={x} y1="58" x2={x} y2="172" stroke="#5A361D" strokeWidth="2" />
            ))}
            {/* Brass coat hooks */}
            {[146, 182, 218, 254].map((x) => (
              <circle key={`hook-${x}`} cx={x} cy="84" r="4" fill="#D4AA56" />
            ))}
            {/* Bench Seat */}
            <rect x="94" y="172" width="212" height="14" rx="3" fill="#94603A" />
            <rect x="104" y="160" width="192" height="12" rx="5" fill="#DFD5C5" />
            {/* Lower Slatted Shelf */}
            <rect x="108" y="216" width="184" height="7" rx="2" fill="#6D4325" />
            {/* Bench Legs */}
            <rect x="104" y="186" width="10" height="52" rx="2" fill="#6D4325" />
            <rect x="286" y="186" width="10" height="52" rx="2" fill="#6D4325" />
          </g>
        );

      case 'vanity-dresser':
        return (
          <g>
            <ellipse cx="200" cy="242" rx="115" ry="11" fill="rgba(45,41,38,0.11)" />
            {/* Illuminated Arch Mirror */}
            <path d="M150 156 L150 96 A50 50 0 0 1 250 96 L250 156 Z" fill="#FDE6BA" opacity="0.55" />
            <path d="M156 156 L156 98 A44 44 0 0 1 244 98 L244 156 Z" fill="#E8F0F4" stroke="#B68A6E" strokeWidth="3" />
            <line x1="176" y1="88" x2="218" y2="130" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
            {/* Floating Vanity Desk */}
            <rect x="94" y="156" width="212" height="10" rx="2" fill="#F4F0EA" stroke="#D8CEC1" strokeWidth="1" />
            <rect x="98" y="166" width="204" height="32" rx="3" fill="#B68A6E" />
            <line x1="166" y1="166" x2="166" y2="198" stroke="#8C644B" strokeWidth="1.5" />
            <line x1="234" y1="166" x2="234" y2="198" stroke="#8C644B" strokeWidth="1.5" />
            <rect x="124" y="179" width="16" height="3" rx="1.5" fill="#E5C07B" />
            <rect x="192" y="179" width="16" height="3" rx="1.5" fill="#E5C07B" />
            <rect x="260" y="179" width="16" height="3" rx="1.5" fill="#E5C07B" />
            {/* Velvet Vanity Stool tucked underneath */}
            <rect x="166" y="204" width="68" height="20" rx="8" fill="#EFE4DC" stroke="#D5C6BA" strokeWidth="1" />
            <rect x="174" y="224" width="5" height="16" fill="#C49A45" />
            <rect x="221" y="224" width="5" height="16" fill="#C49A45" />
          </g>
        );

      case 'bar-stools':
        return (
          <g>
            <ellipse cx="145" cy="242" rx="46" ry="8" fill="rgba(45,41,38,0.12)" />
            <ellipse cx="255" cy="242" rx="46" ry="8" fill="rgba(45,41,38,0.12)" />
            {[145, 255].map((cx) => (
              <g key={`stool-${cx}`}>
                {/* Turned Walnut Legs */}
                <line x1={cx - 20} y1="144" x2={cx - 26} y2="238" stroke="#5A3923" strokeWidth="6" strokeLinecap="round" />
                <line x1={cx + 20} y1="144" x2={cx + 26} y2="238" stroke="#5A3923" strokeWidth="6" strokeLinecap="round" />
                {/* Brass Footrest Ring */}
                <rect x={cx - 24} y="198" width="48" height="4" rx="2" fill="#C9A050" />
                {/* Brass Tips */}
                <line x1={cx - 24} y1="226" x2={cx - 26} y2="238" stroke="#C9A050" strokeWidth="6" strokeLinecap="round" />
                <line x1={cx + 24} y1="226" x2={cx + 26} y2="238" stroke="#C9A050" strokeWidth="6" strokeLinecap="round" />
                {/* Sculpted Saddle Seat & Curved Backrest */}
                <rect x={cx - 28} y="132" width="56" height="14" rx="6" fill="#2E2925" />
                <path d={`M${cx - 26} 132 L${cx - 24} 96 C${cx - 24} 88 ${cx + 24} 88 ${cx + 24} 96 L${cx + 26} 132`} fill="none" stroke="#6E472D" strokeWidth="7" strokeLinecap="round" />
                <rect x={cx - 26} y="88" width="52" height="18" rx="6" fill="#7D5134" />
              </g>
            ))}
          </g>
        );

      case 'credenza-sideboard':
        return (
          <g>
            <ellipse cx="200" cy="238" rx="138" ry="12" fill="rgba(45,41,38,0.12)" />
            {/* Travertine Stone Top */}
            <rect x="74" y="128" width="252" height="10" rx="2" fill="#EAE2D6" stroke="#CFC4B4" strokeWidth="1" />
            {/* Fluted Oak Cabinet Body */}
            <rect x="78" y="138" width="244" height="68" rx="3" fill="#B5916B" />
            {/* 4 Cabinet Doors with Fluting */}
            {[84, 144, 204, 264].map((x) => (
              <g key={`door-${x}`}>
                <rect x={x} y="144" width="52" height="56" rx="2" fill="#C7A37B" stroke="#8C6B4B" strokeWidth="1" />
                {[0, 7, 14, 21, 28, 35, 42].map((dx) => (
                  <line key={dx} x1={x + 5 + dx} y1="148" x2={x + 5 + dx} y2="196" stroke="#9B7753" strokeWidth="1.5" />
                ))}
                <circle cx={x + 44} cy="172" r="2.5" fill="#2D2926" />
              </g>
            ))}
            {/* Tapered Legs */}
            <rect x="94" y="206" width="8" height="28" rx="2" fill="#7A5A3E" />
            <rect x="298" y="206" width="8" height="28" rx="2" fill="#7A5A3E" />
            {/* Decor Lamp & Bowl */}
            <circle cx="114" cy="110" r="14" fill="#FDF9F2" stroke="#D6CBB8" strokeWidth="1" />
            <rect x="109" y="122" width="10" height="6" fill="#9A7A58" />
          </g>
        );

      case 'boucle-sofa':
        return (
          <g>
            <ellipse cx="200" cy="238" rx="142" ry="13" fill="rgba(45,41,38,0.13)" />
            {/* Wooden plinth legs */}
            <rect x="88" y="212" width="16" height="18" rx="4" fill="#6D4B32" />
            <rect x="296" y="212" width="16" height="18" rx="4" fill="#6D4B32" />
            {/* Curved Sculptural Boucle Backrest */}
            <path d="M68 174 C68 106 112 96 200 96 C288 96 332 106 332 174 L332 214 L68 214 Z" fill="#EFEAE1" stroke="#DDD4C6" strokeWidth="1.5" />
            {/* Sculpted Seat Cushions */}
            <rect x="76" y="164" width="122" height="34" rx="14" fill="#FAF7F2" stroke="#E2D9CB" strokeWidth="1.2" />
            <rect x="202" y="164" width="122" height="34" rx="14" fill="#FAF7F2" stroke="#E2D9CB" strokeWidth="1.2" />
            {/* Curved Armrests */}
            <rect x="64" y="140" width="32" height="66" rx="16" fill="#E8E1D5" stroke="#D5CBB9" strokeWidth="1.2" />
            <rect x="304" y="140" width="32" height="66" rx="16" fill="#E8E1D5" stroke="#D5CBB9" strokeWidth="1.2" />
            {/* Accent Terracotta & Sage Pillows */}
            <rect x="98" y="136" width="32" height="30" rx="8" transform="rotate(-8 114 151)" fill="#B57554" />
            <rect x="270" y="136" width="32" height="30" rx="8" transform="rotate(8 286 151)" fill="#7B8E7A" />
          </g>
        );

      case 'platform-bed':
        return (
          <g>
            <ellipse cx="200" cy="238" rx="142" ry="13" fill="rgba(45,41,38,0.14)" />
            {/* Wide Winged Upholstered Headboard */}
            <rect x="76" y="72" width="248" height="110" rx="12" fill="#464E5E" />
            {[110, 155, 200, 245, 290].map((x) => (
              <line key={`panel-${x}`} x1={x} y1="78" x2={x} y2="170" stroke="#363D4A" strokeWidth="2" />
            ))}
            {/* Floating Platform Base */}
            <rect x="66" y="182" width="268" height="32" rx="6" fill="#5D667A" />
            {/* Recessed LED Warm Floating Shadow Glow */}
            <rect x="96" y="214" width="208" height="6" rx="3" fill="#F6C87A" opacity="0.65" />
            {/* Mattress & Crisp Duvet */}
            <rect x="90" y="146" width="220" height="40" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
            <rect x="90" y="160" width="220" height="28" rx="6" fill="#E6E9EF" />
            {/* Pillows */}
            <rect x="114" y="128" width="76" height="22" rx="7" fill="#FFFFFF" stroke="#D8DEE6" strokeWidth="1" />
            <rect x="210" y="128" width="76" height="22" rx="7" fill="#FFFFFF" stroke="#D8DEE6" strokeWidth="1" />
            <rect x="130" y="135" width="44" height="14" rx="5" fill="#C4A484" />
            <rect x="226" y="135" width="44" height="14" rx="5" fill="#C4A484" />
          </g>
        );

      default:
        return (
          <g>
            <ellipse cx="200" cy="234" rx="115" ry="11" fill="rgba(45,41,38,0.12)" />
            <rect x="108" y="110" width="184" height="96" rx="12" fill="#8B684C" />
            <rect x="120" y="124" width="160" height="68" rx="6" fill="#C4A484" />
            <rect x="124" y="206" width="10" height="24" rx="2" fill="#5B3F2B" />
            <rect x="266" y="206" width="10" height="24" rx="2" fill="#5B3F2B" />
          </g>
        );
    }
  };

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(180deg, ${palette.bgTop} 0%, ${palette.bgBottom} 72%, ${palette.floor} 72%, ${palette.floor} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full"
        aria-hidden="true"
      >
        {/* Subtle studio wall arch */}
        <path
          d="M110 216 L110 110 A90 90 0 0 1 290 110 L290 216"
          fill="rgba(255,255,255,0.28)"
        />
        {/* Studio Horizon Line */}
        <line x1="0" y1="216" x2="400" y2="216" stroke="rgba(45,41,38,0.08)" strokeWidth="1" />
        {/* Architectural Furniture Illustration */}
        {renderPiece()}
      </svg>
    </div>
  );
};
