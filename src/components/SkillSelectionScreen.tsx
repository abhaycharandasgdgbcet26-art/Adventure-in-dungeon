import React, { useEffect } from 'react';
import { BASE_MAX_HP, SKILL_ORDER, SKILLS } from '../data/dungeonData';
import { SavedGameState, SkillId } from '../types/game';
import { soundFX } from '../utils/sound';
import { DungeonBackdrop, HeroPortrait } from './DungeonArtwork';

interface SkillSelectionScreenProps {
  selectedSkill: SkillId;
  onSelectSkill: (skill: SkillId) => void;
  onStartDungeon: () => void;
  savedRun: SavedGameState | null;
  onContinueRun: () => void;
  highestFloorReached: number;
  muted: boolean;
  onToggleMute: () => void;
}

export const SkillSelectionScreen: React.FC<SkillSelectionScreenProps> = ({
  selectedSkill,
  onSelectSkill,
  onStartDungeon,
  savedRun,
  onContinueRun,
  highestFloorReached,
  muted,
  onToggleMute,
}) => {
  const activeInfo = SKILLS[selectedSkill];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '1') {
        soundFX.playSelect();
        onSelectSkill('healer');
      } else if (e.key === '2') {
        soundFX.playSelect();
        onSelectSkill('defender');
      } else if (e.key === '3') {
        soundFX.playSelect();
        onSelectSkill('attacker');
      } else if (e.key === '4') {
        soundFX.playSelect();
        onSelectSkill('mage');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelectSkill]);

  const handleCardSelect = (id: SkillId) => {
    soundFX.playSelect();
    onSelectSkill(id);
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col bg-dark-surface overflow-hidden">
      <DungeonBackdrop opacityClass="opacity-20" />

      {/* Top Header */}
      <header className="relative z-10 w-full bg-dark-surface-container-low/90 border-b border-dark-outline-variant px-gutter-md md:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <span
            role="status"
            className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high border border-dark-outline-variant text-magic-fire font-mono text-label-sm whitespace-nowrap shrink-0"
          >
            100-FLOOR DUNGEON
          </span>
          <h1 className="font-display text-headline-md md:text-headline-lg text-dark-on-surface whitespace-nowrap">
            ADVENTURING IN DUNGEON
          </h1>
        </div>
        <div className="flex items-center gap-gutter-md">
          {highestFloorReached > 1 && (
            <span className="hidden sm:inline font-mono text-label-sm text-gold-loot tabular-nums">
              BEST: FLOOR {highestFloorReached}
            </span>
          )}
          <span className="font-mono text-label-sm text-dark-on-surface-variant whitespace-nowrap">
            STEP 1 • CHOOSE YOUR SKILL
          </span>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {muted ? 'volume_off' : 'volume_up'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg justify-center">
        {/* Hero Profile Strip */}
        <section className="rounded-md bg-dark-surface-container/95 border border-dark-outline-variant p-gutter-lg flex flex-col md:flex-row items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-lg">
            <HeroPortrait className="w-24 h-24 rounded-md object-cover border-2 border-magic-fire shrink-0" />
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-display text-display-lg-mobile md:text-display-lg text-dark-on-surface">
                PLAYER SKILL SELECTION
              </h2>
              <p className="font-body text-body-md text-dark-on-surface-variant max-w-prose">
                You enter the dungeon as an 18-year-old lone swordsman in a black coat. Select one combat discipline before descending to Floor 1.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-md shrink-0 w-full md:w-auto justify-end">
            <div className="rounded bg-dark-surface-container-high border border-dark-outline-variant px-gutter-md py-gutter-sm flex flex-col">
              <span className="font-mono text-label-sm text-dark-on-surface-variant">BASE HP</span>
              <span className="font-headline text-headline-md text-hp-crimson tabular-nums">
                {BASE_MAX_HP} HP
              </span>
            </div>
            <div className="rounded bg-dark-surface-container-high border border-dark-outline-variant px-gutter-md py-gutter-sm flex flex-col">
              <span className="font-mono text-label-sm text-dark-on-surface-variant">STARTING GEAR</span>
              <span className="font-headline text-headline-md text-gold-loot whitespace-nowrap">
                Iron Sword
              </span>
            </div>
          </div>
        </section>

        {/* Skill Grid + Live Inspector */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* 4 Skill Cards */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
            {SKILL_ORDER.map((id) => {
              const skill = SKILLS[id];
              const isSelected = selectedSkill === id;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleCardSelect(id)}
                  aria-pressed={isSelected}
                  className={`text-left h-full rounded-md bg-dark-surface-container/95 border-2 p-gutter-lg transition-colors duration-state-change cursor-pointer flex flex-col justify-between gap-gutter-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magic-fire ${
                    isSelected
                      ? skill.borderColorClass
                      : `border-dark-outline-variant ${skill.ringColorClass}`
                  }`}
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <h3 className={`font-headline text-headline-lg ${skill.textColorClass}`}>
                        {skill.name}
                      </h3>
                      <span
                        className={`material-symbols-outlined text-headline-md ${skill.textColorClass}`}
                        aria-hidden="true"
                      >
                        {skill.icon}
                      </span>
                    </div>
                    <span className="font-mono text-label-sm text-dark-on-surface">
                      {skill.headlineBenefit}
                    </span>
                    <p className="font-body text-body-md text-dark-on-surface-variant">
                      {skill.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-gutter-sm border-t border-dark-outline-variant w-full">
                    <span className={`font-mono text-label-sm ${skill.textColorClass}`}>
                      {skill.badgeLeft}
                    </span>
                    <span className="font-mono text-label-sm text-dark-on-surface-variant tabular-nums">
                      {skill.badgeRight}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Skill Inspector Panel */}
          <aside className="lg:col-span-4 rounded-md bg-dark-surface-container-high/95 border border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between border-b border-dark-outline-variant pb-gutter-sm">
                <span className="font-mono text-label-sm text-dark-on-surface-variant">
                  SELECTED DISCIPLINE
                </span>
                <span className={`font-mono text-label-sm ${activeInfo.textColorClass}`}>
                  {activeInfo.tag}
                </span>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <h3 className={`font-display text-headline-lg ${activeInfo.textColorClass}`}>
                  {activeInfo.name}
                </h3>
                <p className="font-body text-body-md text-dark-on-surface">
                  {activeInfo.inspectorSummary}
                </p>
              </div>

              <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
                <div className="flex items-center justify-between rounded bg-dark-surface-container px-gutter-md py-gutter-sm border border-dark-outline-variant">
                  <span className="font-mono text-label-sm text-dark-on-surface-variant">
                    SWORD ATK
                  </span>
                  <span className="font-mono text-label-sm text-dark-on-surface tabular-nums">
                    {activeInfo.atkLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded bg-dark-surface-container px-gutter-md py-gutter-sm border border-dark-outline-variant">
                  <span className="font-mono text-label-sm text-dark-on-surface-variant">
                    DAMAGE REDUCTION
                  </span>
                  <span className="font-mono text-label-sm text-dark-on-surface tabular-nums">
                    {activeInfo.defLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded bg-dark-surface-container px-gutter-md py-gutter-sm border border-dark-outline-variant">
                  <span className="font-mono text-label-sm text-dark-on-surface-variant">
                    SPECIAL EFFECT
                  </span>
                  <span
                    className={`font-mono text-label-sm ${activeInfo.textColorClass} tabular-nums`}
                  >
                    {activeInfo.specialLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  soundFX.playSelect();
                  onStartDungeon();
                }}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-dark-primary text-dark-on-primary font-label text-label-lg border border-magic-fire transition-colors duration-state-change hover:bg-dark-primary-container hover:text-dark-on-surface cursor-pointer whitespace-nowrap"
              >
                <span>Enter Floor 1 as {activeInfo.name}</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>

              {savedRun && savedRun.floor > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playSelect();
                    onContinueRun();
                  }}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-dark-surface-container text-dark-on-surface font-mono text-label-sm border border-dark-outline-variant hover:border-gold-loot hover:text-gold-loot transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    play_arrow
                  </span>
                  <span>
                    Resume Floor {savedRun.floor} ({SKILLS[savedRun.selectedSkill].name})
                  </span>
                </button>
              )}

              <p className="font-mono text-label-sm text-dark-on-surface-variant text-center">
                HP restores to {BASE_MAX_HP} after every cleared floor
              </p>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
};
