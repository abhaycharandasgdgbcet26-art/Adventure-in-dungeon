import { Enemy, EnemyArchetype, SkillDefinition, SkillId, Weapon } from '../types/game';

export const DUNGEON_BG_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAs1dE-H-loY8PmuZZ8D01xssyqc5XEyHBoZGi2kolclxCcdZS2xY0de0pfRqlWufmr4Jcg1fozLeW38UfWtJ2n87-ZEr6J88fEZpiGT2pJTKubM0HY03MV0EUWXOHytsOjR9jUivEzw7qed-FnUe03w8lRx1Oh44Pp3DyE3zkpN0TQ-KpsBYsf6q-ykPX8_lPG1XNfEr8F66qZCuSbhmpC-xa2ruK2xzD5uRDCZXJlUPAhrKsZq7FXmkR6';

export const HERO_PORTRAIT_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDYBh1fW1Qp7gSS2OA8qUgzbG9qaEvQOFGfTidPSWDhn77sgAQp9nXRvIj27Rpi1GwRcO2XO59pcC4ptQHe7ykkDYqPDFbAyIGcO2mxoz4xeFA2W3gkw374RGCBsMRKJ67nTZY1KAUScEvPIaE-jiZz80_uErDZ6rItaaTxV4XxQkHIBZMSHHXhyjpbMz_Tl0HIlvjbtuBlQEbEUENEJXCXyfQzJW4sIburZyMds90Z03AUfDgjwK35';

export const BASE_MAX_HP = 300;
export const MAX_DUNGEON_FLOOR = 100;

export const SKILLS: Record<SkillId, SkillDefinition> = {
  healer: {
    id: 'healer',
    name: 'Healer',
    tag: 'SUSTAIN',
    headlineBenefit: 'Regains 30% Health Once Per Floor',
    description:
      'Channel restorative light in battle to recover 90 HP once on every floor, keeping you alive against swarms and boss combos.',
    inspectorSummary:
      'Regain 30% of your max HP (+90 HP) once on every floor, ideal for surviving multi-monster ambushes and long boss battles.',
    icon: 'favorite',
    textColorClass: 'text-heal-emerald',
    borderColorClass: 'border-heal-emerald',
    bgAccentClass: 'bg-heal-emerald',
    ringColorClass: 'hover:border-heal-emerald',
    badgeLeft: '[E] Active Skill',
    badgeRight: '+90 HP / Floor',
    atkLabel: '25 (Base)',
    defLabel: '0%',
    specialLabel: '+90 HP / Floor',
    atkMultiplier: 1,
    damageReduction: 0,
    activeSkillName: 'Restorative Light',
    activeSkillKey: 'E',
  },
  defender: {
    id: 'defender',
    name: 'Defender',
    tag: 'TANK',
    headlineBenefit: 'Increases Defense Up To 45%',
    description:
      'Fortify your black coat with an arcane barrier that absorbs 45% of all incoming monster and boss damage.',
    inspectorSummary:
      'Increases defense up to 45%, cutting every monster strike and boss spell nearly in half.',
    icon: 'shield',
    textColorClass: 'text-magic-cyan',
    borderColorClass: 'border-magic-cyan',
    bgAccentClass: 'bg-magic-cyan',
    ringColorClass: 'hover:border-magic-cyan',
    badgeLeft: 'Passive Aura',
    badgeRight: '-45% Damage Taken',
    atkLabel: '25 (Base)',
    defLabel: '45%',
    specialLabel: 'Passive Shield',
    atkMultiplier: 1,
    damageReduction: 0.45,
    activeSkillName: 'Bastion Counter',
    activeSkillKey: 'E',
  },
  attacker: {
    id: 'attacker',
    name: 'Attacker',
    tag: 'DPS',
    headlineBenefit: 'Increases Damage Up To 45%',
    description:
      'Unleash relentless swordsmanship that boosts your Iron Sword and every boss-chest weapon strike by 45%.',
    inspectorSummary:
      'Increases damage up to 45%, turning your Iron Sword and boss chest weapons into devastating finishers.',
    icon: 'swords',
    textColorClass: 'text-gold-loot',
    borderColorClass: 'border-gold-loot',
    bgAccentClass: 'bg-gold-loot',
    ringColorClass: 'hover:border-gold-loot',
    badgeLeft: 'Passive Aura',
    badgeRight: '+45% Sword ATK',
    atkLabel: '36 (+45%)',
    defLabel: '0%',
    specialLabel: '+45% Weapon DMG',
    atkMultiplier: 1.45,
    damageReduction: 0,
    activeSkillName: 'Crimson Cleave',
    activeSkillKey: 'E',
  },
  mage: {
    id: 'mage',
    name: 'Mage',
    tag: 'HYBRID',
    headlineBenefit: 'Sword + Fire Magic (3.5% HP)',
    description:
      'Wield both steel and flame: your Fire Magic scorches every monster on the floor, reducing their health by 3.5%.',
    inspectorSummary:
      "Balances Iron Sword melee slashes with area-wide Fire Magic that burns 3.5% of every monster's HP.",
    icon: 'local_fire_department',
    textColorClass: 'text-magic-fire',
    borderColorClass: 'border-magic-fire',
    bgAccentClass: 'bg-magic-fire',
    ringColorClass: 'hover:border-magic-fire',
    badgeLeft: '[E] Fire Magic',
    badgeRight: '-3.5% Monster HP',
    atkLabel: '25 (Base)',
    defLabel: '0%',
    specialLabel: '-3.5% Enemy HP',
    atkMultiplier: 1,
    damageReduction: 0,
    activeSkillName: 'Fire Magic',
    activeSkillKey: 'E',
  },
};

