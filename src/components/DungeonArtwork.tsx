import React, { useState } from 'react';
import { DUNGEON_BG_URL, HERO_PORTRAIT_URL } from '../data/dungeonData';
import { EnemyArchetype } from '../types/game';

export const DungeonBackdrop: React.FC<{ opacityClass?: string }> = ({
  opacityClass = 'opacity-20',
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-dark-surface-container-low via-dark-surface to-dark-surface" />
      {!imgError && (
        <img
          src={DUNGEON_BG_URL}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`absolute inset-0 w-full h-full object-cover ${opacityClass}`}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-transparent to-dark-surface/70" />
    </div>
  );
};

export const HeroPortrait: React.FC<{
  className?: string;
  alt?: string;
}> = ({
  className = 'w-24 h-24 rounded-md object-cover border-2 border-magic-fire shrink-0',
  alt = '18-year-old Hero in black coat',
}) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        className={`${className} bg-dark-surface-container-high flex items-center justify-center`}
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-4xl text-magic-fire" aria-hidden="true">
          swords
        </span>
      </div>
    );
  }

  return (
    <img
      src={HERO_PORTRAIT_URL}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={className}
    />
  );
};

export const EnemyIllustration: React.FC<{
  archetype: EnemyArchetype;
  isBoss?: boolean;
}> = ({ archetype, isBoss = false }) => {
  const sizeClass = isBoss ? 'w-16 h-16' : 'w-12 h-12';

  switch (archetype) {
    case 'slime':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <defs>
            <linearGradient id="slimeOuterGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B8C74A" />
              <stop offset="55%" stopColor="#8E9F26" />
              <stop offset="100%" stopColor="#6E7C18" />
            </linearGradient>
            <radialGradient id="slimeCoreGrad" cx="50%" cy="62%" r="45%">
              <stop offset="0%" stopColor="#FF9E7E" />
              <stop offset="65%" stopColor="#EE7459" />
              <stop offset="100%" stopColor="#EE7459" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M8 46c0-17 10-30 24-30s24 13 24 30c0 6-6 9-24 9S8 52 8 46z"
            fill="url(#slimeOuterGrad)"
            stroke="#3C4512"
            strokeWidth="2.2"
          />
          <ellipse cx="32" cy="41" rx="17" ry="12" fill="url(#slimeCoreGrad)" />
          <path
            d="M17 27c4-6 11-9 18-8"
            stroke="#F4F8D4"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            opacity="0.85"
          />
          <circle cx="24" cy="37" r="4.2" fill="#2A2410" stroke="#181508" strokeWidth="1" />
          <circle cx="40" cy="37" r="4.2" fill="#2A2410" stroke="#181508" strokeWidth="1" />
          <circle cx="22.8" cy="35.3" r="1.6" fill="#FFFFFF" />
          <circle cx="38.8" cy="35.3" r="1.6" fill="#FFFFFF" />
          <circle cx="25.5" cy="38.6" r="0.8" fill="#FFFFFF" opacity="0.85" />
          <circle cx="41.5" cy="38.6" r="0.8" fill="#FFFFFF" opacity="0.85" />
        </svg>
      );
    case 'goblin':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M18 28L4 17l10 17z" fill="#84CC16" stroke="#181D08" strokeWidth="2" />
          <path d="M44 27L58 17l-8 16z" fill="#65A30D" stroke="#181D08" strokeWidth="2" />
          <circle cx="15" cy="36" r="3" fill="none" stroke="#CBD5E1" strokeWidth="1.8" />
          <ellipse cx="31" cy="34" rx="16" ry="15" fill="#84CC16" stroke="#181D08" strokeWidth="2.2" />
          <circle cx="28" cy="30" r="3.6" fill="#FEF9C3" stroke="#181D08" strokeWidth="1.4" />
          <circle cx="38" cy="30" r="3.2" fill="#FEF9C3" stroke="#181D08" strokeWidth="1.4" />
          <circle cx="29" cy="30" r="1.3" fill="#181D08" />
          <circle cx="38.5" cy="30" r="1.2" fill="#181D08" />
          <path d="M23 25l7 2M34 27l7-2" stroke="#181D08" strokeWidth="2" strokeLinecap="round" />
          <path d="M33 31c6 0 11 2 13 6-4 2-9 2-13 0z" fill="#A3E635" stroke="#181D08" strokeWidth="1.8" />
          <path d="M23 41q9 3 16-1-4 7-16 1z" fill="#FFFFFF" stroke="#181D08" strokeWidth="1.6" />
          <path d="M48 48l6-22 4 2-6 22z" fill="#854D0E" stroke="#181D08" strokeWidth="1.6" />
        </svg>
      );
    case 'skeleton':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M18 52l4-10h20l4 10z" fill="#374151" stroke="#181A10" strokeWidth="2" />
          <path d="M26 42v10M38 42v10" stroke="#B34420" strokeWidth="2.5" />
          <path
            d="M19 27c0-10 6-15 13-15s13 5 13 15c0 4-2 7-4 9v6H23v-6c-2-2-4-5-4-9z"
            fill="#DCDFA8"
            stroke="#181A10"
            strokeWidth="2.2"
          />
          <path d="M26 14l2 5-3 3" stroke="#4B4F2E" strokeWidth="1.4" fill="none" />
          <ellipse cx="26.5" cy="27" rx="3.8" ry="3.5" fill="#0D0E09" />
          <ellipse cx="37.5" cy="27" rx="3.8" ry="3.5" fill="#0D0E09" />
          <path d="M32 30l2 3.5h-4z" fill="#0D0E09" />
          <path d="M25 38h14M28 36v5M32 36v5M36 36v5" stroke="#181A10" strokeWidth="1.6" />
          <path d="M47 48l7-24" stroke="#1F242B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="54" cy="22" r="5" fill="#1F242B" stroke="#090B0E" strokeWidth="1.5" />
          <path d="M54 14v16M46 22h16M49 17l10 10M59 17L49 27" stroke="#090B0E" strokeWidth="1.6" />
        </svg>
      );
    case 'hound':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M18 22l-3-13 11 8zM46 22l3-13-11 8z" fill="#6B7280" stroke="#1E2024" strokeWidth="2" />
          <path d="M19 20l-2-8 6 5zM45 20l2-8-6 5z" fill="#373432" />
          <path d="M14 40l6 13 12-5 12 5 6-13-18-6z" fill="#EDE8DC" stroke="#1E2024" strokeWidth="1.8" />
          <path
            d="M15 30c0-10 7-15 17-15s17 5 17 15l-4 10-13 8-13-8z"
            fill="#8D959E"
            stroke="#1E2024"
            strokeWidth="2.1"
          />
          <path d="M17 34l9-2 6 12-11-3zM47 34l-9-2-6 12 11-3z" fill="#EDE8DC" />
          <ellipse cx="25" cy="27" rx="2.8" ry="1.8" fill="#F59E0B" stroke="#1E2024" strokeWidth="1" />
          <ellipse cx="39" cy="27" rx="2.8" ry="1.8" fill="#F59E0B" stroke="#1E2024" strokeWidth="1" />
          <circle cx="25" cy="27" r="1" fill="#111214" />
          <circle cx="39" cy="27" r="1" fill="#111214" />
          <ellipse cx="32" cy="39" rx="4" ry="2.8" fill="#121316" />
          <path d="M27 44l2 3 3-2 3 2 2-3" stroke="#FFFFFF" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'knight':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path
            d="M12 42l12-6h16l12 6-10 10H22z"
            fill="#434859"
            stroke="#0E1017"
            strokeWidth="2"
          />
          <path d="M44 43l14-4-12 8z" fill="#E5DFEE" stroke="#0E1017" strokeWidth="1.6" />
          <path
            d="M20 40c-2-5-2-13 0-18-6-4-7-13-1-17l2 4-2 2c2 5 5 8 10 8h6c5 0 8-3 10-8l-2-2 2-4c6 4 5 13-1 17 2 5 2 13 0 18-5 4-19 4-24 0z"
            fill="#F3F0FA"
            stroke="#0E1017"
            strokeWidth="2.1"
          />
          <ellipse cx="26" cy="31" rx="4.2" ry="5.5" fill="#08090D" />
          <ellipse cx="38" cy="31" rx="4.2" ry="5.5" fill="#08090D" />
        </svg>
      );
    case 'elemental':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path
            d="M14 44l3-24 15-6 15 6 3 24-18 8z"
            fill="#716052"
            stroke="#1E1915"
            strokeWidth="2.2"
          />
          <path d="M22 14l10-2 8 4-3 6-6-3-5 4z" fill="#95CF24" stroke="#5E9112" strokeWidth="1.4" />
          <rect x="17" y="25" width="30" height="6" fill="#968474" stroke="#1E1915" strokeWidth="1.8" />
          <rect x="18" y="31" width="28" height="6" fill="#181410" />
          <ellipse cx="25" cy="34" rx="3.2" ry="2" fill="#FACC15" />
          <ellipse cx="39" cy="34" rx="3.2" ry="2" fill="#FACC15" />
          <path d="M18 42h28" stroke="#181410" strokeWidth="3.5" />
          <path d="M21 43l2-5 2 5M30 43l2-5 2 5M39 43l2-5 2 5" fill="#8F8B86" stroke="#1E1915" strokeWidth="1.2" />
        </svg>
      );
    case 'wraith':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          {/* Pale cream ghostly flame tail */}
          <path
            d="M23 48h18l1 6-5-3-5 8-4-7-5 5z"
            fill="#FEF3C7"
            fillOpacity="0.85"
          />
          {/* Magenta-purple feathered wings */}
          <path
            d="M20 27C13 24 8 28 5 35l5-1 3 3 4-3 3 2z"
            fill="#A62F74"
            stroke="#14191F"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M44 27C51 24 56 28 59 35l-5-1-3 3-4-3-3 2z"
            fill="#A62F74"
            stroke="#14191F"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Tattered ice-teal robe & sleeves */}
          <path
            d="M21 28h22l4 21-5-3-4 4-6-4-6 4-4-4-5 3z"
            fill="#A9C6CE"
            stroke="#14191F"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M23 39l3 3-3 4-3-2zM38 40l4-1 1 5-4-1z" fill="#1B3138" />
          {/* Magenta collar & hood lining */}
          <path
            d="M21 26c3 4 7 4 11 1 4 3 8 3 11-1l-3-6H24z"
            fill="#A83277"
            stroke="#14191F"
            strokeWidth="1.5"
          />
          {/* Peaked tattered ice-teal hood */}
          <path
            d="M17 17c-4 1-5 5-4 8 2-2 4-2 5-1 0 3 4 4 14 4s14-1 14-6c0-8-6-14-14-14-6 0-12 3-15 9z"
            fill="#DCEEF2"
            stroke="#14191F"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M25 11l4 3-5 3-3-3z" fill="#1B3138" />
          {/* Pitch-black void face & glowing white slanted eyes */}
          <path
            d="M22 22c0-4 4-6 10-6s10 2 10 6-4 5-10 5-10-1-10-5z"
            fill="#08090D"
            stroke="#A83277"
            strokeWidth="1.5"
          />
          <ellipse cx="27.5" cy="21" rx="2.7" ry="1.3" transform="rotate(14 27.5 21)" fill="#FFFFFF" />
          <ellipse cx="36.5" cy="21" rx="2.7" ry="1.3" transform="rotate(-14 36.5 21)" fill="#FFFFFF" />
        </svg>
      );
    case 'crypt_sentinel':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          {/* Glowing electric-blue waist & shoulder core */}
          <ellipse cx="32" cy="50" rx="16" ry="5" fill="#00D8FF" />
          <circle cx="14" cy="30" r="6" fill="#00D8FF" fillOpacity="0.85" />
          <circle cx="50" cy="30" r="6" fill="#00D8FF" fillOpacity="0.85" />
          {/* Chunky dark slate shoulders & chest boulders */}
          <path
            d="M8 31l7-11 10 4-3 17H10zM56 31l-7-11-10 4 3 17h12z"
            fill="#26343B"
            stroke="#0D1317"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M17 24l15-4 15 4 3 23H14z"
            fill="#3A4C55"
            stroke="#0D1317"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Carved glowing cyan chest spiral rune */}
          <path
            d="M27 41V31h10v8h-6v-4h3"
            fill="none"
            stroke="#00D8FF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cylindrical head with pale grey cap & glowing blue keyhole eye */}
          <path d="M25 22V11h14v11z" fill="#26343B" stroke="#0D1317" strokeWidth="1.8" />
          <path d="M24 12l4-4h8l4 4-4 3h-8z" fill="#969C90" stroke="#0D1317" strokeWidth="1.6" />
          <circle cx="32" cy="17.5" r="3" fill="#00D8FF" />
          <rect x="30.8" y="18.5" width="2.4" height="4.5" fill="#00D8FF" />
        </svg>
      );
    case 'abyssal_sentinel':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          {/* Hovering Abyssal Shadow Specter behind rear shoulder */}
          <path
            d="M42 28c1-8-2-14-6-16 4-4 9-5 14-2-2 2-1 4 1 5 4-2 6-5 6-8 2 5 1 11-4 14 2 2 3 6 1 9l-5-3-3 7z"
            fill="#080A0F"
            stroke="#334155"
            strokeWidth="1.3"
          />
          <ellipse cx="47" cy="15" rx="2.2" ry="1.1" fill="#F8FAFC" />
          {/* Weathered grey stone shoulders & torso */}
          <circle cx="13" cy="34" r="9" fill="#5E5C54" stroke="#151513" strokeWidth="1.8" />
          <circle cx="43" cy="34" r="9" fill="#5E5C54" stroke="#151513" strokeWidth="1.8" />
          <path
            d="M15 26c4-6 22-6 26 0l-3 26H18z"
            fill="#7D7B73"
            stroke="#151513"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Glowing cyan chest diamond sigil & lightning cracks */}
          <path
            d="M19 33l5 4 4-1 5 2 6-4M19 44l6-3 7 1 5 3"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path d="M28 32l4 5-4 5-4-5z" fill="#E0F7FF" stroke="#38BDF8" strokeWidth="1.5" />
          {/* Craggy rock head & underbite jaw with glowing cyan eyes */}
          <path
            d="M21 24l-1-9 5-4h6l5 4-1 9z"
            fill="#858278"
            stroke="#151513"
            strokeWidth="1.8"
          />
          <rect x="23" y="16.5" width="10" height="3.2" fill="#181A1D" />
          <circle cx="25.5" cy="18" r="1.4" fill="#E0F7FF" />
          <circle cx="30.5" cy="18" r="1.4" fill="#E0F7FF" />
        </svg>
      );
    case 'boss_shadow_vanguard':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          {/* Sweeping cyan-teal slash crescent */}
          <path
            d="M36 12c12 4 19 15 18 32-3-10-10-19-18-24z"
            fill="#0EA5E9"
            fillOpacity="0.45"
          />
          {/* Flowing cyan ninja scarf tail */}
          <path
            d="M25 36L11 47l4 4 14-10z"
            fill="#38BDF8"
            stroke="#0284C7"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Black ninja torso with cyan rim */}
          <path
            d="M23 36h14l2 17H21z"
            fill="#06070A"
            stroke="#22D3EE"
            strokeWidth="1.8"
          />
          {/* Cyan scarf collar */}
          <ellipse cx="30" cy="35" rx="10" ry="4" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.3" />
          {/* Tied headband ears */}
          <path
            d="M25 14l-5-6 4 2 2-5 3 8z"
            fill="#06070A"
            stroke="#22D3EE"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Round black ninja head with cyan outline */}
          <circle cx="31" cy="23" r="12" fill="#06070A" stroke="#22D3EE" strokeWidth="2" />
          {/* Fierce slanted cyan eyes */}
          <path
            d="M23 20c4 1 6 3 6 6-3 1-5-1-6-6zM39 20c-4 1-6 3-6 6 3 1 5-1 6-6z"
            fill="#38BDF8"
          />
          {/* Gleaming katana */}
          <path
            d="M33 44l22 5-3 2.5-20-4z"
            fill="#0F172A"
            stroke="#E0F7FF"
            strokeWidth="1.4"
          />
        </svg>
      );
    case 'boss_ashen_warden':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          {/* Orange exo-armor collar cowl & pauldrons */}
          <path
            d="M12 46l3-24c3-9 29-9 32 0l3 24H12z"
            fill="#D97B12"
            stroke="#181A1E"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="31" cy="24" r="14" fill="#3A3E44" stroke="#181A1E" strokeWidth="1.6" />
          {/* Glowing green shoulder sensor */}
          <circle cx="43" cy="31" r="2.6" fill="#4ADE80" />
          {/* Unhelmeted gruff face & dark cropped hair */}
          <rect x="23" y="16" width="16" height="16" rx="4" fill="#D99B7B" stroke="#181A1E" strokeWidth="1.6" />
          <path d="M22 20l1-6h15l1 5-4-1H25z" fill="#242220" stroke="#181A1E" strokeWidth="1.3" />
          <path d="M26 23h3M33 23h3" stroke="#18181B" strokeWidth="1.8" strokeLinecap="round" />
          {/* Heavy gunmetal combat shotgun across chest */}
          <path
            d="M14 39h40v8H34l-2 6h-7l-1-6H14z"
            fill="#474C52"
            stroke="#181A1E"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect x="27" y="35" width="11" height="4" fill="#22252A" stroke="#181A1E" strokeWidth="1.2" />
          <path d="M55 43l6-4-1 8z" fill="#FBBF24" />
        </svg>
      );
    case 'boss_duskblade':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M14 52l4-24 14-16 14 16 4 24z" fill="#1E1B2E" stroke="#A855F7" strokeWidth="1.8" />
          <path d="M22 24c0-7 4-11 10-11s10 4 10 11l-10 4z" fill="#3B0764" stroke="#C084FC" strokeWidth="1.6" />
          <circle cx="28" cy="23" r="1.6" fill="#E9D5FF" />
          <circle cx="36" cy="23" r="1.6" fill="#E9D5FF" />
          <path d="M12 48l42-16" stroke="#C084FC" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'boss_minotaur':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M10 12c0 12 7 15 12 15M54 12c0 12-7 15-12 15" stroke="#E7E5E4" strokeWidth="3.8" fill="none" strokeLinecap="round" />
          <path d="M20 22h24l-3 28H23z" fill="#B91C1C" stroke="#1A0909" strokeWidth="2" />
          <rect x="26" y="37" width="12" height="9" rx="3" fill="#7F1D1D" stroke="#1A0909" strokeWidth="1.5" />
          <circle cx="27" cy="31" r="2.3" fill="#FACC15" />
          <circle cx="37" cy="31" r="2.3" fill="#FACC15" />
          <circle cx="32" cy="46" r="4" stroke="#FBBF24" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'boss_tempest':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M10 18l8 10-6 12M54 18l-8 10 6 12" stroke="#38BDF8" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M20 20l6-10 6 6 6-7 6 11z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.4" />
          <path d="M18 28h28l-3 22H21z" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="27" cy="25" r="2" fill="#38BDF8" />
          <circle cx="37" cy="25" r="2" fill="#38BDF8" />
          <path d="M14 52l36-22" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'boss_lich':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M20 20l5-10 7 6 7-6 5 10" stroke="#CA8A04" strokeWidth="2.4" fill="none" />
          <path d="M22 20h20v16l-10 10-10-10z" fill="#E5E7EB" stroke="#1E293B" strokeWidth="2" />
          <circle cx="27" cy="29" r="2.5" fill="#22D3EE" />
          <circle cx="37" cy="29" r="2.5" fill="#22D3EE" />
          <circle cx="15" cy="42" r="6" fill="#22D3EE" fillOpacity="0.85" />
          <path d="M24 44h16" stroke="#CA8A04" strokeWidth="2.2" />
        </svg>
      );
    case 'boss_colossus':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M10 34l8-14 14-4 14 4 8 14-6 18H16z" fill="#334155" stroke="#0F172A" strokeWidth="2" />
          <rect x="24" y="13" width="16" height="14" rx="3" fill="#64748B" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="28" cy="20" r="1.8" fill="#E0F2FE" />
          <circle cx="36" cy="20" r="1.8" fill="#E0F2FE" />
          <path d="M32 30l7 8-7 8-7-8z" fill="none" stroke="#38BDF8" strokeWidth="2.2" />
        </svg>
      );
    case 'boss_dragon':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M6 20l14-8 12 8 12-8 14 8-10 12-16 18-16-18z" fill="#991B1B" stroke="#111827" strokeWidth="2" />
          <path d="M22 24l10-6 10 6-4 18H26z" fill="#1F2937" stroke="#EF4444" strokeWidth="1.8" />
          <path d="M25 29l4 2M39 29l-4 2" stroke="#FB923C" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'boss_cinder':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M18 48l4-24 10-12 10 12 4 24z" fill="#991B1B" stroke="#18181B" strokeWidth="1.8" />
          <path d="M23 26h18v12H23z" fill="#18181B" />
          <ellipse cx="28" cy="27" rx="2.2" ry="1.2" fill="#FB923C" />
          <ellipse cx="36" cy="27" rx="2.2" ry="1.2" fill="#FB923C" />
          <path d="M10 42l14-8M54 42l-14-8" stroke="#FB923C" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'boss_gatekeeper':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M18 18l-4-8 8 4M46 18l4-8-8 4" stroke="#F97316" strokeWidth="2.4" fill="none" />
          <path d="M16 20h32l-4 30H20z" fill="#1C1917" stroke="#F97316" strokeWidth="2.2" />
          <path d="M24 30l8 8 8-8M32 38v10" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="26" cy="25" r="2" fill="#FBBF24" />
          <circle cx="38" cy="25" r="2" fill="#FBBF24" />
        </svg>
      );
    case 'boss_ronin':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <circle cx="32" cy="28" r="20" fill="#E2E8F0" fillOpacity="0.16" />
          <path d="M8 25L32 11l24 14z" fill="#B48A5A" stroke="#573B1E" strokeWidth="2" strokeLinejoin="round" />
          <path d="M21 26h22l2 24H19z" fill="#1E293B" stroke="#60A5FA" strokeWidth="1.6" />
          <path d="M14 48l38-12" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'boss_executioner':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M20 26l12-14 12 14v24H20z" fill="#44403C" stroke="#18181B" strokeWidth="1.8" />
          <path d="M24 27h16v8H24z" fill="#C89B7B" />
          <path d="M44 16c10 4 12 18 2 24l-6-8 4-16z" fill="#78716C" stroke="#F59E0B" strokeWidth="2" />
          <path d="M22 48l26-30" stroke="#57534E" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'boss_reaper':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M18 50l4-26 10-12 10 12 4 26z" fill="#18181B" stroke="#DC2626" strokeWidth="1.8" />
          <circle cx="32" cy="25" r="7" fill="#E5E7EB" />
          <circle cx="29" cy="24" r="1.5" fill="#EF4444" />
          <circle cx="35" cy="24" r="1.5" fill="#EF4444" />
          <path d="M14 52l34-36c6 4 6 12-2 16" fill="none" stroke="#EF4444" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'boss_wyrm':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path
            d="M16 52c-6-10 8-18 6-28-2-8 10-12 22-8l-8 6 10 4-12 6"
            fill="none"
            stroke="#6B21A8"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="36" cy="20" r="2" fill="#F0ABFC" />
          <path d="M14 40l-4-4M20 30l-5-3M26 19l-4-5" stroke="#C084FC" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'boss_vortex':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <circle cx="32" cy="32" r="24" fill="none" stroke="#CBD5E1" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="18 8" />
          <path d="M22 20l4-8 6 5 6-5 4 8v28H22z" fill="#475569" stroke="#CBD5E1" strokeWidth="1.8" />
          <circle cx="28" cy="27" r="1.8" fill="#93C5FD" />
          <circle cx="36" cy="27" r="1.8" fill="#93C5FD" />
        </svg>
      );
    case 'boss_necromancer':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M18 52l4-28 10-12 10 12 4 28z" fill="#2E1065" stroke="#9333EA" strokeWidth="1.8" />
          <circle cx="14" cy="36" r="5" fill="#4C1D95" stroke="#C084FC" strokeWidth="1.4" />
          <circle cx="50" cy="36" r="5" fill="#4C1D95" stroke="#C084FC" strokeWidth="1.4" />
          <circle cx="32" cy="22" r="4" fill="#C084FC" />
        </svg>
      );
    case 'boss_voidreaver':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M18 22l5-12 9 7 9-7 5 12v28H18z" fill="#111827" stroke="#A855F7" strokeWidth="2" />
          <path d="M10 26l4-5 4 5-4 5zM50 26l4-5 4 5-4 5z" fill="#C084FC" />
          <circle cx="27" cy="29" r="2.2" fill="#E9D5FF" />
          <circle cx="37" cy="29" r="2.2" fill="#E9D5FF" />
          <path d="M32 36l4 5-4 5-4-5z" fill="#A855F7" />
        </svg>
      );
    case 'boss_eclipse':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <circle cx="32" cy="22" r="14" fill="#090A0F" stroke="#F59E0B" strokeWidth="2.8" />
          <path d="M18 26h28l-3 24H21z" fill="#111827" stroke="#FBBF24" strokeWidth="2" />
          <circle cx="28" cy="24" r="1.8" fill="#FBBF24" />
          <circle cx="36" cy="24" r="1.8" fill="#FBBF24" />
          <path d="M14 50l36-24" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'boss_celestial':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M6 22c8-8 16-4 18 8l-14 6zM58 22c-8-8-16-4-18 8l14 6z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.6" />
          <path d="M22 20l10-10 10 10v28H22z" fill="#F8FAFC" stroke="#FACC15" strokeWidth="2" />
          <circle cx="28" cy="26" r="1.8" fill="#FACC15" />
          <circle cx="36" cy="26" r="1.8" fill="#FACC15" />
        </svg>
      );
    case 'boss_sovereign':
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M6 18l14-6 12 10 12-10 14 6-8 18-18 14-18-14z" fill="#7F1D1D" stroke="#09090B" strokeWidth="2" />
          <path d="M20 20l5-10 7 6 7-6 5 10v22H20z" fill="#0F172A" stroke="#DC2626" strokeWidth="2.2" />
          <circle cx="27" cy="28" r="2.5" fill="#F87171" />
          <circle cx="37" cy="28" r="2.5" fill="#F87171" />
          <path d="M26 37l6 6 6-6" stroke="#DC2626" strokeWidth="2.2" fill="none" />
        </svg>
      );
    case 'boss_warden':
    default:
      return (
        <svg viewBox="0 0 64 64" className={sizeClass} aria-hidden="true">
          <path d="M16 14h32l4 20-20 20-20-20z" fill="#FF6B2B" fillOpacity="0.2" stroke="#FF6B2B" strokeWidth="2.5" />
          <path d="M22 28h20M32 14v40" stroke="#FBBF24" strokeWidth="2.2" />
        </svg>
      );
  }
};

