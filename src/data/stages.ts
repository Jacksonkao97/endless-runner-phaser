import type { Scene } from "phaser";

export type EnemyTierConfig = {
  id: string;
  texture: string;
  animKey: string;
  framesEnd: number;
  frameRate: number;
  hp: number;
  score: number;
  hitboxW: number;
  hitboxH: number;
  displaySize: number;
  speedMult: number;
  yOffset: number;
  bobAmp: number;
};

export type StageObstacleConfig = {
  texture: string;
  hitboxW: number;
  hitboxH: number;
  displaySize: number;
  groundOffsetY: number;
  shadowW: number;
  shadowH: number;
  shadowAlpha: number;
};

export type StagePropConfig = {
  texture: string;
  displaySize: number;
  groundOffsetY: number;
  shadowW: number;
  shadowH: number;
  shadowAlpha: number;
  depth?: number;
};

export type StageDef = {
  id: string;
  index: number;
  minScore: number;
  nameKey: "stage.stage1" | "stage.stage2" | "stage.stage3" | "stage.stage4";
  farBg: string;
  midBg: string;
  floor: string;
  tintColor: number;
  mistColor: number;
  mistAlpha: number;
  speedBonus: number;
  groundEnemy: EnemyTierConfig;
  midEnemy: EnemyTierConfig;
  highEnemy: EnemyTierConfig;
  obstacle: StageObstacleConfig;
  props: readonly StagePropConfig[];
};

