import type { Scene } from "phaser";

export type HeroId = "male" | "female" | "ogre";

export type HeroDef = {
  id: HeroId;
  texture: string;
  accentColor: string;
  accentHex: number;
  slashTint: number;
  waveTint: number;
  nameKey: "hero.male.name" | "hero.female.name" | "hero.ogre.name";
  titleKey: "hero.male.title" | "hero.female.title" | "hero.ogre.title";
  weaponKey: "hero.male.weapon" | "hero.female.weapon" | "hero.ogre.weapon";
};

export const HEROES: readonly HeroDef[] = [
  {
    id: "male",
    texture: "hero_male",
    accentColor: "#38bdf8",
    accentHex: 0x38bdf8,
    slashTint: 0xffffff,
    waveTint: 0xffffff,
    nameKey: "hero.male.name",
    titleKey: "hero.male.title",
    weaponKey: "hero.male.weapon",
  },
  {
    id: "female",
    texture: "hero_female",
    accentColor: "#60a5fa",
    accentHex: 0x60a5fa,
    slashTint: 0xe0f2fe,
    waveTint: 0xffffff,
    nameKey: "hero.female.name",
    titleKey: "hero.female.title",
    weaponKey: "hero.female.weapon",
  },
  {
    id: "ogre",
    texture: "hero_ogre",
    accentColor: "#fb923c",
    accentHex: 0xfb923c,
    slashTint: 0xffb470,
    waveTint: 0xffcf88,
    nameKey: "hero.ogre.name",
    titleKey: "hero.ogre.title",
    weaponKey: "hero.ogre.weapon",
  },
];

export function getHeroDef(id?: string): HeroDef {
  return HEROES.find((h) => h.id === id) ?? HEROES[0];
}

export function ensureHeroAnimations(scene: Scene): void {
  for (const hero of HEROES) {
    const tex = hero.texture;
    const defs = [
      { key: `${hero.id}_run`, start: 0, end: 7, frameRate: 14, repeat: -1 },
      { key: `${hero.id}_jump_start`, start: 8, end: 9, frameRate: 18, repeat: 0 },
      { key: `${hero.id}_jump_rise`, start: 10, end: 11, frameRate: 10, repeat: 0 },
      { key: `${hero.id}_fall`, start: 12, end: 13, frameRate: 10, repeat: 0 },
      { key: `${hero.id}_land`, start: 14, end: 15, frameRate: 16, repeat: 0 },
      { key: `${hero.id}_slash`, start: 16, end: 19, frameRate: 18, repeat: 0 },
      { key: `${hero.id}_cast`, start: 20, end: 23, frameRate: 14, repeat: 0 },
      { key: `${hero.id}_hurt`, start: 24, end: 24, frameRate: 10, repeat: 0 },
      { key: `${hero.id}_dead`, start: 24, end: 27, frameRate: 10, repeat: 0 },
    ];

    for (const def of defs) {
      if (scene.anims.exists(def.key)) continue;
      scene.anims.create({
        key: def.key,
        frames: scene.anims.generateFrameNumbers(tex, {
          start: def.start,
          end: def.end,
        }),
        frameRate: def.frameRate,
        repeat: def.repeat,
      });
    }
  }
}