export const BossChestIllustration: React.FC<{ opened?: boolean }> = ({ opened = false }) => {
  if (opened) {
    return (
      <svg viewBox="0 0 96 96" className="w-24 h-24" aria-hidden="true">
        <defs>
          <radialGradient id="chestGlow" cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FF6B2B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="48" cy="42" r="42" fill="url(#chestGlow)" />
        {/* Open Lid */}
        <path
          d="M18 34 L24 14 Q48 8 72 14 L78 34 Z"
          fill="#282C38"
          stroke="#FBBF24"
          strokeWidth="2.5"
        />
        {/* Golden Loot Light */}
        <path d="M24 44 L48 20 L72 44 Z" fill="#FBBF24" fillOpacity="0.35" />
        {/* Chest Base */}
        <rect
          x="16"
          y="42"
          width="64"
          height="36"
          rx="4"
          fill="#191B22"
          stroke="#FBBF24"
          strokeWidth="2.8"
        />
        <path d="M32 42v36M64 42v36" stroke="#FBBF24" strokeWidth="2.5" />
        <rect x="42" y="40" width="12" height="10" rx="2" fill="#FBBF24" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 96 96" className="w-24 h-24" aria-hidden="true">
      <defs>
        <radialGradient id="lockedChestGlow" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#FF6B2B" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FF6B2B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="52" r="40" fill="url(#lockedChestGlow)" />
      {/* Closed Domed Lid */}
      <path
        d="M16 44 Q18 24 48 24 Q78 24 80 44 Z"
        fill="#282C38"
        stroke="#FBBF24"
        strokeWidth="2.8"
      />
      {/* Chest Base */}
      <rect
        x="16"
        y="44"
        width="64"
        height="34"
        rx="4"
        fill="#191B22"
        stroke="#FBBF24"
        strokeWidth="2.8"
      />
      {/* Gold Bands */}
      <path d="M32 27v51M64 27v51" stroke="#FBBF24" strokeWidth="2.5" />
      {/* Glowing Lock */}
      <rect x="41" y="39" width="14" height="14" rx="2" fill="#FBBF24" stroke="#121318" strokeWidth="1.5" />
      <circle cx="48" cy="46" r="2.5" fill="#121318" />
    </svg>
  );
};

