import type { GameObjects } from "phaser";
import { audio, images, spritesheets } from "../assets";
import { getHeroDef } from "../data/heroes";
import { t } from "../i18n";
import Settings from "../settings";
import { BaseScene } from "./BaseScene";

const MIN_SPLASH_MS = 3000;

export default class PreloadScene extends BaseScene {
  private farBg?: GameObjects.TileSprite;
  private midBg?: GameObjects.TileSprite;
  private floorStrip?: GameObjects.TileSprite;
  private transitioning = false;

  constructor() {
    super("Preload");
  }

  preload() {
    this.transitioning = false;
    this.farBg = undefined;
    this.midBg = undefined;
    this.floorStrip = undefined;

    const { width, height } = this.scale;
    const centerX = width / 2;
    const groundY = height - 80;
    const settings = Settings.load();
    const selectedHero = getHeroDef(settings.selectedHero);

    // 1. Instant frame-1 midnight isekai sky gradient (zero wait for textures)
    this.drawSkyBackdrop(width, height);
    this.spawnStarsAndManaMotes(width, height);

    // 2. Rotating arcane summoning circle behind the title emblem
    const circle = this.createSummoningCircle(centerX, 178);
    this.tweens.add({
      targets: circle,
      angle: 360,
      duration: 28000,
      repeat: -1,
      ease: "Linear",
    });

    // 3. Title crest, main emblem & realm tagline
    this.add
      .text(centerX, 118, t("preload.crest"), {
        fontSize: "14px",
        color: "#38bdf8",
        fontFamily: "Black Ops One",
        letterSpacing: 4,
        stroke: "#060913",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(5);

    const titleText = this.add
      .text(centerX, 172, t("menu.title").toUpperCase(), {
        fontSize: "50px",
        color: "#fde68a",
        fontFamily: "Black Ops One",
        letterSpacing: 3,
        stroke: "#090d1a",
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(5);

    this.tweens.add({
      targets: titleText,
      y: 168,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // Subtle gilded rule under title
    this.add
      .rectangle(centerX, 208, 360, 2, 0xfacc15, 0.55)
      .setDepth(5);

    this.add
      .text(centerX, 228, t("preload.subtitle"), {
        fontSize: "13px",
        color: "#cbd5e1",
        fontFamily: "Black Ops One",
        letterSpacing: 2,
        stroke: "#090d1a",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(5);

    // 4. Ornate RPG mana-gauge loading bar
    const barY = 356;
    const barWidth = 480;
    const barHeight = 16;
    const barLeft = centerX - barWidth / 2;
    const barRight = centerX + barWidth / 2;

    // Outer gilded bezel + obsidian track
    this.add
      .rectangle(centerX, barY, barWidth + 8, barHeight + 8, 0x090d1a, 0.92)
      .setStrokeStyle(2, 0xfacc15, 0.85)
      .setDepth(5);

    this.add
      .rectangle(centerX, barY, barWidth, barHeight, 0x1e293b, 0.95)
      .setDepth(5.1);

    const barFill = this.add
      .rectangle(barLeft, barY, 0, barHeight - 4, 0x38bdf8, 1)
      .setOrigin(0, 0.5)
      .setDepth(5.2);

    const barHighlight = this.add
      .rectangle(barLeft, barY - 3, 0, 4, 0xe0f2fe, 0.85)
      .setOrigin(0, 0.5)
      .setDepth(5.3);

    const barSpark = this.add
      .rectangle(barLeft, barY, 8, 8, 0xfde047, 1)
      .setAngle(45)
      .setDepth(5.5);

    this.tweens.add({
      targets: barSpark,
      scale: 1.35,
      alpha: 0.65,
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // Status message + percentage row under the gauge
    const statusDiamond = this.add
      .rectangle(barLeft + 6, barY + 30, 8, 8, 0x38bdf8)
      .setAngle(45)
      .setDepth(5);

    this.tweens.add({
      targets: statusDiamond,
      alpha: 0.3,
      duration: 650,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    const statusMessages = [
      t("preload.msg1"),
      t("preload.msg2"),
      t("preload.msg3"),
      t("preload.msg4"),
    ];
    let msgIdx = 0;
    const loadingText = this.add
      .text(barLeft + 22, barY + 30, statusMessages[0], {
        fontSize: "14px",
        color: "#e2e8f0",
        fontFamily: "Black Ops One",
        stroke: "#090d1a",
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5)
      .setDepth(5);

    this.time.addEvent({
      delay: 950,
      repeat: -1,
      callback: () => {
        msgIdx = (msgIdx + 1) % statusMessages.length;
        loadingText.setText(statusMessages[msgIdx]);
      },
    });

    const pctText = this.add
      .text(barRight, barY + 30, "0%", {
        fontSize: "16px",
        color: "#fde68a",
        fontFamily: "Black Ops One",
        stroke: "#090d1a",
        strokeThickness: 4,
      })
      .setOrigin(1, 0.5)
      .setDepth(5);

    // 5. Rotating Adventurer's Tip banner
    const tips = [t("preload.tip1"), t("preload.tip2"), t("preload.tip3")];
    let tipIdx = Math.floor(Math.random() * tips.length);
    this.add
      .rectangle(centerX, 440, 640, 36, 0x090d1a, 0.78)
      .setStrokeStyle(1, 0x334155, 0.9)
      .setDepth(5);

    const tipText = this.add
      .text(centerX, 440, tips[tipIdx], {
        fontSize: "12px",
        color: "#fde047",
        fontFamily: "Black Ops One",
        stroke: "#090d1a",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(5.2);

    this.time.addEvent({
      delay: 2000,
      repeat: -1,
      callback: () => {
        tipIdx = (tipIdx + 1) % tips.length;
        tipText.setText(tips[tipIdx]);
      },
    });

    // 6. Live progressive asset reveal: fade in real game world + running hero as soon as they finish loading!
    let heroRunner: GameObjects.Sprite | undefined;
    let heroShadow: GameObjects.Ellipse | undefined;
    let currentProgress = 0;

    const updateHeroPosition = (progress: number) => {
      const targetX = barLeft + barWidth * progress;
      if (heroRunner) heroRunner.x = targetX;
      if (heroShadow) heroShadow.x = targetX;
    };

    this.load.on("filecomplete-image-bg_stage1_far", () => {
      if (this.farBg) return;
      this.farBg = this.add
        .tileSprite(centerX, groundY / 2, width, groundY, "bg_stage1_far")
        .setDepth(-3)
        .setAlpha(0);
      this.tweens.add({
        targets: this.farBg,
        alpha: 0.42,
        duration: 500,
        ease: "Sine.easeOut",
      });
    });

    this.load.on("filecomplete-image-bg_stage1_mid", () => {
      if (this.midBg) return;
      this.midBg = this.add
        .tileSprite(centerX, groundY / 2, width, groundY, "bg_stage1_mid")
        .setDepth(-2.5)
        .setAlpha(0);
      this.tweens.add({
        targets: this.midBg,
        alpha: 0.5,
        duration: 500,
        ease: "Sine.easeOut",
      });
    });

    this.load.on("filecomplete-image-floor_stage1", () => {
      if (this.floorStrip) return;
      this.floorStrip = this.add
        .tileSprite(centerX, groundY - 12 + 46, width, 92, "floor_stage1")
        .setDepth(-1.5)
        .setAlpha(0);
      this.tweens.add({
        targets: this.floorStrip,
        alpha: 0.88,
        duration: 400,
        ease: "Sine.easeOut",
      });
    });

    this.load.on("filecomplete-image-drop_mana_crystal", () => {
      const crystal = this.add
        .image(barRight + 28, barY - 2, "drop_mana_crystal")
        .setDisplaySize(34, 34)
        .setDepth(5.6)
        .setAlpha(0);
      this.tweens.add({
        targets: crystal,
        alpha: 1,
        duration: 300,
      });
      this.tweens.add({
        targets: crystal,
        y: barY - 9,
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    });

    this.load.on(`filecomplete-spritesheet-${selectedHero.texture}`, () => {
      const animKey = `${selectedHero.id}_run`;
      if (!this.anims.exists(animKey)) {
        this.anims.create({
          key: animKey,
          frames: this.anims.generateFrameNumbers(selectedHero.texture, {
            start: 0,
            end: 7,
          }),
          frameRate: 14,
          repeat: -1,
        });
      }

      const heroScale = 1.15;
      const feetY = barY - barHeight / 2 - 4;
      const heroY = feetY - 38 * heroScale;
      const startX = barLeft + barWidth * currentProgress;

      heroShadow = this.add
        .ellipse(startX, feetY + 1, 34, 8, 0x050814, 0.55)
        .setDepth(5.4);

      heroRunner = this.add
        .sprite(startX, heroY, selectedHero.texture, 0)
        .setScale(heroScale)
        .setDepth(6)
        .setAlpha(0);
      heroRunner.play(animKey);

      this.tweens.add({
        targets: heroRunner,
        alpha: 1,
        duration: 240,
      });
    });

    // 7. Smooth progress synchronization (never outruns real asset loading)
    let assetsLoaded = false;
    let minTimeDone = false;

    const tryStart = () => {
      if (assetsLoaded && minTimeDone) {
        this.startGame();
      }
    };

    let loadProgress = 0;
    const timed = { progress: 0 };
    const renderProgress = () => {
      const value = Math.min(loadProgress, timed.progress);
      currentProgress = value;
      const fillW = barWidth * value;
      barFill.width = fillW;
      barHighlight.width = fillW;
      barSpark.x = barLeft + fillW;
      pctText.setText(`${Math.round(value * 100)}%`);
      updateHeroPosition(value);
    };

    this.load.on("progress", (value: number) => {
      loadProgress = value;
      renderProgress();
    });

    this.load.on("complete", () => {
      loadProgress = 1;
      assetsLoaded = true;
      renderProgress();
      tryStart();
    });

    // Prioritize splash backdrop, crystal & selected hero first so they appear almost instantly
    const priorityImages = new Set([
      "bg_stage1_far",
      "bg_stage1_mid",
      "floor_stage1",
      "drop_mana_crystal",
    ]);

    for (const img of images) {
      if (priorityImages.has(img.key)) {
        this.load.image(img.key, img.path);
      }
    }

    const heroSheet = spritesheets.find((s) => s.key === selectedHero.texture);
    if (heroSheet) {
      this.load.spritesheet(heroSheet.key, heroSheet.path, {
        frameWidth: heroSheet.frameWidth,
        frameHeight: heroSheet.frameHeight,
      });
    }

    for (const img of images) {
      if (!priorityImages.has(img.key)) {
        this.load.image(img.key, img.path);
      }
    }

    for (const sheet of spritesheets) {
      if (sheet.key !== selectedHero.texture) {
        this.load.spritesheet(sheet.key, sheet.path, {
          frameWidth: sheet.frameWidth,
          frameHeight: sheet.frameHeight,
        });
      }
    }

    audio.forEach(({ key, path }) => this.load.audio(key, path));

    // Gentle parallax scroll tick during splash
    this.time.addEvent({
      delay: 16,
      repeat: -1,
      callback: () => {
        if (this.farBg) this.farBg.tilePositionX += 0.25;
        if (this.midBg) this.midBg.tilePositionX += 0.65;
        if (this.floorStrip) this.floorStrip.tilePositionX += 1.8;
      },
    });

    this.tweens.add({
      targets: timed,
      progress: 1,
      duration: MIN_SPLASH_MS,
      ease: "Sine.easeInOut",
      onUpdate: renderProgress,
      onComplete: () => {
        minTimeDone = true;
        tryStart();
      },
    });
  }

  create() {
    this.addFooter(10);
    this.applyContrast(Settings.load().contrast);
  }

  private drawSkyBackdrop(width: number, height: number) {
    const g = this.add.graphics().setDepth(-5);
    const bands = [
      { y: 0, h: 150, color: 0x070b17 },
      { y: 150, h: 150, color: 0x0d152a },
      { y: 300, h: 140, color: 0x13203d },
      { y: 440, h: height - 440, color: 0x19294b },
    ];
    for (const band of bands) {
      g.fillStyle(band.color, 1);
      g.fillRect(0, band.y, width, band.h);
    }

    // Soft dark vignette veil above loaded parallax layers so typography stays sharp
    this.add
      .rectangle(width / 2, height / 2, width, height, 0x060913, 0.34)
      .setDepth(-1);
  }

  private spawnStarsAndManaMotes(width: number, height: number) {
    // Twinkling pixel stars in upper sky
    for (let i = 0; i < 28; i++) {
      const sx = 24 + ((i * 97) % (width - 48));
      const sy = 18 + ((i * 53) % 260);
      const sz = i % 4 === 0 ? 3 : 2;
      const star = this.add
        .rectangle(sx, sy, sz, sz, i % 3 === 0 ? 0xfde68a : 0xe0f2fe, 0.7)
        .setDepth(0);
      this.tweens.add({
        targets: star,
        alpha: 0.15,
        duration: 900 + (i % 5) * 350,
        yoyo: true,
        repeat: -1,
        delay: (i % 7) * 160,
        ease: "Sine.easeInOut",
      });
    }

    // Drifting cyan/gold mana embers rising across the splash
    for (let i = 0; i < 12; i++) {
      const mx = 40 + ((i * 71) % (width - 80));
      const startY = height - 90 - (i % 4) * 35;
      const mote = this.add
        .rectangle(mx, startY, 4, 4, i % 2 === 0 ? 0x38bdf8 : 0xfacc15, 0.65)
        .setAngle(45)
        .setDepth(2);
      this.tweens.add({
        targets: mote,
        y: startY - 170 - (i % 3) * 40,
        alpha: 0,
        duration: 2400 + (i % 4) * 550,
        repeat: -1,
        delay: i * 180,
        ease: "Sine.easeOut",
      });
    }
  }

  private createSummoningCircle(cx: number, cy: number): GameObjects.Graphics {
    const g = this.add.graphics({ x: cx, y: cy }).setDepth(1);
    const outerR = 112;
    const midR = 94;
    const innerR = 66;

    g.lineStyle(2, 0x38bdf8, 0.32);
    g.strokeCircle(0, 0, outerR);
    g.lineStyle(1, 0xfacc15, 0.28);
    g.strokeCircle(0, 0, midR);
    g.lineStyle(1.5, 0x38bdf8, 0.22);
    g.strokeCircle(0, 0, innerR);

    // 8-point arcane rune star (two rotated squares)
    const drawSquare = (radius: number, offsetRad: number, color: number, alpha: number) => {
      g.lineStyle(1.5, color, alpha);
      g.beginPath();
      for (let i = 0; i <= 4; i++) {
        const a = offsetRad + (i * Math.PI) / 2;
        const px = Math.cos(a) * radius;
        const py = Math.sin(a) * radius;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
    };

    drawSquare(midR, 0, 0x38bdf8, 0.25);
    drawSquare(midR, Math.PI / 4, 0xfacc15, 0.25);

    // 8 cardinal rune nodes on outer ring
    g.fillStyle(0xfde68a, 0.45);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      g.fillCircle(Math.cos(a) * outerR, Math.sin(a) * outerR, 3);
    }

    return g;
  }

  startGame() {
    if (this.transitioning) return;
    this.transitioning = true;

    const launchMenu = () => {
      if (this.scene.isActive("Preload")) {
        this.scene.start("Menu");
      }
    };

    this.cameras.main.once("camerafadeoutcomplete", launchMenu);
    this.cameras.main.fadeOut(220, 9, 13, 26);
    // Safety fallback in case fade callback is skipped on tab switch
    this.time.delayedCall(320, launchMenu);
  }
}
