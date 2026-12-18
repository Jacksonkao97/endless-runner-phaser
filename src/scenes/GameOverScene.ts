import type { GameObjects } from "phaser";
import { ensureHeroAnimations, getHeroDef } from "../data/heroes";
import { STAGES } from "../data/stages";
import { t } from "../i18n";
import { submitScore } from "../services/leaderboard";
import Settings from "../settings";
import { BaseScene } from "./BaseScene";

type NavButton = {
  bg: GameObjects.Rectangle;
  label: GameObjects.Text;
  isPrimary?: boolean;
  isInput?: boolean;
  onClick: () => void;
};

export default class GameOverScene extends BaseScene {
  private keyboardActive = true;
  private playerName = "";
  private farBg?: GameObjects.TileSprite;
  private midBg?: GameObjects.TileSprite;
  private floorStrip?: GameObjects.TileSprite;

  constructor() {
    super("GameOver");
  }

  create() {
    const { width, height } = this.scale;
    const centerX = width / 2;
    const groundY = height - 80;
    this.keyboardActive = true;
    this.playerName = "";

    ensureHeroAnimations(this);

    // ── Score, duration, hero & stage from GameScene ──────────────────────────
    const data = (this.scene.settings.data ?? {}) as {
      score?: number;
      duration?: number;
      hero?: string;
      stage?: string;
    };
    const score = data.score ?? 0;
    const duration = data.duration ?? 0;
    const heroId = data.hero ?? Settings.load().selectedHero;
    const hero = getHeroDef(heroId);
    const stageLabel = data.stage;

    // Pick matching stage vista for the scenic backdrop
    const matchedStage =
      STAGES.find((s) => stageLabel?.includes(String(s.index))) ?? STAGES[3];

    // ── Best score (localStorage) ─────────────────────────────────────────────
    const bestKey = "endless_runner_best";
    const prev = parseInt(localStorage.getItem(bestKey) ?? "0", 10);
    const isNewBest = score > prev;
    if (isNewBest) localStorage.setItem(bestKey, String(score));
    const best = isNewBest ? score : prev;

    // ── Scenic parallax backdrop of the realm where the run ended ─────────────
    this.farBg = this.add
      .tileSprite(centerX, groundY / 2, width, groundY, matchedStage.farBg)
      .setDepth(-3);
    this.midBg = this.add
      .tileSprite(centerX, groundY / 2, width, groundY, matchedStage.midBg)
      .setDepth(-2);
    this.floorStrip = this.add
      .tileSprite(centerX, groundY - 12 + 46, width, 92, matchedStage.floor)
      .setDepth(-1);

    this.add
      .rectangle(centerX, height / 2, width, height, 0x070b18, 0.72)
      .setDepth(0);

    this.cameras.main.fadeIn(220, 9, 13, 26);

    // ── Header: Crest, Title & Stage Reached badge ────────────────────────────
    this.add
      .text(
        centerX,
        34,
        isNewBest ? t("gameover.crestBest") : t("gameover.crest"),
        {
          fontSize: "13px",
          color: isNewBest ? "#fde047" : "#38bdf8",
          fontFamily: "Black Ops One",
          letterSpacing: 4,
          stroke: "#060913",
          strokeThickness: 4,
        },
      )
      .setOrigin(0.5)
      .setDepth(5);

    this.add
      .text(centerX, 72, t("gameover.title"), {
        fontSize: "46px",
        color: "#fde68a",
        fontFamily: "Black Ops One",
        letterSpacing: 3,
        stroke: "#090d1a",
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setDepth(5);

    if (stageLabel) {
      this.add
        .rectangle(centerX, 114, 340, 24, 0x0f172a, 0.85)
        .setStrokeStyle(1, 0x475569, 0.9)
        .setDepth(4);
      this.add
        .text(centerX, 114, stageLabel, {
          fontSize: "12px",
          color: "#cbd5e1",
          fontFamily: "Black Ops One",
          letterSpacing: 1,
        })
        .setOrigin(0.5)
        .setDepth(5);
    }

    // ── Gilded RPG Quest Summary Card ─────────────────────────────────────────
    const cardY = 244;
    this.add
      .rectangle(centerX, cardY, 640, 206, 0x0b1124, 0.9)
      .setStrokeStyle(2, isNewBest ? 0xfacc15 : 0x475569, 0.95)
      .setDepth(2);

    // Left panel: Hero portrait medallion
    const portraitX = centerX - 196;
    this.add
      .rectangle(portraitX, cardY, 178, 174, 0x111827, 0.95)
      .setStrokeStyle(2, hero.accentHex, 0.85)
      .setDepth(3);

    const heroSprite = this.add
      .sprite(portraitX, cardY - 26, hero.texture, isNewBest ? 0 : 25)
      .setScale(1.65)
      .setDepth(4);
    if (isNewBest) {
      heroSprite.play(`${hero.id}_run`);
    }

    this.add
      .text(portraitX, cardY + 50, t(hero.nameKey), {
        fontSize: "18px",
        color: "#ffffff",
        fontFamily: "Black Ops One",
        letterSpacing: 2,
      })
      .setOrigin(0.5)
      .setDepth(4);

    this.add
      .text(portraitX, cardY + 71, t(hero.titleKey), {
        fontSize: "11px",
        color: hero.accentColor,
        fontFamily: "Black Ops One",
      })
      .setOrigin(0.5)
      .setDepth(4);

    // Vertical divider inside card
    this.add
      .rectangle(centerX - 88, cardY, 1, 168, 0x334155, 0.8)
      .setDepth(3);

    // Right panel: Score + New Best + Best/Time stat badges
    const statsX = centerX + 102;
    this.add
      .text(statsX, cardY - 72, t("gameover.score"), {
        fontSize: "13px",
        color: "#94a3b8",
        fontFamily: "Black Ops One",
        letterSpacing: 3,
      })
      .setOrigin(0.5)
      .setDepth(4);

    this.add
      .text(statsX, cardY - 30, String(score), {
        fontSize: "48px",
        color: "#fb923c",
        fontFamily: "Black Ops One",
        stroke: "#090d1a",
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(4);

    if (isNewBest) {
      const badge = this.add
        .text(statsX, cardY + 14, t("gameover.newBest"), {
          fontSize: "15px",
          color: "#fde047",
          fontFamily: "Black Ops One",
          letterSpacing: 2,
          stroke: "#090d1a",
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(4)
        .setAlpha(0);

      this.tweens.add({
        targets: badge,
        alpha: 1,
        y: cardY + 8,
        duration: 450,
        ease: "Back.easeOut",
        delay: 180,
      });

      this.time.delayedCall(680, () => {
        if (!badge.active) return;
        this.tweens.add({
          targets: badge,
          alpha: { from: 0.6, to: 1 },
          duration: 700,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      });
    }

    // BEST & TIME stat mini-cards
    const statRowY = cardY + 56;
    const drawStatMini = (
      sx: number,
      label: string,
      value: string,
      valueColor: string,
    ) => {
      this.add
        .rectangle(sx, statRowY, 166, 48, 0x0f172a, 0.95)
        .setStrokeStyle(1, 0x334155)
        .setDepth(3);
      this.add
        .text(sx, statRowY - 12, label, {
          fontSize: "10px",
          color: "#94a3b8",
          fontFamily: "Black Ops One",
          letterSpacing: 2,
        })
        .setOrigin(0.5)
        .setDepth(4);
      this.add
        .text(sx, statRowY + 9, value, {
          fontSize: "18px",
          color: valueColor,
          fontFamily: "Black Ops One",
        })
        .setOrigin(0.5)
        .setDepth(4);
    };

    drawStatMini(statsX - 92, t("gameover.best"), String(best), "#fde68a");
    drawStatMini(
      statsX + 92,
      t("gameover.time"),
      this.formatDuration(duration),
      "#38bdf8",
    );

    // ── Action Rows ───────────────────────────────────────────────────────────
    const ROW1_Y = 388;
    const ROW2_Y = 446;
    const ROW3_Y = 500;

    let navItems: NavButton[] = [];
    let selectedIndex = 0;

    const highlightNav = () => {
      navItems.forEach((item, i) => {
        const active = i === selectedIndex;
        if (item.isPrimary) {
          item.bg.setFillStyle(active ? 0xff7b1c : 0xf26500, 1);
          item.bg.setStrokeStyle(2, active ? 0xfef08a : 0xfdba74);
          item.label.setColor("#ffffff");
        } else if (item.isInput) {
          item.bg.setFillStyle(0x0f172a, 0.96);
          item.bg.setStrokeStyle(2, active ? 0x38bdf8 : 0x475569);
          item.label.setColor(this.playerName ? "#ffffff" : "#94a3b8");
        } else {
          item.bg.setFillStyle(active ? 0x1e293b : 0x0f172a, 0.94);
          item.bg.setStrokeStyle(2, active ? 0xfacc15 : 0x475569);
          item.label.setColor(active ? "#ffffff" : "#cbd5e1");
        }
      });
    };

    const buildPillButton = (
      x: number,
      y: number,
      w: number,
      h: number,
      textLabel: string,
      onClick: () => void,
      opts?: { isPrimary?: boolean; isInput?: boolean; fontSize?: string },
    ): NavButton => {
      const bg = this.add
        .rectangle(
          x,
          y,
          w,
          h,
          opts?.isPrimary ? 0xf26500 : 0x0f172a,
          opts?.isPrimary ? 1 : 0.94,
        )
        .setStrokeStyle(2, opts?.isPrimary ? 0xfdba74 : 0x475569)
        .setDepth(4)
        .setInteractive({ useHandCursor: true });

      const label = this.add
        .text(x, y, textLabel, {
          fontSize: opts?.fontSize ?? "16px",
          color: "#ffffff",
          fontFamily: "Black Ops One",
          letterSpacing: 1,
        })
        .setOrigin(0.5)
        .setDepth(5);

      const entry: NavButton = {
        bg,
        label,
        isPrimary: opts?.isPrimary,
        isInput: opts?.isInput,
        onClick,
      };

      bg.on("pointerover", () => {
        const idx = navItems.indexOf(entry);
        if (idx !== -1) selectedIndex = idx;
        highlightNav();
      });
      bg.on("pointerout", () => highlightNav());
      bg.on("pointerdown", () => label.setY(y + 1));
      bg.on("pointerup", () => {
        label.setY(y);
        onClick();
      });

      return entry;
    };

    // Row 1 state (name input + submit -> swaps to view leaderboard)
    let nameInputBtn: NavButton | null = null;
    let submitBtn: NavButton | null = null;
    let viewLeaderboardBtn: NavButton | null = null;
    let loadingText: GameObjects.Text | null = null;

    const nameLabel = () =>
      this.playerName ? this.playerName : t("gameover.enterNamePlaceholder");

    const playAgainBtn = buildPillButton(
      centerX,
      ROW2_Y,
      250,
      42,
      t("gameover.retry"),
      () => this.scene.start("Game", { hero: heroId }),
      { isPrimary: true, fontSize: "19px" },
    );

    const changeHeroBtn = buildPillButton(
      centerX - 120,
      ROW3_Y,
      210,
      36,
      t("gameover.changeHero"),
      () => this.scene.start("HeroSelect"),
      { fontSize: "14px" },
    );

    const menuBtn = buildPillButton(
      centerX + 120,
      ROW3_Y,
      210,
      36,
      t("gameover.menu"),
      () => this.scene.start("Menu"),
      { fontSize: "14px" },
    );

    const destroyNavButton = (btn: NavButton | null) => {
      if (!btn) return;
      btn.bg.destroy();
      btn.label.destroy();
    };

    const buildRow1Input = () => {
      nameInputBtn = buildPillButton(
        centerX - 108,
        ROW1_Y,
        266,
        38,
        nameLabel(),
        () => promptForName(),
        { isInput: true, fontSize: "14px" },
      );

      submitBtn = buildPillButton(
        centerX + 148,
        ROW1_Y,
        210,
        38,
        t("gameover.submitScore"),
        () => handleSubmit(),
        { fontSize: "15px" },
      );

      navItems = [nameInputBtn, submitBtn, playAgainBtn, changeHeroBtn, menuBtn];
      selectedIndex = 0;
      highlightNav();
    };

    const destroyRow1Input = () => {
      destroyNavButton(nameInputBtn);
      destroyNavButton(submitBtn);
      nameInputBtn = null;
      submitBtn = null;
    };

    const buildViewLeaderboardButton = () => {
      viewLeaderboardBtn = buildPillButton(
        centerX,
        ROW1_Y,
        270,
        38,
        `★  ${t("gameover.viewLeaderboard")}`,
        () => this.scene.start("Leaderboard"),
        { fontSize: "15px" },
      );
      navItems = [viewLeaderboardBtn, playAgainBtn, changeHeroBtn, menuBtn];
      selectedIndex = 0;
      highlightNav();
    };

    buildRow1Input();

    // ── Name entry + Firebase submit logic ────────────────────────────────────
    const promptForName = () => {
      const input = window.prompt(
        t("gameover.enterNamePrompt"),
        this.playerName,
      );
      if (input !== null) {
        this.playerName = input.trim().slice(0, 20);
        if (nameInputBtn) {
          nameInputBtn.label.setText(nameLabel());
          highlightNav();
        }
      }
    };

    const setActionRowsVisible = (visible: boolean) => {
      [playAgainBtn, changeHeroBtn, menuBtn].forEach((btn) => {
        btn.bg.setVisible(visible);
        btn.label.setVisible(visible);
        if (visible) btn.bg.setInteractive({ useHandCursor: true });
        else btn.bg.disableInteractive();
      });
    };

    const showLoading = () => {
      this.keyboardActive = false;
      destroyRow1Input();
      setActionRowsVisible(false);
      loadingText = this.add
        .text(centerX, ROW1_Y, t("gameover.submitting"), {
          fontSize: "16px",
          color: "#fde68a",
          fontFamily: "Black Ops One",
          stroke: "#090d1a",
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(5);

      this.tweens.add({
        targets: loadingText,
        alpha: { from: 0.4, to: 1 },
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    };

    const hideLoading = (success: boolean) => {
      loadingText?.destroy();
      loadingText = null;
      setActionRowsVisible(true);
      this.keyboardActive = true;

      if (success) {
        buildViewLeaderboardButton();
      } else {
        buildRow1Input();
      }
    };

    const handleSubmit = () => {
      if (!this.playerName.trim()) {
        promptForName();
        if (!this.playerName.trim()) return;
      }

      showLoading();

      submitScore({
        name: this.playerName.trim(),
        score,
        duration,
      })
        .then(() => {
          hideLoading(true);
        })
        .catch(() => {
          hideLoading(false);
          if (nameInputBtn) {
            nameInputBtn.bg.setStrokeStyle(2, 0xf87171);
            nameInputBtn.label.setColor("#fca5a5");
          }
        });
    };

    // ── Keyboard navigation ───────────────────────────────────────────────────
    let inputReady = false;
    this.time.delayedCall(450, () => {
      inputReady = true;
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (!this.keyboardActive || !inputReady) return;

      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
        case "ArrowLeft":
        case "a":
        case "A":
          selectedIndex =
            (selectedIndex - 1 + navItems.length) % navItems.length;
          highlightNav();
          break;

        case "ArrowDown":
        case "s":
        case "S":
        case "ArrowRight":
        case "d":
        case "D":
          selectedIndex = (selectedIndex + 1) % navItems.length;
          highlightNav();
          break;

        case " ":
        case "Enter":
          navItems[selectedIndex]?.onClick();
          break;

        case "r":
        case "R":
          this.scene.start("Game", { hero: heroId });
          break;

        case "Escape":
          this.scene.start("Menu");
          break;
      }
    };

    this.input.keyboard!.on("keydown", onKeyDown);
    this.events.once("shutdown", () => {
      this.input.keyboard!.off("keydown", onKeyDown);
    });

    // ── Footer + bottom-right hint ────────────────────────────────────────────
    this.addFooter(10);
    this.add
      .text(width - 14, height - 24, t("gameover.hint"), {
        fontSize: "11px",
        color: "#94a3b8",
        fontFamily: "Black Ops One",
        letterSpacing: 1,
        stroke: "#090d1a",
        strokeThickness: 3,
      })
      .setOrigin(1, 0.5)
      .setDepth(10);

    this.applyContrast(Settings.load().contrast);
  }

  update(_time: number, delta: number) {
    const dx = 45 * (delta / 1000);
    if (this.farBg) this.farBg.tilePositionX += dx * 0.16;
    if (this.midBg) this.midBg.tilePositionX += dx * 0.4;
    if (this.floorStrip) this.floorStrip.tilePositionX += dx;
  }

  private formatDuration(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }
}
