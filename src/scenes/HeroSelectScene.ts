import type { GameObjects } from "phaser";
import { ensureHeroAnimations, HEROES } from "../data/heroes";
import { t } from "../i18n";
import Settings from "../settings";
import { BaseScene } from "./BaseScene";

export default class HeroSelectScene extends BaseScene {
  private selectedIdx = 0;
  private farBg!: GameObjects.TileSprite;
  private midBg!: GameObjects.TileSprite;
  private floorStrip!: GameObjects.TileSprite;

  constructor() {
    super("HeroSelect");
  }

  create() {
    const { width, height } = this.scale;
    const centerX = width / 2;
    const groundY = height - 80;

    ensureHeroAnimations(this);

    const saved = Settings.load();
    const initialIdx = HEROES.findIndex((h) => h.id === saved.selectedHero);
    this.selectedIdx = initialIdx >= 0 ? initialIdx : 0;

    // Scenic scrolling Stage 1 backdrop
    this.farBg = this.add
      .tileSprite(centerX, groundY / 2, width, groundY, "bg_stage1_far")
      .setDepth(0);
    this.midBg = this.add
      .tileSprite(centerX, groundY / 2, width, groundY, "bg_stage1_mid")
      .setDepth(0.5);
    this.floorStrip = this.add
      .tileSprite(centerX, groundY - 12 + 46, width, 92, "floor_stage1")
      .setDepth(1);

    this.add
      .rectangle(centerX, height / 2, width, height, 0x0a0e1a, 0.62)
      .setDepth(2);

    // Back button
    const backBtn = this.add
      .text(24, 34, t("heroSelect.back"), {
        fontSize: "16px",
        color: "#cbd5e1",
        fontFamily: "Black Ops One",
      })
      .setOrigin(0, 0.5)
      .setDepth(5)
      .setInteractive({ useHandCursor: true });

    backBtn.on("pointerover", () => backBtn.setColor("#ffffff"));
    backBtn.on("pointerout", () => backBtn.setColor("#cbd5e1"));
    backBtn.on("pointerup", () => this.scene.start("Menu"));

    // Title
    this.add
      .text(centerX, 54, t("heroSelect.title"), {
        fontSize: "34px",
        color: "#DFE8A6",
        fontFamily: "Black Ops One",
        letterSpacing: 3,
      })
      .setOrigin(0.5)
      .setDepth(5);

    const cardXs = [165, 400, 635];
    const cardY = 236;
    const cardW = 208;
    const cardH = 266;

    const cards = HEROES.map((hero, idx) => {
      const cx = cardXs[idx];
      const bg = this.add
        .rectangle(cx, cardY, cardW, cardH, 0x111827, 0.9)
        .setStrokeStyle(2, 0x334155)
        .setDepth(4)
        .setInteractive({ useHandCursor: true });

      const sprite = this.add
        .sprite(cx, cardY - 52, hero.texture, 0)
        .setScale(2)
        .setDepth(5);
      sprite.play(`${hero.id}_run`);

      const nameTxt = this.add
        .text(cx, cardY + 46, t(hero.nameKey), {
          fontSize: "20px",
          color: "#ffffff",
          fontFamily: "Black Ops One",
          letterSpacing: 2,
        })
        .setOrigin(0.5)
        .setDepth(5);

      const titleTxt = this.add
        .text(cx, cardY + 72, t(hero.titleKey), {
          fontSize: "13px",
          color: hero.accentColor,
          fontFamily: "Black Ops One",
        })
        .setOrigin(0.5)
        .setDepth(5);

      const weaponTxt = this.add
        .text(cx, cardY + 98, t(hero.weaponKey), {
          fontSize: "11px",
          color: "#94a3b8",
          fontFamily: "Black Ops One",
        })
        .setOrigin(0.5)
        .setDepth(5);

      bg.on("pointerover", () => {
        if (this.selectedIdx !== idx) {
          this.selectedIdx = idx;
          refreshHighlight(true);
        }
      });

      bg.on("pointerup", () => {
        if (this.selectedIdx === idx) {
          launchSelectedHero();
        } else {
          this.selectedIdx = idx;
          refreshHighlight(true);
        }
      });

      return { hero, bg, sprite, nameTxt, titleTxt, weaponTxt };
    });

    const refreshHighlight = (playSlashFlourish: boolean) => {
      cards.forEach((card, i) => {
        const active = i === this.selectedIdx;
        card.bg.setFillStyle(active ? 0x1e293b : 0x0f172a, active ? 0.96 : 0.82);
        card.bg.setStrokeStyle(
          active ? 3 : 2,
          active ? card.hero.accentHex : 0x334155,
        );
        card.sprite.setScale(active ? 2.15 : 1.85);
        card.sprite.setAlpha(active ? 1 : 0.72);
        card.nameTxt.setColor(active ? "#ffffff" : "#94a3b8");
        card.weaponTxt.setColor(active ? "#cbd5e1" : "#64748b");

        if (active && playSlashFlourish) {
          card.sprite.play(`${card.hero.id}_slash`);
          card.sprite.once("animationcomplete", () => {
            if (card.sprite.active) card.sprite.play(`${card.hero.id}_run`);
          });
        } else if (!active && card.sprite.anims.currentAnim?.key !== `${card.hero.id}_run`) {
          card.sprite.play(`${card.hero.id}_run`);
        }
      });
    };

    refreshHighlight(false);

    const launchSelectedHero = () => {
      const chosen = HEROES[this.selectedIdx];
      const current = Settings.load();
      Settings.save({ ...current, selectedHero: chosen.id });
      this.scene.start("Game", { hero: chosen.id });
    };

    // Start CTA button
    const startBg = this.add
      .rectangle(centerX, 416, 230, 44, 0xf26500, 1)
      .setStrokeStyle(2, 0xfdba74)
      .setDepth(5)
      .setInteractive({ useHandCursor: true });

    const startText = this.add
      .text(centerX, 416, t("heroSelect.start"), {
        fontSize: "20px",
        color: "#ffffff",
        fontFamily: "Black Ops One",
        letterSpacing: 2,
      })
      .setOrigin(0.5)
      .setDepth(6);

    startBg.on("pointerover", () => startBg.setFillStyle(0xff7b1c, 1));
    startBg.on("pointerout", () => startBg.setFillStyle(0xf26500, 1));
    startBg.on("pointerdown", () => startText.setY(417));
    startBg.on("pointerup", () => {
      startText.setY(416);
      launchSelectedHero();
    });

    // Control legend banner
    this.add
      .rectangle(centerX, 466, 740, 28, 0x090d16, 0.85)
      .setStrokeStyle(1, 0x334155)
      .setDepth(4);
    this.add
      .text(centerX, 466, t("heroSelect.controls"), {
        fontSize: "11px",
        color: "#cbd5e1",
        fontFamily: "Black Ops One",
        letterSpacing: 1,
      })
      .setOrigin(0.5)
      .setDepth(5);

    const onKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowLeft":
        case "a":
        case "A":
          this.selectedIdx = (this.selectedIdx - 1 + HEROES.length) % HEROES.length;
          refreshHighlight(true);
          break;
        case "ArrowRight":
        case "d":
        case "D":
          this.selectedIdx = (this.selectedIdx + 1) % HEROES.length;
          refreshHighlight(true);
          break;
        case "Enter":
        case " ":
          launchSelectedHero();
          break;
        case "Escape":
        case "Backspace":
          this.scene.start("Menu");
          break;
      }
    };

    this.input.keyboard!.on("keydown", onKeyDown);
    this.events.once("shutdown", () => {
      this.input.keyboard!.off("keydown", onKeyDown);
    });

    this.addFooter(10);
    this.add
      .text(width - 14, height - 24, t("heroSelect.hint"), {
        fontSize: "11px",
        color: "#94a3b8",
        fontFamily: "Black Ops One",
        letterSpacing: 1,
      })
      .setOrigin(1, 0.5)
      .setDepth(10);

    this.applyContrast(Settings.load().contrast);
  }

  update(_time: number, delta: number) {
    const dx = 120 * (delta / 1000);
    if (this.farBg) this.farBg.tilePositionX += dx * 0.16;
    if (this.midBg) this.midBg.tilePositionX += dx * 0.4;
    if (this.floorStrip) this.floorStrip.tilePositionX += dx;
  }
}