export const SKILL_ORDER: SkillId[] = ['healer', 'defender', 'attacker', 'mage'];

export const WEAPONS: Weapon[] = [
  {
    id: 'iron_sword',
    name: 'Iron Sword',
    baseAtk: 25,
    rarity: 'Starter',
    unlockedFloor: 1,
    costGold: 0,
    bonusText: 'Reliable forged steel blade',
    critBonus: 0.1,
  },
  {
    id: 'vanguard_edge',
    name: 'Vanguard Edge',
    baseAtk: 30,
    rarity: 'Boss Drop',
    unlockedFloor: 5,
    costGold: 120,
    bonusText: 'Store & Floor 5 Boss Chest (+11% Crit)',
    critBonus: 0.11,
  },
  {
    id: 'ashen_fang',
    name: 'Ashen Fang',
    baseAtk: 36,
    rarity: 'Boss Drop',
    unlockedFloor: 10,
    costGold: 220,
    bonusText: 'Store & Floor 10 Boss Chest (+12% Crit)',
    critBonus: 0.12,
  },
  {
    id: 'duskblade_sabre',
    name: 'Duskblade Sabre',
    baseAtk: 41,
    rarity: 'Boss Drop',
    unlockedFloor: 15,
    costGold: 320,
    bonusText: 'Store & Floor 15 Boss Chest (+13% Crit)',
    critBonus: 0.13,
  },
  {
    id: 'crimson_greatsword',
    name: 'Crimson Greatsword',
    baseAtk: 46,
    rarity: 'Boss Drop',
    unlockedFloor: 20,
    costGold: 450,
    bonusText: 'Store & Floor 20 Boss Chest (+14% Crit)',
    critBonus: 0.14,
  },
  {
    id: 'tempest_scimitar',
    name: 'Tempest Scimitar',
    baseAtk: 52,
    rarity: 'Boss Drop',
    unlockedFloor: 25,
    costGold: 580,
    bonusText: 'Store & Floor 25 Boss Chest (+15% Crit)',
    critBonus: 0.15,
  },
  {
    id: 'frostbite_katana',
    name: 'Frostbite Katana',
    baseAtk: 58,
    rarity: 'Boss Drop',
    unlockedFloor: 30,
    costGold: 720,
    bonusText: 'Store & Floor 30 Boss Chest (+15% Crit)',
    critBonus: 0.15,
  },
  {
    id: 'runebound_claymore',
    name: 'Runebound Claymore',
    baseAtk: 65,
    rarity: 'Boss Drop',
    unlockedFloor: 35,
    costGold: 880,
    bonusText: 'Store & Floor 35 Boss Chest (+16% Crit)',
    critBonus: 0.16,
  },
  {
    id: 'obsidian_reaver',
    name: 'Obsidian Reaver',
    baseAtk: 72,
    rarity: 'Boss Drop',
    unlockedFloor: 40,
    costGold: 1050,
    bonusText: 'Store & Floor 40 Boss Chest (+16% Crit)',
    critBonus: 0.16,
  },
  {
    id: 'cinderbrand_rapier',
    name: 'Cinderbrand Rapier',
    baseAtk: 80,
    rarity: 'Boss Drop',
    unlockedFloor: 45,
    costGold: 1250,
    bonusText: 'Store & Floor 45 Boss Chest (+18% Crit)',
    critBonus: 0.18,
  },
  {
    id: 'sunfire_claymore',
    name: 'Sunfire Claymore',
    baseAtk: 88,
    rarity: 'Boss Drop',
    unlockedFloor: 50,
    costGold: 1480,
    bonusText: 'Store & Floor 50 Boss Chest (+18% Crit)',
    critBonus: 0.18,
  },
  {
    id: 'nightfall_odachi',
    name: 'Nightfall Odachi',
    baseAtk: 97,
    rarity: 'Boss Drop',
    unlockedFloor: 55,
    costGold: 1720,
    bonusText: 'Store & Floor 55 Boss Chest (+19% Crit)',
    critBonus: 0.19,
  },
  {
    id: 'phantom_edge',
    name: 'Phantom Edge',
    baseAtk: 106,
    rarity: 'Boss Drop',
    unlockedFloor: 60,
    costGold: 1980,
    bonusText: 'Store & Floor 60 Boss Chest (+20% Crit)',
    critBonus: 0.2,
  },
  {
    id: 'bloodmoon_glaive',
    name: 'Bloodmoon Glaive',
    baseAtk: 116,
    rarity: 'Boss Drop',
    unlockedFloor: 65,
    costGold: 2250,
    bonusText: 'Store & Floor 65 Boss Chest (+21% Crit)',
    critBonus: 0.21,
  },
  {
    id: 'abyssal_talon',
    name: 'Abyssal Talon',
    baseAtk: 126,
    rarity: 'Boss Drop',
    unlockedFloor: 70,
    costGold: 2550,
    bonusText: 'Store & Floor 70 Boss Chest (+22% Crit)',
    critBonus: 0.22,
  },
  {
    id: 'vortex_longsword',
    name: 'Vortex Longsword',
    baseAtk: 137,
    rarity: 'Boss Drop',
    unlockedFloor: 75,
    costGold: 2880,
    bonusText: 'Store & Floor 75 Boss Chest (+23% Crit)',
    critBonus: 0.23,
  },
  {
    id: 'starfall_blade',
    name: 'Starfall Blade',
    baseAtk: 148,
    rarity: 'Boss Drop',
    unlockedFloor: 80,
    costGold: 3220,
    bonusText: 'Store & Floor 80 Boss Chest (+24% Crit)',
    critBonus: 0.24,
  },
  {
    id: 'voidreaver_katana',
    name: 'Voidreaver Katana',
    baseAtk: 161,
    rarity: 'Boss Drop',
    unlockedFloor: 85,
    costGold: 3600,
    bonusText: 'Store & Floor 85 Boss Chest (+25% Crit)',
    critBonus: 0.25,
  },
  {
    id: 'eternal_eclipse',
    name: 'Eternal Eclipse',
    baseAtk: 175,
    rarity: 'Boss Drop',
    unlockedFloor: 90,
    costGold: 4000,
    bonusText: 'Store & Floor 90 Boss Chest (+26% Crit)',
    critBonus: 0.26,
  },
  {
    id: 'celestial_warblade',
    name: 'Celestial Warblade',
    baseAtk: 194,
    rarity: 'Boss Drop',
    unlockedFloor: 95,
    costGold: 4500,
    bonusText: 'Store & Floor 95 Boss Chest (+28% Crit)',
    critBonus: 0.28,
  },
  {
    id: 'sovereign_crownblade',
    name: 'Sovereign Crownblade',
    baseAtk: 215,
    rarity: 'Mythic',
    unlockedFloor: 100,
    costGold: 5200,
    bonusText: 'Mythic Store & Floor 100 Boss Chest (+30% Crit)',
    critBonus: 0.3,
  },
];