export const STAGES: readonly StageDef[] = [
  {
    id: "stage1",
    index: 1,
    minScore: 0,
    nameKey: "stage.stage1",
    farBg: "bg_stage1_far",
    midBg: "bg_stage1_mid",
    floor: "floor_stage1",
    tintColor: 0xffffff,
    mistColor: 0xdcf5ff,
    mistAlpha: 0.16,
    speedBonus: 0,
    groundEnemy: {
      id: "blue_slime",
      texture: "enemy_stage1_ground",
      animKey: "enemy_stage1_ground",
      framesEnd: 3,
      frameRate: 8,
      hp: 1,
      score: 25,
      hitboxW: 40,
      hitboxH: 34,
      displaySize: 80,
      speedMult: 1.1,
      yOffset: 0,
      bobAmp: 0,
    },
    midEnemy: {
      id: "giant_hornet",
      texture: "enemy_stage1_mid",
      animKey: "enemy_stage1_mid",
      framesEnd: 1,
      frameRate: 8,
      hp: 1,
      score: 35,
      hitboxW: 40,
      hitboxH: 36,
      displaySize: 76,
      speedMult: 1.22,
      yOffset: 150,
      bobAmp: 14,
    },
    highEnemy: {
      id: "wind_harpy",
      texture: "enemy_stage1_high",
      animKey: "enemy_stage1_high",
      framesEnd: 1,
      frameRate: 7,
      hp: 1,
      score: 45,
      hitboxW: 46,
      hitboxH: 42,
      displaySize: 80,
      speedMult: 1.3,
      yOffset: 230,
      bobAmp: 10,
    },
    obstacle: {
      texture: "prop_stage1_obstacle",
      hitboxW: 48,
      hitboxH: 48,
      displaySize: 92,
      groundOffsetY: 9,
      shadowW: 66,
      shadowH: 11,
      shadowAlpha: 0.38,
    },
    props: [
      {
        texture: "prop_stage1_1", // Guild Signpost
        displaySize: 122,
        groundOffsetY: 6,
        shadowW: 38,
        shadowH: 9,
        shadowAlpha: 0.28,
      },
      {
        texture: "prop_stage1_2", // Blue Adventurer Tent
        displaySize: 166,
        groundOffsetY: 10,
        shadowW: 124,
        shadowH: 14,
        shadowAlpha: 0.3,
      },
      {
        texture: "prop_stage1_3", // Wildflower Grass
        displaySize: 88,
        groundOffsetY: 12,
        shadowW: 64,
        shadowH: 8,
        shadowAlpha: 0.14,
        depth: 1.24,
      },
    ],
  },
  {
    id: "stage2",
    index: 2,
    minScore: 1000,
    nameKey: "stage.stage2",
    farBg: "bg_stage2_far",
    midBg: "bg_stage2_mid",
    floor: "floor_stage2",
    tintColor: 0xd9f2ee,
    mistColor: 0x388c82,
    mistAlpha: 0.22,
    speedBonus: 25,
    groundEnemy: {
      id: "goblin_raider",
      texture: "enemy_stage2_ground",
      animKey: "enemy_stage2_ground",
      framesEnd: 3,
      frameRate: 9,
      hp: 1,
      score: 35,
      hitboxW: 42,
      hitboxH: 48,
      displaySize: 82,
      speedMult: 1.14,
      yOffset: 0,
      bobAmp: 0,
    },
    midEnemy: {
      id: "cursed_grimoire",
      texture: "enemy_stage2_mid",
      animKey: "enemy_stage2_mid",
      framesEnd: 1,
      frameRate: 6,
      hp: 1,
      score: 45,
      hitboxW: 40,
      hitboxH: 40,
      displaySize: 76,
      speedMult: 1.24,
      yOffset: 155,
      bobAmp: 16,
    },
    highEnemy: {
      id: "forest_wyvern",
      texture: "enemy_stage2_high",
      animKey: "enemy_stage2_high",
      framesEnd: 1,
      frameRate: 7,
      hp: 2,
      score: 70,
      hitboxW: 48,
      hitboxH: 44,
      displaySize: 82,
      speedMult: 1.32,
      yOffset: 235,
      bobAmp: 12,
    },
    obstacle: {
      texture: "prop_stage2_obstacle",
      hitboxW: 48,
      hitboxH: 50,
      displaySize: 88,
      groundOffsetY: 10,
      shadowW: 64,
      shadowH: 11,
      shadowAlpha: 0.4,
    },
    props: [
      {
        texture: "prop_stage2_1", // Spirit Lantern Post
        displaySize: 136,
        groundOffsetY: 6,
        shadowW: 36,
        shadowH: 9,
        shadowAlpha: 0.26,
      },
      {
        texture: "prop_stage2_2", // Ancient Rune Monolith
        displaySize: 140,
        groundOffsetY: 8,
        shadowW: 88,
        shadowH: 13,
        shadowAlpha: 0.32,
      },
      {
        texture: "prop_stage2_3", // Glow Mushrooms
        displaySize: 86,
        groundOffsetY: 10,
        shadowW: 54,
        shadowH: 10,
        shadowAlpha: 0.22,
        depth: 1.24,
      },
    ],
  },
  {
    id: "stage3",
    index: 3,
    minScore: 2500,
    nameKey: "stage.stage3",
    farBg: "bg_stage3_far",
    midBg: "bg_stage3_mid",
    floor: "floor_stage3",
    tintColor: 0xffd7c2,
    mistColor: 0xbe5023,
    mistAlpha: 0.22,
    speedBonus: 50,
    groundEnemy: {
      id: "skeleton_knight",
      texture: "enemy_stage3_ground",
      animKey: "enemy_stage3_ground",
      framesEnd: 3,
      frameRate: 9,
      hp: 2,
      score: 60,
      hitboxW: 42,
      hitboxH: 50,
      displaySize: 84,
      speedMult: 1.15,
      yOffset: 0,
      bobAmp: 0,
    },
    midEnemy: {
      id: "flame_imp",
      texture: "enemy_stage3_mid",
      animKey: "enemy_stage3_mid",
      framesEnd: 1,
      frameRate: 8,
      hp: 1,
      score: 50,
      hitboxW: 40,
      hitboxH: 40,
      displaySize: 76,
      speedMult: 1.28,
      yOffset: 155,
      bobAmp: 18,
    },
    highEnemy: {
      id: "crimson_drake",
      texture: "enemy_stage3_high",
      animKey: "enemy_stage3_high",
      framesEnd: 1,
      frameRate: 7,
      hp: 2,
      score: 85,
      hitboxW: 50,
      hitboxH: 46,
      displaySize: 84,
      speedMult: 1.34,
      yOffset: 235,
      bobAmp: 14,
    },
    obstacle: {
      texture: "prop_stage3_obstacle",
      hitboxW: 48,
      hitboxH: 52,
      displaySize: 90,
      groundOffsetY: 10,
      shadowW: 58,
      shadowH: 11,
      shadowAlpha: 0.42,
    },
    props: [
      {
        texture: "prop_stage3_1", // Giant Dragon Ribs
        displaySize: 158,
        groundOffsetY: 9,
        shadowW: 118,
        shadowH: 14,
        shadowAlpha: 0.3,
      },
      {
        texture: "prop_stage3_2", // Flame Brazier
        displaySize: 106,
        groundOffsetY: 7,
        shadowW: 42,
        shadowH: 10,
        shadowAlpha: 0.32,
      },
      {
        texture: "prop_stage3_3", // Lava Boulder
        displaySize: 118,
        groundOffsetY: 9,
        shadowW: 92,
        shadowH: 13,
        shadowAlpha: 0.32,
      },
    ],
  },
  {
    id: "stage4",
    index: 4,
    minScore: 4500,
    nameKey: "stage.stage4",
    farBg: "bg_stage4_far",
    midBg: "bg_stage4_mid",
    floor: "floor_stage4",
    tintColor: 0xe3d1ff,
    mistColor: 0x582a87,
    mistAlpha: 0.24,
    speedBonus: 80,
    groundEnemy: {
      id: "dark_knight",
      texture: "enemy_stage4_ground",
      animKey: "enemy_stage4_ground",
      framesEnd: 3,
      frameRate: 10,
      hp: 2,
      score: 80,
      hitboxW: 44,
      hitboxH: 52,
      displaySize: 84,
      speedMult: 1.18,
      yOffset: 0,
      bobAmp: 0,
    },
    midEnemy: {
      id: "shadow_reaper",
      texture: "enemy_stage4_mid",
      animKey: "enemy_stage4_mid",
      framesEnd: 1,
      frameRate: 7,
      hp: 2,
      score: 90,
      hitboxW: 42,
      hitboxH: 46,
      displaySize: 80,
      speedMult: 1.3,
      yOffset: 160,
      bobAmp: 18,
    },
    highEnemy: {
      id: "void_gargoyle",
      texture: "enemy_stage4_high",
      animKey: "enemy_stage4_high",
      framesEnd: 1,
      frameRate: 7,
      hp: 2,
      score: 100,
      hitboxW: 50,
      hitboxH: 48,
      displaySize: 84,
      speedMult: 1.36,
      yOffset: 235,
      bobAmp: 12,
    },
    obstacle: {
      texture: "prop_stage4_obstacle",
      hitboxW: 34,
      hitboxH: 56,
      displaySize: 96,
      groundOffsetY: 9,
      shadowW: 36,
      shadowH: 10,
      shadowAlpha: 0.4,
    },
    props: [
      {
        texture: "prop_stage4_1", // Demon Citadel Banner
        displaySize: 144,
        groundOffsetY: 6,
        shadowW: 38,
        shadowH: 9,
        shadowAlpha: 0.26,
      },
      {
        texture: "prop_stage4_2", // Floating Rune Obelisk
        displaySize: 136,
        groundOffsetY: 7,
        shadowW: 52,
        shadowH: 11,
        shadowAlpha: 0.28,
      },
      {
        texture: "prop_stage4_3", // Gothic Street Lamp
        displaySize: 142,
        groundOffsetY: 6,
        shadowW: 30,
        shadowH: 9,
        shadowAlpha: 0.26,
      },
    ],
  },
];

