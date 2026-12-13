import { useCallback, useEffect, useState } from 'react';
import { DungeonCombatScreen } from './components/DungeonCombatScreen';
import { SkillSelectionScreen } from './components/SkillSelectionScreen';
import { BASE_MAX_HP } from './data/dungeonData';
import { GameScreen, RunStats, SavedGameState, SkillId } from './types/game';
import { soundFX } from './utils/sound';

const STORAGE_KEY = 'adventuring_in_dungeon_save_v1';

const EMPTY_STATS: RunStats = {
  monstersSlain: 0,
  bossesDefeated: 0,
  chestsOpened: 0,
  gold: 0,
  bonusMaxHp: 0,
  bonusAtk: 0,
  totalDamageDealt: 0,
  totalHealed: 0,
  turnsTaken: 0,
};

function loadSavedRun(): SavedGameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedGameState;
    if (!parsed || !parsed.selectedSkill || !parsed.floor) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const initialSave = loadSavedRun();

  const [screen, setScreen] = useState<GameScreen>('SKILL_SELECT');
  const [selectedSkill, setSelectedSkill] = useState<SkillId>(initialSave?.selectedSkill ?? 'mage');
  const [floor, setFloor] = useState<number>(initialSave?.floor ?? 1);
  const [highestFloorReached, setHighestFloorReached] = useState<number>(
    initialSave?.highestFloorReached ?? 1
  );
  const [playerHp, setPlayerHp] = useState<number>(initialSave?.playerHp ?? BASE_MAX_HP);
  const [equippedWeaponId, setEquippedWeaponId] = useState<string>(
    initialSave?.equippedWeaponId ?? 'iron_sword'
  );
  const [unlockedWeaponIds, setUnlockedWeaponIds] = useState<string[]>(
    initialSave?.unlockedWeaponIds ?? ['iron_sword']
  );
  const [stats, setStats] = useState<RunStats>(initialSave?.stats ?? EMPTY_STATS);
  const [savedRun, setSavedRun] = useState<SavedGameState | null>(initialSave);
  const [muted, setMuted] = useState<boolean>(false);
  const [runNonce, setRunNonce] = useState<number>(0);

  const persistState = useCallback(
    (next: SavedGameState) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setSavedRun(next);
      } catch {
        // Ignore storage quota errors
      }
    },
    []
  );

  useEffect(() => {
    soundFX.setMuted(muted);
  }, [muted]);

  const handleStartFreshRun = useCallback(() => {
    const freshSave: SavedGameState = {
      selectedSkill,
      floor: 1,
      highestFloorReached: Math.max(highestFloorReached, 1),
      playerHp: BASE_MAX_HP,
      maxHp: BASE_MAX_HP,
      equippedWeaponId: 'iron_sword',
      unlockedWeaponIds: ['iron_sword'],
      stats: { ...EMPTY_STATS },
    };
    setFloor(1);
    setPlayerHp(BASE_MAX_HP);
    setEquippedWeaponId('iron_sword');
    setUnlockedWeaponIds(['iron_sword']);
    setStats({ ...EMPTY_STATS });
    setRunNonce((n) => n + 1);
    persistState(freshSave);
    setScreen('COMBAT');
  }, [selectedSkill, highestFloorReached, persistState]);

  const handleContinueRun = useCallback(() => {
    if (!savedRun) return;
    setSelectedSkill(savedRun.selectedSkill);
    setFloor(savedRun.floor);
    setPlayerHp(savedRun.playerHp > 0 ? savedRun.playerHp : BASE_MAX_HP);
    setEquippedWeaponId(savedRun.equippedWeaponId);
    setUnlockedWeaponIds(savedRun.unlockedWeaponIds);
    setStats(savedRun.stats);
    setRunNonce((n) => n + 1);
    setScreen('COMBAT');
  }, [savedRun]);

  const handleUpdateRun = useCallback(
    (patch: {
      floor?: number;
      playerHp?: number;
      equippedWeaponId?: string;
      unlockedWeaponIds?: string[];
      stats?: RunStats;
      screenState?: Exclude<GameScreen, 'SKILL_SELECT'>;
    }) => {
      const nextFloor = patch.floor ?? floor;
      const nextHighest = Math.max(highestFloorReached, nextFloor);
      const nextHp = patch.playerHp ?? playerHp;
      const nextEquipped = patch.equippedWeaponId ?? equippedWeaponId;
      const nextUnlocked = patch.unlockedWeaponIds ?? unlockedWeaponIds;
      const nextStats = patch.stats ?? stats;

      if (patch.floor !== undefined) setFloor(nextFloor);
      if (nextHighest !== highestFloorReached) setHighestFloorReached(nextHighest);
      if (patch.playerHp !== undefined) setPlayerHp(nextHp);
      if (patch.equippedWeaponId !== undefined) setEquippedWeaponId(nextEquipped);
      if (patch.unlockedWeaponIds !== undefined) setUnlockedWeaponIds(nextUnlocked);
      if (patch.stats !== undefined) setStats(nextStats);
      if (patch.screenState !== undefined) setScreen(patch.screenState);

      persistState({
        selectedSkill,
        floor: nextFloor,
        highestFloorReached: nextHighest,
        playerHp: nextHp,
        maxHp: BASE_MAX_HP,
        equippedWeaponId: nextEquipped,
        unlockedWeaponIds: nextUnlocked,
        stats: nextStats,
      });
    },
    [
      floor,
      highestFloorReached,
      playerHp,
      equippedWeaponId,
      unlockedWeaponIds,
      stats,
      selectedSkill,
      persistState,
    ]
  );

  if (screen === 'SKILL_SELECT') {
    return (
      <SkillSelectionScreen
        selectedSkill={selectedSkill}
        onSelectSkill={setSelectedSkill}
        onStartDungeon={handleStartFreshRun}
        savedRun={savedRun}
        onContinueRun={handleContinueRun}
        highestFloorReached={highestFloorReached}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
      />
    );
  }

  return (
    <DungeonCombatScreen
      key={runNonce}
      selectedSkill={selectedSkill}
      floor={floor}
      playerHp={playerHp}
      equippedWeaponId={equippedWeaponId}
      unlockedWeaponIds={unlockedWeaponIds}
      stats={stats}
      screenState={screen}
      muted={muted}
      onToggleMute={() => setMuted((m) => !m)}
      onUpdateRun={handleUpdateRun}
      onReturnToSkillSelect={() => setScreen('SKILL_SELECT')}
      onRestartRun={handleStartFreshRun}
    />
  );
}