export function getWeaponById(id: string): Weapon {
  return WEAPONS.find((w) => w.id === id) ?? WEAPONS[0];
}

export function getEffectiveSwordAtk(weapon: Weapon, skill: SkillId, bonusAtk = 0): number {
  return Math.round((weapon.baseAtk + bonusAtk) * SKILLS[skill].atkMultiplier);
}

export function isBossFloorNumber(floor: number): boolean {
  return floor % 5 === 0;
}

export function getNextBossFloorNumber(currentFloor: number): number {
  if (currentFloor >= MAX_DUNGEON_FLOOR) return MAX_DUNGEON_FLOOR;
  if (currentFloor % 5 === 0) return currentFloor;
  return Math.min(MAX_DUNGEON_FLOOR, Math.ceil(currentFloor / 5) * 5);
}

export function getFloorClearGoldReward(floor: number): number {
  return isBossFloorNumber(floor) ? 75 + floor * 15 : 35 + floor * 10;
}

export function getBossWeaponReward(bossFloor: number): Weapon | null {
  return WEAPONS.find((w) => w.unlockedFloor === bossFloor && w.unlockedFloor >= 5) ?? null;
}

export function getBossChestStoreChoices(
  bossFloor: number,
  unlockedWeaponIds: string[]
): Weapon[] {
  const lockedStoreWeapons = WEAPONS.filter(
    (w) => w.unlockedFloor >= 5 && !unlockedWeaponIds.includes(w.id)
  );
  if (lockedStoreWeapons.length === 0) return [];

  const exact = lockedStoreWeapons.find((w) => w.unlockedFloor === bossFloor);
  const others = lockedStoreWeapons.filter((w) => w.unlockedFloor !== bossFloor);

  const ordered = exact ? [exact, ...others] : lockedStoreWeapons;
  return ordered.slice(0, 3);
}

