type AssetImage = {
  key: string;
  path: string;
};

type AssetSpriteSheet = {
  key: string;
  path: string;
  frameWidth: number;
  frameHeight: number;
};

type AssetAudio = {
  key: string;
  path: string;
};

export const images: AssetImage[] = [
  // Stage 1-4 Parallax Backgrounds & Flattened Floors
  { key: "bg_stage1_far", path: "assets/images/bg/stage1_far.png" },
  { key: "bg_stage1_mid", path: "assets/images/bg/stage1_mid.png" },
  { key: "bg_stage2_far", path: "assets/images/bg/stage2_far.png" },
  { key: "bg_stage2_mid", path: "assets/images/bg/stage2_mid.png" },
  { key: "bg_stage3_far", path: "assets/images/bg/stage3_far.png" },
  { key: "bg_stage3_mid", path: "assets/images/bg/stage3_mid.png" },
  { key: "bg_stage4_far", path: "assets/images/bg/stage4_far.png" },
  { key: "bg_stage4_mid", path: "assets/images/bg/stage4_mid.png" },

  { key: "floor_stage1", path: "assets/images/floors/stage1_floor.png" },
  { key: "floor_stage2", path: "assets/images/floors/stage2_floor.png" },
  { key: "floor_stage3", path: "assets/images/floors/stage3_floor.png" },
  { key: "floor_stage4", path: "assets/images/floors/stage4_floor.png" },

  // Stage 1-4 Obstacles & Ground Props
  { key: "prop_stage1_obstacle", path: "assets/images/props/stage1/obstacle.png" },
  { key: "prop_stage1_1", path: "assets/images/props/stage1/prop_1.png" },
  { key: "prop_stage1_2", path: "assets/images/props/stage1/prop_2.png" },
  { key: "prop_stage1_3", path: "assets/images/props/stage1/prop_3.png" },

  { key: "prop_stage2_obstacle", path: "assets/images/props/stage2/obstacle.png" },
  { key: "prop_stage2_1", path: "assets/images/props/stage2/prop_1.png" },
  { key: "prop_stage2_2", path: "assets/images/props/stage2/prop_2.png" },
  { key: "prop_stage2_3", path: "assets/images/props/stage2/prop_3.png" },

  { key: "prop_stage3_obstacle", path: "assets/images/props/stage3/obstacle.png" },
  { key: "prop_stage3_1", path: "assets/images/props/stage3/prop_1.png" },
  { key: "prop_stage3_2", path: "assets/images/props/stage3/prop_2.png" },
  { key: "prop_stage3_3", path: "assets/images/props/stage3/prop_3.png" },

  { key: "prop_stage4_obstacle", path: "assets/images/props/stage4/obstacle.png" },
  { key: "prop_stage4_1", path: "assets/images/props/stage4/prop_1.png" },
  { key: "prop_stage4_2", path: "assets/images/props/stage4/prop_2.png" },
  { key: "prop_stage4_3", path: "assets/images/props/stage4/prop_3.png" },

  // 7 Mid-Game Drops
  { key: "drop_heart_elixir", path: "assets/images/drops/heart_elixir.png" },
  { key: "drop_aegis_shield", path: "assets/images/drops/aegis_shield.png" },
  { key: "drop_star_blessing", path: "assets/images/drops/star_blessing.png" },
  { key: "drop_mana_crystal", path: "assets/images/drops/mana_crystal.png" },
  { key: "drop_wind_feather", path: "assets/images/drops/wind_feather.png" },
  {
    key: "drop_chrono_hourglass",
    path: "assets/images/drops/chrono_hourglass.png",
  },
  { key: "drop_gold_coin", path: "assets/images/drops/gold_coin.png" },

  // 5 HUD Icons
  { key: "hud_heart_full", path: "assets/images/hud/heart_full.png" },
  { key: "hud_heart_empty", path: "assets/images/hud/heart_empty.png" },
  { key: "hud_skill_slash", path: "assets/images/hud/skill_slash.png" },
  { key: "hud_skill_wave", path: "assets/images/hud/skill_wave.png" },
  { key: "hud_skill_nova", path: "assets/images/hud/skill_nova.png" },
];

