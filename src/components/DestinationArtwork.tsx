import { useState } from 'react';
import { Destination } from '../data/tripData';

interface DestinationArtworkProps {
  destination: Destination;
  className?: string;
}

function EditorialSceneSvg({ scene, name }: { scene: NonNullable<Destination['svgScene']>; name: string }) {
  switch (scene) {
    case 'jammu':
      return (
        <svg viewBox="0 0 800 500" className="h-full w-full object-cover" role="img" aria-label={name}>
          <defs>
            <linearGradient id="jammuSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B364E" />
              <stop offset="55%" stopColor="#D67C46" />
              <stop offset="100%" stopColor="#F5C487" />
            </linearGradient>
          </defs>
          <rect width="800" height="500" fill="url(#jammuSky)" />
          <circle cx="610" cy="145" r="46" fill="#FFE8B6" opacity="0.9" />
          <path d="M0 320 L130 220 L270 285 L430 190 L590 260 L720 205 L800 250 L800 500 L0 500 Z" fill="#294356" opacity="0.55" />
          <path d="M0 365 L170 285 L320 330 L470 275 L640 315 L800 285 L800 500 L0 500 Z" fill="#2D3A45" />
          {/* Bahu Fort silhouette & Raghunath spires */}
          <g fill="#19232C">
            <rect x="230" y="255" width="210" height="70" rx="2" />
            <rect x="215" y="235" width="38" height="90" />
            <rect x="415" y="235" width="38" height="90" />
            <path d="M234 235 L215 235 L234 205 L253 235 Z" />
            <path d="M434 235 L415 235 L434 205 L453 235 Z" />
            <path d="M315 255 L335 190 L355 255 Z" />
            <path d="M362 255 L378 210 L394 255 Z" />
            <path d="M276 255 L292 212 L308 255 Z" />
          </g>
          {/* Tawi river reflection */}
          <path d="M0 400 Q200 382 400 402 T800 392 L800 500 L0 500 Z" fill="#183246" />
          <path d="M260 432 Q420 422 620 436" stroke="#F5C487" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.55" />
          <path d="M320 456 Q480 448 640 458" stroke="#FFE8B6" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.4" />
        </svg>
      );

    case 'neelkanth':
      return (
        <svg viewBox="0 0 800 500" className="h-full w-full object-cover" role="img" aria-label={name}>
          <defs>
            <linearGradient id="neelSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0E2A38" />
              <stop offset="60%" stopColor="#1E5566" />
              <stop offset="100%" stopColor="#8DB8B0" />
            </linearGradient>
          </defs>
          <rect width="800" height="500" fill="url(#neelSky)" />
          <path d="M0 300 L140 165 L270 245 L415 110 L565 220 L710 140 L800 205 L800 500 L0 500 Z" fill="#163E4A" />
          <path d="M0 360 L190 250 L360 315 L520 225 L680 295 L800 265 L800 500 L0 500 Z" fill="#12303B" />
          {/* Mist bands */}
          <ellipse cx="420" cy="300" rx="340" ry="30" fill="#D5EBE6" opacity="0.22" />
          {/* Hilltop Shiva Temple Shikhara */}
          <g fill="#F0C77B">
            <path d="M375 268 L400 185 L425 268 Z" />
            <rect x="355" y="268" width="90" height="44" rx="2" fill="#D9823B" />
            <rect x="387" y="286" width="26" height="26" fill="#1A2830" />
            <line x1="400" y1="168" x2="400" y2="190" stroke="#FFE9B0" strokeWidth="3" />
            <path d="M393 175 Q400 184 407 175" stroke="#FFE9B0" strokeWidth="2.5" fill="none" />
          </g>
          {/* Winding mountain road */}
          <path d="M60 500 C180 440 240 420 350 400 C480 375 560 415 760 355" stroke="#24333C" strokeWidth="26" fill="none" strokeLinecap="round" />
          <path d="M60 500 C180 440 240 420 350 400 C480 375 560 415 760 355" stroke="#F4D38B" strokeWidth="3" strokeDasharray="12 12" fill="none" />
        </svg>
      );

    case 'fatehpur':
      return (
        <svg viewBox="0 0 800 500" className="h-full w-full object-cover" role="img" aria-label={name}>
          <defs>
            <linearGradient id="fsSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B2126" />
              <stop offset="55%" stopColor="#C4663E" />
              <stop offset="100%" stopColor="#F4C185" />
            </linearGradient>
          </defs>
          <rect width="800" height="500" fill="url(#fsSky)" />
          <circle cx="200" cy="140" r="44" fill="#FFF0C7" opacity="0.88" />
          {/* Buland Darwaza Mughal Gateway */}
          <rect x="190" y="130" width="420" height="310" fill="#7D2D24" />
          <rect x="210" y="150" width="380" height="290" fill="#983A2E" />
          {/* Central monumental arch */}
          <path d="M315 440 L315 265 Q400 170 485 265 L485 440 Z" fill="#461B1A" />
          <path d="M342 440 L342 300 Q400 232 458 300 L458 440 Z" fill="#281012" />
          {/* Top chhatris */}
          <g fill="#F4C185" opacity="0.9">
            <path d="M240 130 Q260 100 280 130 Z" />
            <path d="M310 130 Q330 96 350 130 Z" />
            <path d="M375 130 Q400 88 425 130 Z" />
            <path d="M450 130 Q470 96 490 130 Z" />
            <path d="M520 130 Q540 100 560 130 Z" />
          </g>
          {/* Grand steps */}
          <polygon points="150,440 650,440 720,500 80,500" fill="#5D221D" />
          <line x1="125" y1="460" x2="675" y2="460" stroke="#983A2E" strokeWidth="3" />
          <line x1="100" y1="480" x2="700" y2="480" stroke="#983A2E" strokeWidth="3" />
        </svg>
      );

    case 'mathura':
      return (
        <svg viewBox="0 0 800 500" className="h-full w-full object-cover" role="img" aria-label={name}>
          <defs>
            <linearGradient id="matSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#26284F" />
              <stop offset="55%" stopColor="#9C565E" />
              <stop offset="100%" stopColor="#F5B46E" />
            </linearGradient>
          </defs>
          <rect width="800" height="500" fill="url(#matSky)" />
          <circle cx="620" cy="145" r="42" fill="#FFE6A8" opacity="0.9" />
          {/* Vishram Ghat arched pavilions & temple shikhars */}
          <g fill="#3E2538">
            <rect x="60" y="255" width="680" height="105" />
            <path d="M165 255 L205 145 L245 255 Z" />
            <path d="M345 255 L395 118 L445 255 Z" />
            <path d="M535 255 L575 162 L615 255 Z" />
          </g>
          {/* Glowing ghat arches */}
          <g fill="#F4B266" opacity="0.85">
            <path d="M110 360 L110 305 Q135 280 160 305 L160 360 Z" />
            <path d="M210 360 L210 305 Q235 280 260 305 L260 360 Z" />
            <path d="M365 360 L365 296 Q395 268 425 296 L425 360 Z" />
            <path d="M510 360 L510 305 Q535 280 560 305 L560 360 Z" />
            <path d="M610 360 L610 305 Q635 280 660 305 L660 360 Z" />
          </g>
          {/* Yamuna River & floating diyas */}
          <rect x="0" y="360" width="800" height="140" fill="#1B2A47" />
          <circle cx="240" cy="415" r="4" fill="#FFD166" />
          <circle cx="380" cy="435" r="5" fill="#FFD166" />
          <circle cx="490" cy="410" r="4" fill="#FFD166" />
          <circle cx="600" cy="442" r="5" fill="#FFD166" />
          <path d="M210 432 Q390 422 570 435" stroke="#F5B46E" strokeWidth="2.5" fill="none" opacity="0.45" />
        </svg>
      );

    case 'datia':
    default:
      return (
        <svg viewBox="0 0 800 500" className="h-full w-full object-cover" role="img" aria-label={name}>
          <defs>
            <linearGradient id="datSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6D2E1B" />
              <stop offset="55%" stopColor="#D6872E" />
              <stop offset="100%" stopColor="#FCE09B" />
            </linearGradient>
          </defs>
          <rect width="800" height="500" fill="url(#datSky)" />
          <circle cx="400" cy="185" r="68" fill="#FFF2C4" opacity="0.85" />
          {/* Bundela Palace / Pitambara Shakti Peeth golden silhouette */}
          <g fill="#422217">
            <rect x="170" y="250" width="460" height="155" rx="2" />
            <rect x="235" y="190" width="330" height="60" />
            <path d="M365 190 L400 115 L435 190 Z" />
            <path d="M210 250 Q235 210 260 250 Z" />
            <path d="M540 250 Q565 210 590 250 Z" />
          </g>
          {/* Warm sandstone arches */}
          <g fill="#E5A24B" opacity="0.8">
            <rect x="265" y="290" width="38" height="56" rx="19" />
            <rect x="381" y="280" width="38" height="66" rx="19" />
            <rect x="497" y="290" width="38" height="56" rx="19" />
          </g>
          <rect x="0" y="405" width="800" height="95" fill="#2A1712" />
        </svg>
      );
  }
}

export default function DestinationArtwork({ destination, className = 'h-48 w-full' }: DestinationArtworkProps) {
  const [imgError, setImgError] = useState(false);

  if (destination.image && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#1E242B] ${className}`}>
        <img
          src={destination.image}
          alt={`${destination.name} — ${destination.hindiTag}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#1E242B] ${className}`}>
      <EditorialSceneSvg scene={destination.svgScene || 'datia'} name={destination.name} />
    </div>
  );
}