interface BossTemplate {
  name: string;
  archetype: EnemyArchetype;
  hpMultiplier: number;
  atkMultiplier: number;
}

const BOSS_CATALOG: Record<number, BossTemplate> = {
  5: { name: 'Shadow Vanguard', archetype: 'boss_shadow_vanguard', hpMultiplier: 0.85, atkMultiplier: 0.85 },
  10: { name: 'Ashen Warden', archetype: 'boss_ashen_warden', hpMultiplier: 1.0, atkMultiplier: 1.0 },
  15: { name: 'Duskblade Duelist', archetype: 'boss_duskblade', hpMultiplier: 0.94, atkMultiplier: 0.92 },
  20: { name: 'Crimson Minotaur', archetype: 'boss_minotaur', hpMultiplier: 1.05, atkMultiplier: 1.04 },
  25: { name: 'Tempest Marauder', archetype: 'boss_tempest', hpMultiplier: 0.98, atkMultiplier: 0.96 },
  30: { name: 'Pale Crypt Lich', archetype: 'boss_lich', hpMultiplier: 1.08, atkMultiplier: 1.06 },
  35: { name: 'Runebound Colossus', archetype: 'boss_colossus', hpMultiplier: 1.02, atkMultiplier: 0.98 },
  40: { name: 'Obsidian Drake', archetype: 'boss_dragon', hpMultiplier: 1.1, atkMultiplier: 1.08 },
  45: { name: 'Cinder Assassin', archetype: 'boss_cinder', hpMultiplier: 1.04, atkMultiplier: 1.02 },
  50: { name: 'Infernal Gatekeeper', archetype: 'boss_gatekeeper', hpMultiplier: 1.12, atkMultiplier: 1.1 },
  55: { name: 'Nightfall Ronin', archetype: 'boss_ronin', hpMultiplier: 1.06, atkMultiplier: 1.05 },
  60: { name: 'Dread Executioner', archetype: 'boss_executioner', hpMultiplier: 1.14, atkMultiplier: 1.12 },
  65: { name: 'Bloodmoon Reaper', archetype: 'boss_reaper', hpMultiplier: 1.08, atkMultiplier: 1.08 },
  70: { name: 'Abyssal Wyrm', archetype: 'boss_wyrm', hpMultiplier: 1.16, atkMultiplier: 1.14 },
  75: { name: 'Vortex Knight', archetype: 'boss_vortex', hpMultiplier: 1.12, atkMultiplier: 1.1 },
  80: { name: 'Astral Necromancer', archetype: 'boss_necromancer', hpMultiplier: 1.18, atkMultiplier: 1.15 },
  85: { name: 'Voidreaver Lord', archetype: 'boss_voidreaver', hpMultiplier: 1.16, atkMultiplier: 1.14 },
  90: { name: 'Eclipse Vanguard', archetype: 'boss_eclipse', hpMultiplier: 1.2, atkMultiplier: 1.16 },
  95: { name: 'Celestial Sentinel', archetype: 'boss_celestial', hpMultiplier: 1.22, atkMultiplier: 1.18 },
  100: { name: 'Abyssal Sovereign', archetype: 'boss_sovereign', hpMultiplier: 1.32, atkMultiplier: 1.22 },
};

