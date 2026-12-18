import type { GameObjects } from "phaser";
import { t } from "../i18n";
import {
  fetchTopScores,
  type LeaderboardRecord,
} from "../services/leaderboard";
import Settings from "../settings";
import { BaseScene } from "./BaseScene";

const ROW_START_Y = 160;
const ROW_HEIGHT = 33;
const MAX_ROWS = 10;

export default class LeaderboardScene extends BaseScene {
  private keyboardActive = true;
  private farBg?: GameObjects.TileSprite;
  private midBg?: GameObjects.TileSprite;
  private floorStrip?: GameObjects.TileSprite;

  constructor() {
    super("Leaderboard");
  }

  create() {
    const { width, height } = this.scale;
    const centerX = width / 2;
    const groundY = height - 80;
    this.keyboardActive = true;

    // ── Scenic Spirit Elf Forest backdrop (Hall of Heroes shrine atmosphere) ──
    this.farBg = this.add
      .tileSprite(centerX, groundY / 2, width, groundY, "bg_stage2_far")
      .setDepth(-3);
    this.midBg = this.add
      .tileSprite(centerX, groundY / 2, width, groundY, "bg_stage2_mid")
      .setDepth(-2);
    this.floorStrip = this.add
      .tileSprite(centerX, groundY - 12 + 46, width, 92, "floor_stage2")
      .setDepth(-1);

    this.add
      .rectangle(centerX, height / 2, width, height, 0x070b18, 0.7)
      .setDepth(0);

    this.cameras.main.fadeIn(220, 9, 13, 26);

    // ── Top-left back link ────────────────────────────────────────────────────
    const topBackBtn = this.add
      .text(24, 34, t("credits.back"), {
        fontFamily: "Black Ops One",
        fontSize: "15px",
        color: "#cbd5e1",
        stroke: "#090d1a",
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5)
      .setDepth(10)
      .setInteractive({ useHandCursor: true });

    topBackBtn.on("pointerover", () => topBackBtn.setColor("#ffffff"));
    topBackBtn.on("pointerout", () => topBackBtn.setColor("#cbd5e1"));
    topBackBtn.on("pointerup", () => this.goHome());

    // ── Header: Crest, Gilded Title & Flanking Star Icons ─────────────────────
    this.add
      .text(centerX, 26, t("leaderboard.crest"), {
        fontFamily: "Black Ops One",
        fontSize: "12px",
        color: "#38bdf8",
        letterSpacing: 4,
        stroke: "#060913",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(5);

    this.add
      .text(centerX, 62, t("leaderboard.title").toUpperCase(), {
        fontFamily: "Black Ops One",
        fontSize: "40px",
        color: "#fde68a",
        letterSpacing: 4,
        stroke: "#090d1a",
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setDepth(5);

    if (this.textures.exists("drop_star_blessing")) {
      const leftStar = this.add
        .image(centerX - 210, 60, "drop_star_blessing")
        .setDisplaySize(30, 30)
        .setDepth(5);
      const rightStar = this.add
        .image(centerX + 210, 60, "drop_star_blessing")
        .setDisplaySize(30, 30)
        .setDepth(5);
      this.tweens.add({
        targets: [leftStar, rightStar],
        y: 55,
        duration: 1200,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }

    // ── Framed RPG Guild Ledger Panel ─────────────────────────────────────────
    const panelY = 294;
    const panelW = 640;
    const panelH = 382;

    this.add
      .rectangle(centerX, panelY, panelW, panelH, 0x0b1124, 0.9)
      .setStrokeStyle(2, 0xfacc15, 0.85)
      .setDepth(2);

    // ── Loading state inside panel ────────────────────────────────────────────
    const loadingIcon = this.textures.exists("drop_mana_crystal")
      ? this.add
          .image(centerX, panelY - 26, "drop_mana_crystal")
          .setDisplaySize(36, 36)
          .setDepth(4)
      : undefined;

    const loadingText = this.add
      .text(centerX, panelY + 18, t("leaderboard.loading"), {
        fontFamily: "Black Ops One",
        fontSize: "16px",
        color: "#cbd5e1",
        stroke: "#090d1a",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(4);

    this.tweens.add({
      targets: loadingText,
      alpha: { from: 0.4, to: 1 },
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    if (loadingIcon) {
      this.tweens.add({
        targets: loadingIcon,
        y: panelY - 34,
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }

    // ── Bottom Back-to-Menu CTA pill ──────────────────────────────────────────
    const homeBg = this.add
      .rectangle(centerX, 524, 240, 38, 0x0f172a, 0.95)
      .setStrokeStyle(2, 0xfacc15, 0.85)
      .setDepth(4)
      .setInteractive({ useHandCursor: true });

    const homeBtn = this.add
      .text(centerX, 524, t("leaderboard.back"), {
        fontFamily: "Black Ops One",
        fontSize: "15px",
        color: "#fde68a",
        letterSpacing: 1,
      })
      .setOrigin(0.5)
      .setDepth(5);

    homeBg.on("pointerover", () => {
      homeBg.setFillStyle(0x1e293b, 1);
      homeBg.setStrokeStyle(2, 0xfef08a, 1);
      homeBtn.setColor("#ffffff");
    });
    homeBg.on("pointerout", () => {
      homeBg.setFillStyle(0x0f172a, 0.95);
      homeBg.setStrokeStyle(2, 0xfacc15, 0.85);
      homeBtn.setColor("#fde68a");
    });
    homeBg.on("pointerdown", () => homeBtn.setY(525));
    homeBg.on("pointerup", () => {
      homeBtn.setY(524);
      this.goHome();
    });

    // ── Keyboard nav (Esc / Backspace / Space / Enter go home) ────────────────
    const onKeyDown = (e: KeyboardEvent) => {
      if (!this.keyboardActive) return;

      switch (e.key) {
        case "Escape":
        case "Backspace":
        case " ":
        case "Enter":
          this.goHome();
          break;
      }
    };

    this.input.keyboard!.on("keydown", onKeyDown);
    this.events.once("shutdown", () => {
      this.input.keyboard!.off("keydown", onKeyDown);
    });

    this.addFooter(10);
    this.applyContrast(Settings.load().contrast);

    // ── Fetch top scores ──────────────────────────────────────────────────────
    fetchTopScores(MAX_ROWS)
      .then((records) => {
        if (!loadingText.active) return;
        loadingIcon?.destroy();
        loadingText.destroy();
        this.renderScores(records, centerX, panelY);
      })
      .catch((err) => {
        console.error("[leaderboard] fetch failed:", err);
        if (!loadingText.active) return;
        loadingIcon?.destroy();
        loadingText.setY(panelY);
        loadingText.setText(t("leaderboard.loadError"));
        loadingText.setColor("#fca5a5");
      });
  }

  update(_time: number, delta: number) {
    const dx = 40 * (delta / 1000);
    if (this.farBg) this.farBg.tilePositionX += dx * 0.16;
    if (this.midBg) this.midBg.tilePositionX += dx * 0.4;
    if (this.floorStrip) this.floorStrip.tilePositionX += dx;
  }

  private renderScores(
    records: LeaderboardRecord[],
    centerX: number,
    panelY: number,
  ) {
    if (records.length === 0) {
      this.add
        .text(centerX, panelY, t("leaderboard.empty"), {
          fontFamily: "Black Ops One",
          fontSize: "17px",
          color: "#94a3b8",
          stroke: "#090d1a",
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(4);
      return;
    }

    // ── Column header bar ─────────────────────────────────────────────────────
    const headerY = 124;
    const colRank = centerX - 278;
    const colName = centerX - 196;
    const colScore = centerX + 148;
    const colDuration = centerX + 278;

    this.add
      .rectangle(centerX, headerY, 616, 28, 0x1e293b, 0.92)
      .setDepth(3);

    const headerStyle = {
      fontFamily: "Black Ops One",
      fontSize: "11px",
      color: "#94a3b8",
      letterSpacing: 2,
    };

    this.add.text(colRank, headerY, "#", headerStyle).setOrigin(0, 0.5).setDepth(4);
    this.add
      .text(colName, headerY, t("leaderboard.colName"), headerStyle)
      .setOrigin(0, 0.5)
      .setDepth(4);
    this.add
      .text(colScore, headerY, t("leaderboard.colScore"), headerStyle)
      .setOrigin(1, 0.5)
      .setDepth(4);
    this.add
      .text(colDuration, headerY, t("leaderboard.colDuration"), headerStyle)
      .setOrigin(1, 0.5)
      .setDepth(4);

    // ── Medal accents & rows ──────────────────────────────────────────────────
    const topColors = [
      { rank: "#fde047", fill: 0xfacc15, alpha: 0.13, accent: 0xfacc15 },
      { rank: "#e2e8f0", fill: 0xe2e8f0, alpha: 0.09, accent: 0xcbd5e1 },
      { rank: "#fb923c", fill: 0xfb923c, alpha: 0.1, accent: 0xf97316 },
    ];

    records.forEach((record, i) => {
      const y = ROW_START_Y + i * ROW_HEIGHT;
      const medal = topColors[i];

      if (medal) {
        this.add
          .rectangle(centerX, y, 616, ROW_HEIGHT - 4, medal.fill, medal.alpha)
          .setDepth(3);
        this.add
          .rectangle(centerX - 306, y, 4, ROW_HEIGHT - 4, medal.accent, 0.95)
          .setDepth(3.5);
      } else if (i % 2 === 0) {
        this.add
          .rectangle(centerX, y, 616, ROW_HEIGHT - 4, 0x1e293b, 0.35)
          .setDepth(3);
      }

      const rankLabel = medal ? `★ ${i + 1}` : `${i + 1}`;
      const rankColor = medal ? medal.rank : "#94a3b8";
      const nameColor = medal ? "#ffffff" : "#cbd5e1";
      const scoreColor = medal ? medal.rank : "#e2e8f0";

      this.add
        .text(colRank, y, rankLabel, {
          fontFamily: "Black Ops One",
          fontSize: "15px",
          color: rankColor,
          stroke: "#090d1a",
          strokeThickness: 3,
        })
        .setOrigin(0, 0.5)
        .setDepth(4);

      this.add
        .text(colName, y, this.truncateName(record.name), {
          fontFamily: "Black Ops One",
          fontSize: "15px",
          color: nameColor,
          stroke: "#090d1a",
          strokeThickness: 3,
        })
        .setOrigin(0, 0.5)
        .setDepth(4);

      this.add
        .text(colScore, y, String(record.score), {
          fontFamily: "Black Ops One",
          fontSize: "16px",
          color: scoreColor,
          stroke: "#090d1a",
          strokeThickness: 3,
        })
        .setOrigin(1, 0.5)
        .setDepth(4);

      this.add
        .text(colDuration, y, this.formatDuration(record.duration), {
          fontFamily: "Black Ops One",
          fontSize: "14px",
          color: "#94a3b8",
        })
        .setOrigin(1, 0.5)
        .setDepth(4);
    });
  }

  private truncateName(name: string): string {
    if (!name) return "???";
    return name.length > 16 ? `${name.slice(0, 16)}…` : name;
  }

  private formatDuration(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  private goHome() {
    this.scene.start("Menu");
  }
}