export const spritesheets: AssetSpriteSheet[] = [
  // 3 Playable Isekai Heroes (28 frames each, 80x80/frame in 640x320 sheet)
  {
    key: "hero_male",
    path: "assets/images/heroes/male.png",
    frameWidth: 80,
    frameHeight: 80,
  },
  {
    key: "hero_female",
    path: "assets/images/heroes/female.png",
    frameWidth: 80,
    frameHeight: 80,
  },
  {
    key: "hero_ogre",
    path: "assets/images/heroes/ogre.png",
    frameWidth: 80,
    frameHeight: 80,
  },

  // Stage 1-4 Enemies (64x64/frame)
  {
    key: "enemy_stage1_ground",
    path: "assets/images/enemies/stage1/ground.png",
    frameWidth: 64,
    frameHeight: 64,
  },
  {
    key: "enemy_stage1_mid",
    path: "assets/images/enemies/stage1/mid.png",
    frameWidth: 64,
    frameHeight: 64,
  },
  {
    key: "enemy_stage1_high",
    path: "assets/images/enemies/stage1/high.png",
    frameWidth: 64,
    frameHeight: 64,
  },
  {
    key: "enemy_stage2_ground",
    path: "assets/images/enemies/stage2/ground.png",
    frameWidth: 64,
    frameHeight: 64,
  },
  {
    key: "enemy_stage2_mid",
    path: "assets/images/enemies/stage2/mid.png",
    frameWidth: 64,
    frameHeight: 64,
  },
  {
    key: "enemy_stage2_high",
    path: "assets/images/enemies/stage2/high.png",
    frameWidth: 64,
    frameHeight: 64,
  },
  {
    key: "enemy_stage3_ground",
    path: "assets/images/enemies/stage3/ground.png",
    frameWidth: 64,
    frameHeight: 64,
  },
  {
    key: "enemy_stage3_mid",
    path: "assets/images/enemies/stage3/mid.png",
    frameWidth: 64,
    frameHeight: 64,
  },
  {
    key: "enemy_stage3_high",
    path: "assets/images/enemies/stage3/high.png",
    frameWidth: 64,
    frameHeight: 64,
  },
  {
    key: "enemy_stage4_ground",
    path: "assets/images/enemies/stage4/ground.png",
    frameWidth: 64,
    frameHeight: 64,
  },
  {
    key: "enemy_stage4_mid",
    path: "assets/images/enemies/stage4/mid.png",
    frameWidth: 64,
    frameHeight: 64,
  },
  {
    key: "enemy_stage4_high",
    path: "assets/images/enemies/stage4/high.png",
    frameWidth: 64,
    frameHeight: 64,
  },

  // 4-Frame Animated Combat VFX (384x96, 96x96/frame)
  {
    key: "vfx_slash_arc",
    path: "assets/images/vfx/slash_arc.png",
    frameWidth: 96,
    frameHeight: 96,
  },
  {
    key: "vfx_crescent_wave",
    path: "assets/images/vfx/crescent_wave.png",
    frameWidth: 96,
    frameHeight: 96,
  },
  {
    key: "vfx_aegis_ring",
    path: "assets/images/vfx/aegis_ring.png",
    frameWidth: 96,
    frameHeight: 96,
  },
  {
    key: "vfx_nova_aura",
    path: "assets/images/vfx/nova_aura.png",
    frameWidth: 96,
    frameHeight: 96,
  },
];

export const audio: AssetAudio[] = [
  { key: "bgm_stage1", path: "assets/audio/bgm_stage1.mp3" },
];

export const lazyAudio: AssetAudio[] = [
  { key: "bgm_stage2", path: "assets/audio/bgm_stage2.mp3" },
  { key: "bgm_stage3", path: "assets/audio/bgm_stage3.mp3" },
  { key: "bgm_stage4", path: "assets/audio/bgm_stage4.mp3" },
];