const MONSTER_POOL: { minFloor: number; name: string; archetype: EnemyArchetype; hpBias: number; atkBias: number }[] = [
  { minFloor: 1, name: 'Dungeon Slime', archetype: 'slime', hpBias: 0.9, atkBias: 0.85 },
  { minFloor: 1, name: 'Tunnel Goblin', archetype: 'goblin', hpBias: 0.95, atkBias: 1.0 },
  { minFloor: 3, name: 'Crypt Skeleton', archetype: 'skeleton', hpBias: 1.0, atkBias: 1.05 },
  { minFloor: 6, name: 'Shadow Hound', archetype: 'hound', hpBias: 0.88, atkBias: 1.15 },
  { minFloor: 12, name: 'Ironclad Guard', archetype: 'knight', hpBias: 1.2, atkBias: 1.0 },
  { minFloor: 21, name: 'Ember Elemental', archetype: 'elemental', hpBias: 1.05, atkBias: 1.18 },
  { minFloor: 31, name: 'Hollow Wraith', archetype: 'wraith', hpBias: 1.12, atkBias: 1.16 },
  { minFloor: 41, name: 'Crypt Sentinel', archetype: 'crypt_sentinel', hpBias: 1.24, atkBias: 1.15 },
  { minFloor: 61, name: 'Abyssal Sentinel', archetype: 'abyssal_sentinel', hpBias: 1.32, atkBias: 1.22 },
];

export function generateFloorEncounter(floor: number): Enemy[] {
  const tier = Math.floor((floor - 1) / 10);
  const tierWeaponAtk = WEAPONS.filter((w) => w.unlockedFloor <= floor).slice(-1)[0]?.baseAtk ?? 25;

  // Boss floor every 5th floor (Weapons on 5, 10, 20...100; Relic Boss Chests on 15, 25...95)
  if (isBossFloorNumber(floor)) {
    const bossData = BOSS_CATALOG[floor] ?? {
      name: `Floor ${floor} Shadow Sentinel`,
      archetype: (tier % 2 === 0 ? 'boss_minotaur' : 'boss_lich') as EnemyArchetype,
      hpMultiplier: 0.92,
      atkMultiplier: 0.94,
    };

    const baseBossHp = Math.round((tierWeaponAtk * 9.5 + floor * 14) * bossData.hpMultiplier);
    const baseBossAtk = Math.round((16 + floor * 0.42) * bossData.atkMultiplier);

    const enemies: Enemy[] = [
      {
        id: `boss-${floor}`,
        name: bossData.name,
        archetype: bossData.archetype,
        hp: baseBossHp,
        maxHp: baseBossHp,
        atk: baseBossAtk,
        isBoss: true,
        isElite: false,
        burnTurns: 0,
      },
    ];

    // Higher major bosses bring a sentinel minion
    if (floor >= 30 && floor % 10 === 0) {
      const addHp = Math.round(baseBossHp * 0.28);
      const addAtk = Math.round(baseBossAtk * 0.48);
      enemies.push({
        id: `boss-add-${floor}`,
        name: floor >= 70 ? 'Abyssal Sentinel' : 'Crypt Sentinel',
        archetype: floor >= 70 ? 'abyssal_sentinel' : 'crypt_sentinel',
        hp: addHp,
        maxHp: addHp,
        atk: addAtk,
        isBoss: false,
        isElite: true,
        burnTurns: 0,
      });
    }

    return enemies;
  }

  // Normal or Elite (every 5th floor) encounter
  const isEliteFloor = floor % 5 === 0;
  const available = MONSTER_POOL.filter((m) => floor >= m.minFloor);

  // Number of enemies: 1 on Floor 1 (sometimes 2), 2 on Floors 2-15, 2-3 from Floor 16+
  let count = 2;
  if (floor === 1) {
    count = 2;
  } else if (floor >= 16) {
    count = floor % 3 === 0 ? 3 : 2;
  }

  const enemies: Enemy[] = [];
  for (let i = 0; i < count; i++) {
    const template = available[(floor - 1 + i * 3) % available.length];
    const elitePrefix = isEliteFloor && i === 0 ? 'Elite ' : '';
    const eliteMult = isEliteFloor && i === 0 ? 1.35 : 1.0;

    // Scales cleanly against the tier's expected weapon ATK
    const rawHp = (tierWeaponAtk * (2.2 + (floor % 10) * 0.14) + floor * 3.2) * template.hpBias * eliteMult;
    const hp = Math.max(38, Math.round(rawHp / (count === 3 ? 1.18 : 1)));

    const rawAtk = (8 + floor * 0.34) * template.atkBias * (isEliteFloor && i === 0 ? 1.22 : 1.0);
    const atk = Math.max(7, Math.round(rawAtk / (count === 3 ? 1.15 : 1)));

    enemies.push({
      id: `enemy-${floor}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${elitePrefix}${template.name}`,
      archetype: template.archetype,
      hp,
      maxHp: hp,
      atk,
      isBoss: false,
      isElite: isEliteFloor && i === 0,
      burnTurns: 0,
    });
  }

  return enemies;
}