export function getStageIndexForScore(score: number): number {
  let active = 0;
  for (let i = 0; i < STAGES.length; i++) {
    if (score >= STAGES[i].minScore) active = i;
  }
  return active;
}

export function ensureStageAndVfxAnimations(scene: Scene): void {
  for (const stage of STAGES) {
    const tiers = [stage.groundEnemy, stage.midEnemy, stage.highEnemy];
    for (const enemy of tiers) {
      if (scene.anims.exists(enemy.animKey)) continue;
      scene.anims.create({
        key: enemy.animKey,
        frames: scene.anims.generateFrameNumbers(enemy.texture, {
          start: 0,
          end: enemy.framesEnd,
        }),
        frameRate: enemy.frameRate,
        repeat: -1,
      });
    }
  }

  const vfxDefs = [
    { key: "vfx_slash_arc", texture: "vfx_slash_arc", frameRate: 16, repeat: 0 },
    {
      key: "vfx_crescent_wave",
      texture: "vfx_crescent_wave",
      frameRate: 12,
      repeat: -1,
    },
    { key: "vfx_aegis_ring", texture: "vfx_aegis_ring", frameRate: 8, repeat: -1 },
    { key: "vfx_nova_aura", texture: "vfx_nova_aura", frameRate: 10, repeat: -1 },
  ];

  for (const vfx of vfxDefs) {
    if (scene.anims.exists(vfx.key)) continue;
    scene.anims.create({
      key: vfx.key,
      frames: scene.anims.generateFrameNumbers(vfx.texture, { start: 0, end: 3 }),
      frameRate: vfx.frameRate,
      repeat: vfx.repeat,
    });
  }
}
