import {
  GameObjects,
  Input,
  Math as PhaserMath,
  Physics,
  Time,
  type Types,
} from "phaser";
import { playBgm, preloadStageBgmsInBackground } from "../audio/bgmManager";
import { playSynthSfx } from "../audio/synthSfx";
import {
  ensureHeroAnimations,
  getHeroDef,
  type HeroDef,
} from "../data/heroes";
import {
  ensureStageAndVfxAnimations,
  getStageIndexForScore,
  STAGES,
  type EnemyTierConfig,
  type StageDef,
} from "../data/stages";
import { t } from "../i18n";
import Settings from "../settings";
import { BaseScene } from "./BaseScene";

const GROUND_Y_OFFSET = 80; // floor top rim sits at height - 80 = 520
const GROUND_WALK_OFFSET = 6; // walkable surface center sits at groundY + 6 = 526
const PLAYER_X_OFFSET = 126;
const PLAYER_FRAME_SIZE = 80;
const PLAYER_FEET_Y = 78;
const PLAYER_SCALE = 92 / 64; // 1.4375 -> preserves exact on-screen hero height
const PLAYER_DISPLAY_SIZE = PLAYER_FRAME_SIZE * PLAYER_SCALE; // 115
const PLAYER_FEET_OFFSET = (PLAYER_FEET_Y - PLAYER_FRAME_SIZE / 2) * PLAYER_SCALE;
const PLAYER_BODY_Y_OFFSET = 12; // hero torso center sits 12px below 80x80 frame midpoint
const GRAVITY = 1850;
const JUMP_VELOCITY = -730;
const JUMP2_VELOCITY = -610;
const SCROLL_SPEED_INITIAL = 370;
const SCROLL_ACCELERATION = 6;
const MAX_BASE_SCROLL_SPEED = 660;

const OBSTACLE_INTERVAL_MIN = 980;
const OBSTACLE_INTERVAL_MAX = 2100;
const OBSTACLE_INTERVAL_MIN_FLOOR = 480;
const OBSTACLE_INTERVAL_MAX_FLOOR = 980;
const DIFFICULTY_SCORE_SCALE = 5500;

const DEFAULT_LIVES = 3;
const MAX_LIVES = 5;

const SLASH_COOLDOWN_MS = 350;
const WAVE_COOLDOWN_MS = 4000;
const WAVE_PROJECTILE_SPEED = 590;
const NOVA_PASSIVE_RATE = 3.0; // charge/sec passively

const DROP_INTERVAL_MIN = 5500;
const DROP_INTERVAL_MAX = 9200;

type DropKind =
  | "heart"
  | "aegis"
  | "star"
  | "mana"
  | "wind"
  | "chrono"
  | "coin";

type ThreatSprite = Physics.Arcade.Sprite & {
  __isObstacle?: boolean;
  __hp?: number;
  __maxHp?: number;
  __scoreValue?: number;
  __speedMult?: number;
  __baseY?: number;
  __bobAmp?: number;
  __bobPhase?: number;
  __shadow?: GameObjects.Ellipse;
  __hpBg?: GameObjects.Rectangle;
  __hpFill?: GameObjects.Rectangle;
};

type PropSprite = GameObjects.Image & {
  __shadow?: GameObjects.Ellipse;
};

type DropSprite = Physics.Arcade.Sprite & {
  __kind?: DropKind;
  __baseY?: number;
  __phase?: number;
  __shadow?: GameObjects.Ellipse;
};

type WaveSprite = Physics.Arcade.Sprite & {
  __hitSet?: Set<ThreatSprite>;
};

export default class GameScene extends BaseScene {
  private hero!: HeroDef;
  private player!: Types.Physics.Arcade.SpriteWithDynamicBody;
  private playerShadow!: GameObjects.Ellipse;
  private groundBody!: GameObjects.Rectangle;

  private farPrimary!: GameObjects.TileSprite;
  private farFade!: GameObjects.TileSprite;
  private midPrimary!: GameObjects.TileSprite;
  private midFade!: GameObjects.TileSprite;
  private floorPrimary!: GameObjects.TileSprite;
  private floorFade!: GameObjects.TileSprite;
  private mistRect!: GameObjects.Rectangle;

  private threats!: Physics.Arcade.Group;
  private propsGroup!: GameObjects.Group;
  private dropsGroup!: Physics.Arcade.Group;
  private wavesGroup!: Physics.Arcade.Group;

  private aegisOverlay!: GameObjects.Sprite;
  private starOverlay!: GameObjects.Sprite;

  // HUD elements
  private heartIcons: GameObjects.Image[] = [];
  private stageBadgeText!: GameObjects.Text;
  private buffStatusText!: GameObjects.Text;
  private scoreText!: GameObjects.Text;
  private multiText!: GameObjects.Text;
  private waveCooldownMask!: GameObjects.Rectangle;
  private waveCooldownText!: GameObjects.Text;
  private novaBarFill!: GameObjects.Rectangle;
  private novaStatusText!: GameObjects.Text;
  private slashBtnRect!: GameObjects.Rectangle;
  private waveBtnRect!: GameObjects.Rectangle;
  private novaBtnRect!: GameObjects.Rectangle;
  private pauseOverlayGroup: GameObjects.GameObject[] = [];

  // Run state
  private groundY = 520;
  private scrollSpeed = SCROLL_SPEED_INITIAL;
  private score = 0;
  private elapsedMs = 0;
  private currentStageIndex = 0;
  private lives = DEFAULT_LIVES;
  private isGameOver = false;
  private isPaused = false;
  private gameOverTransitioned = false;
  private isOnGround = true;
  private jumpCount = 0;

  // Combat & Buff timers (tracked in elapsedMs so pause & chrono behave cleanly)
  private slashCooldownEnd = 0;
  private waveCooldownEnd = 0;
  private novaCharge = 0;
  private actionLockUntil = 0;
  private hurtLockUntil = 0;
  private landingUntil = 0;
  private invulnUntil = 0;
  private aegisActive = false;
  private starUntil = 0;
  private windUntil = 0;
  private chronoUntil = 0;

  private threatTimer?: Time.TimerEvent;
  private propTimer?: Time.TimerEvent;
  private dropTimer?: Time.TimerEvent;

  constructor() {
    super("Game");
  }

  create() {
    const { width, height } = this.scale;
    const data = (this.scene.settings.data ?? {}) as { hero?: string };
    const settings = Settings.load();
    this.hero = getHeroDef(data.hero ?? settings.selectedHero);

    // Reset all per-run state cleanly (Phaser reuses scene instances across visits)
    this.groundY = height - GROUND_Y_OFFSET;
    this.scrollSpeed = SCROLL_SPEED_INITIAL;
    this.score = 0;
    this.elapsedMs = 0;
    this.currentStageIndex = 0;
    this.lives = DEFAULT_LIVES;
    this.isGameOver = false;
    this.isPaused = false;
    this.gameOverTransitioned = false;
    this.isOnGround = true;
    this.jumpCount = 0;

    this.slashCooldownEnd = 0;
    this.waveCooldownEnd = 0;
    this.novaCharge = 25;
    this.actionLockUntil = 0;
    this.hurtLockUntil = 0;
    this.landingUntil = 0;
    this.invulnUntil = 0;
    this.aegisActive = false;
    this.starUntil = 0;
    this.windUntil = 0;
    this.chronoUntil = 0;
    this.heartIcons = [];
    this.pauseOverlayGroup = [];

    this.physics.world.resume();
    this.input.mouse?.disableContextMenu();

    ensureHeroAnimations(this);
    ensureStageAndVfxAnimations(this);

    this.buildStageLayers(width);
    this.buildGroundCollider(width);
    this.buildPlayer();
    this.buildGroups();
    this.buildHud(width, height);
    this.setupInput();

    this.showStageBanner(STAGES[0]);
    playBgm(this, STAGES[0].bgm, 700);
    preloadStageBgmsInBackground(this);
    this.scheduleThreat();
    this.scheduleProp();
    this.scheduleDrop();

    this.applyContrast(settings.contrast);
  }

  update(_time: number, delta: number) {
    if (this.isGameOver || this.isPaused) return;

    const dtSec = window.Math.min(delta, 50) / 1000;
    const isChrono = this.chronoUntil > this.elapsedMs;
    const worldScale = isChrono ? 0.65 : 1.0;

    this.elapsedMs += dtSec * 1000;

    const stage = STAGES[this.currentStageIndex];
    const targetCap = MAX_BASE_SCROLL_SPEED + stage.speedBonus;
    this.scrollSpeed = window.Math.min(
      targetCap,
      this.scrollSpeed + SCROLL_ACCELERATION * dtSec,
    );

    const dx = this.scrollSpeed * worldScale * dtSec;

    // 1. Parallax backgrounds & 1.0x flattened floors
    this.farPrimary.tilePositionX += dx * 0.16;
    this.farFade.tilePositionX += dx * 0.16;
    this.midPrimary.tilePositionX += dx * 0.4;
    this.midFade.tilePositionX += dx * 0.4;
    this.floorPrimary.tilePositionX += dx;
    this.floorFade.tilePositionX += dx;

    // 2. Props locked strictly at 1.0x floor speed
    this.propsGroup.getChildren().forEach((obj) => {
      const prop = obj as PropSprite;
      prop.x -= dx;
      if (prop.__shadow) {
        prop.__shadow.x = prop.x;
      }
      if (prop.x < -prop.displayWidth) {
        prop.__shadow?.destroy();
        prop.destroy();
      }
    });

    // 3. Enemies & indestructible obstacles
    this.threats.getChildren().forEach((obj) => {
      const threat = obj as ThreatSprite;
      const mult = threat.__speedMult ?? 1.0;
      threat.x -= dx * mult;

      if (threat.__bobAmp && threat.__bobAmp > 0 && threat.__baseY !== undefined) {
        const phase = (threat.__bobPhase ?? 0) + this.elapsedMs * 0.0045;
        threat.y = threat.__baseY + window.Math.sin(phase) * threat.__bobAmp;
      }

      if (threat.__shadow) {
        threat.__shadow.x = threat.x;
      }
      if (threat.__hpBg && threat.__hpFill) {
        threat.__hpBg.setPosition(threat.x, threat.y - threat.displayHeight * 0.52);
        threat.__hpFill.setPosition(
          threat.x - 18,
          threat.y - threat.displayHeight * 0.52,
        );
      }

      if (threat.x < -threat.displayWidth) {
        this.destroyThreatExtras(threat);
        threat.destroy();
      }
    });

    // 4. Mid-game drops (1.0x floor speed + gentle vertical bob)
    this.dropsGroup.getChildren().forEach((obj) => {
      const drop = obj as DropSprite;
      drop.x -= dx;
      if (drop.__baseY !== undefined) {
        const p = (drop.__phase ?? 0) + this.elapsedMs * 0.005;
        drop.y = drop.__baseY + window.Math.sin(p) * 7;
      }
      if (drop.__shadow) {
        drop.__shadow.x = drop.x;
      }
      if (drop.x < -64) {
        drop.__shadow?.destroy();
        drop.destroy();
      }
    });

    // 5. Crescent Wave projectiles (+X piercing)
    this.wavesGroup.getChildren().forEach((obj) => {
      const wave = obj as WaveSprite;
      if (wave.x > this.scale.width + 80) {
        wave.destroy();
      }
    });

    // 6. Player landing edge detection & velocity-driven animations
    const onGround =
      (this.player.body.blocked.down || this.player.body.touching.down) &&
      this.player.body.velocity.y >= 0;

    if (onGround && !this.isOnGround) {
      this.jumpCount = 0;
      this.landingUntil = this.elapsedMs + 130;
      playSynthSfx("land");
    }
    this.isOnGround = onGround;

    this.updatePlayerAnimation(onGround);
    this.updatePlayerShadowsAndAuras();

    // 7. Score (keeps full un-slowed pace even under Chrono!) + Stage transitions
    const scoreMult = this.windUntil > this.elapsedMs ? 2 : 1;
    const baseScoreDx = this.scrollSpeed * dtSec;
    this.score += (baseScoreDx / 10) * scoreMult;
    this.scoreText.setText(`${PhaserMath.FloorTo(this.score)}`);

    const nextStageIdx = getStageIndexForScore(this.score);
    if (nextStageIdx > this.currentStageIndex) {
      this.transitionToStage(nextStageIdx);
    }

    // 8. Passive Overdrive Nova charge + live HUD refresh
    if (this.novaCharge < 100) {
      this.novaCharge = window.Math.min(
        100,
        this.novaCharge + NOVA_PASSIVE_RATE * dtSec,
      );
    }
    this.refreshSkillAndBuffHud();
  }

  private buildStageLayers(width: number) {
    const initial = STAGES[0];
    const cx = width / 2;
    const skyH = this.groundY; // 520

    this.farPrimary = this.add
      .tileSprite(cx, skyH / 2, width, skyH, initial.farBg)
      .setDepth(-5);
    this.farFade = this.add
      .tileSprite(cx, skyH / 2, width, skyH, initial.farBg)
      .setDepth(-4.9)
      .setAlpha(0);

    this.midPrimary = this.add
      .tileSprite(cx, skyH / 2, width, skyH, initial.midBg)
      .setDepth(-3);
    this.midFade = this.add
      .tileSprite(cx, skyH / 2, width, skyH, initial.midBg)
      .setDepth(-2.9)
      .setAlpha(0);

    // Subtle atmospheric horizon band so foreground props & floor settle smoothly
    this.mistRect = this.add
      .rectangle(cx, this.groundY - 18, width, 42, initial.mistColor, initial.mistAlpha)
      .setDepth(-1);

    // Flattened 256x92 floor strip: top 12px rim above groundY, 80px solid earth filling 520..600
    const floorCenterY = this.groundY - 12 + 46;
    this.floorPrimary = this.add
      .tileSprite(cx, floorCenterY, width, 92, initial.floor)
      .setDepth(1);
    this.floorFade = this.add
      .tileSprite(cx, floorCenterY, width, 92, initial.floor)
      .setDepth(1.05)
      .setAlpha(0);
  }

  private buildGroundCollider(width: number) {
    // Solid collider top sits at groundY + GROUND_WALK_OFFSET (526) — dead center of the walkable road band
    this.groundBody = this.add
      .rectangle(
        width / 2,
        this.groundY + GROUND_WALK_OFFSET + 20,
        width * 2,
        40,
        0x000000,
        0,
      )
      .setDepth(-10);
    this.physics.add.existing(this.groundBody, true);
  }

  private buildPlayer() {
    const scale = PLAYER_SCALE;
    const spawnY = this.groundY + GROUND_WALK_OFFSET - PLAYER_FEET_OFFSET;
    const bodyY = spawnY + PLAYER_BODY_Y_OFFSET;

    this.playerShadow = this.add
      .ellipse(
        PLAYER_X_OFFSET,
        this.groundY + GROUND_WALK_OFFSET + 1,
        44,
        11,
        0x080a12,
        0.48,
      )
      .setDepth(1.6);

    this.player = this.physics.add.sprite(
      PLAYER_X_OFFSET,
      spawnY,
      this.hero.texture,
      0,
    );
    this.player.setDisplaySize(PLAYER_DISPLAY_SIZE, PLAYER_DISPLAY_SIZE);
    this.player.setGravityY(GRAVITY);
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(3);

    // Resize physics body in unscaled 80x80 texture space so bottom aligns to feet at y_tex = 78
    const unscaledW = 34 / scale;
    const unscaledH = 56 / scale;
    this.player.body.setSize(unscaledW, unscaledH);
    this.player.body.setOffset(
      (PLAYER_FRAME_SIZE - unscaledW) / 2,
      PLAYER_FEET_Y - unscaledH,
    );

    this.player.play(`${this.hero.id}_run`);

    this.physics.add.collider(this.player, this.groundBody);

    // Barrier & Star aura VFX sprites attached seamlessly around player torso
    this.aegisOverlay = this.add
      .sprite(PLAYER_X_OFFSET, bodyY, "vfx_aegis_ring", 0)
      .setDisplaySize(116, 116)
      .setDepth(3.5)
      .setVisible(false);

    this.starOverlay = this.add
      .sprite(PLAYER_X_OFFSET, bodyY, "vfx_nova_aura", 0)
      .setDisplaySize(124, 124)
      .setDepth(3.6)
      .setVisible(false);
  }

  private buildGroups() {
    this.propsGroup = this.add.group();
    this.threats = this.physics.add.group({ classType: Physics.Arcade.Sprite });
    this.dropsGroup = this.physics.add.group({ classType: Physics.Arcade.Sprite });
    this.wavesGroup = this.physics.add.group({ classType: Physics.Arcade.Sprite });

    this.physics.add.overlap(this.player, this.threats, (_p, obj) => {
      this.handleThreatOverlap(obj as ThreatSprite);
    });

    this.physics.add.overlap(this.player, this.dropsGroup, (_p, obj) => {
      this.collectDrop(obj as DropSprite);
    });

    this.physics.add.overlap(this.wavesGroup, this.threats, (wObj, tObj) => {
      this.handleWaveHitThreat(wObj as WaveSprite, tObj as ThreatSprite);
    });
  }

  private buildHud(width: number, height: number) {
    // ── Top-left: Lives (max 5 hearts) + Stage badge + Buff line ──────────────
    for (let i = 0; i < MAX_LIVES; i++) {
      const heart = this.add
        .image(28 + i * 32, 26, i < this.lives ? "hud_heart_full" : "hud_heart_empty")
        .setDisplaySize(28, 28)
        .setDepth(12);
      this.heartIcons.push(heart);
    }

    const initStage = STAGES[0];
    this.stageBadgeText = this.add
      .text(
        18,
        50,
        `${t("hud.stagePrefix")} ${initStage.index} · ${t(initStage.nameKey)}`,
        {
          fontSize: "13px",
          color: "#e2e8f0",
          fontFamily: "Black Ops One",
          stroke: "#090d16",
          strokeThickness: 4,
        },
      )
      .setOrigin(0, 0)
      .setDepth(12);

    this.buffStatusText = this.add
      .text(18, 70, "", {
        fontSize: "12px",
        color: "#fde047",
        fontFamily: "Black Ops One",
        stroke: "#090d16",
        strokeThickness: 3,
      })
      .setOrigin(0, 0)
      .setDepth(12);

    // ── Top-right: Score + Multiplier + Pause button ──────────────────────────
    this.scoreText = this.add
      .text(width - 66, 18, "0", {
        fontSize: "30px",
        color: "#ffffff",
        fontFamily: "Black Ops One",
        stroke: "#090d16",
        strokeThickness: 5,
      })
      .setOrigin(1, 0)
      .setDepth(12);

    this.multiText = this.add
      .text(width - 66, 52, "2x", {
        fontSize: "14px",
        color: "#4ade80",
        fontFamily: "Black Ops One",
        stroke: "#090d16",
        strokeThickness: 3,
      })
      .setOrigin(1, 0)
      .setDepth(12)
      .setVisible(false);

    const pauseBg = this.add
      .rectangle(width - 34, 34, 36, 36, 0x0f172a, 0.85)
      .setStrokeStyle(2, 0x475569)
      .setDepth(12)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(width - 34, 34, "||", {
        fontSize: "15px",
        color: "#ffffff",
        fontFamily: "Black Ops One",
      })
      .setOrigin(0.5)
      .setDepth(13);

    pauseBg.on("pointerover", () => pauseBg.setStrokeStyle(2, 0xf26500));
    pauseBg.on("pointerout", () => pauseBg.setStrokeStyle(2, 0x475569));
    pauseBg.on("pointerup", () => this.togglePause());

    // ── Bottom-right skill tray (sits cleanly inside 80px solid floor band) ──
    const btnY = height - 42; // 558
    const xs = [width - 178, width - 110, width - 42];

    // 1. Melee Slash [J]
    this.slashBtnRect = this.add
      .rectangle(xs[0], btnY, 54, 54, 0x0f172a, 0.88)
      .setStrokeStyle(2, this.hero.accentHex)
      .setDepth(12)
      .setInteractive({ useHandCursor: true });
    this.add.image(xs[0], btnY - 3, "hud_skill_slash").setDisplaySize(38, 38).setDepth(13);
    this.add
      .text(xs[0], btnY + 19, "[J]", {
        fontSize: "10px",
        color: "#cbd5e1",
        fontFamily: "Black Ops One",
      })
      .setOrigin(0.5)
      .setDepth(14);
    this.slashBtnRect.on("pointerdown", () => this.trySlash());

    // 2. Crescent Wave [K]
    this.waveBtnRect = this.add
      .rectangle(xs[1], btnY, 54, 54, 0x0f172a, 0.88)
      .setStrokeStyle(2, 0x38bdf8)
      .setDepth(12)
      .setInteractive({ useHandCursor: true });
    this.add.image(xs[1], btnY - 3, "hud_skill_wave").setDisplaySize(38, 38).setDepth(13);
    this.waveCooldownMask = this.add
      .rectangle(xs[1], btnY + 27, 50, 0, 0x020617, 0.72)
      .setOrigin(0.5, 1)
      .setDepth(13.5);
    this.waveCooldownText = this.add
      .text(xs[1], btnY - 4, "", {
        fontSize: "14px",
        color: "#ffffff",
        fontFamily: "Black Ops One",
        stroke: "#020617",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(14);
    this.add
      .text(xs[1], btnY + 19, "[K]", {
        fontSize: "10px",
        color: "#cbd5e1",
        fontFamily: "Black Ops One",
      })
      .setOrigin(0.5)
      .setDepth(14);
    this.waveBtnRect.on("pointerdown", () => this.tryWave());

    // 3. Overdrive Nova [L]
    this.novaBtnRect = this.add
      .rectangle(xs[2], btnY, 54, 54, 0x0f172a, 0.88)
      .setStrokeStyle(2, 0x64748b)
      .setDepth(12)
      .setInteractive({ useHandCursor: true });
    this.add.image(xs[2], btnY - 4, "hud_skill_nova").setDisplaySize(36, 36).setDepth(13);
    this.add
      .rectangle(xs[2] - 22, btnY + 20, 44, 5, 0x1e293b)
      .setOrigin(0, 0.5)
      .setDepth(13.5);
    this.novaBarFill = this.add
      .rectangle(xs[2] - 22, btnY + 20, 11, 5, 0xfacc15)
      .setOrigin(0, 0.5)
      .setDepth(14);
    this.novaStatusText = this.add
      .text(xs[2], btnY + 11, "25%", {
        fontSize: "9px",
        color: "#fde047",
        fontFamily: "Black Ops One",
        stroke: "#020617",
        strokeThickness: 2,
      })
      .setOrigin(0.5)
      .setDepth(14);
    this.novaBtnRect.on("pointerdown", () => this.tryNova());

    // Hero badge bottom-left above footer margin
    this.add
      .text(18, height - 24, `${t(this.hero.nameKey)} · ${t(this.hero.titleKey)}`, {
        fontSize: "12px",
        color: this.hero.accentColor,
        fontFamily: "Black Ops One",
        stroke: "#090d16",
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5)
      .setDepth(12);
  }

  private refreshHeartsHud() {
    for (let i = 0; i < MAX_LIVES; i++) {
      const icon = this.heartIcons[i];
      if (!icon) continue;
      icon.setTexture(i < this.lives ? "hud_heart_full" : "hud_heart_empty");
    }
  }

  private refreshSkillAndBuffHud() {
    // Slash feedback
    const slashReady = this.elapsedMs >= this.slashCooldownEnd;
    this.slashBtnRect.setAlpha(slashReady ? 1 : 0.55);

    // Crescent Wave cooldown bar
    const waveRem = window.Math.max(0, this.waveCooldownEnd - this.elapsedMs);
    if (waveRem > 0) {
      const ratio = PhaserMath.Clamp(waveRem / WAVE_COOLDOWN_MS, 0, 1);
      this.waveCooldownMask.height = 50 * ratio;
      this.waveCooldownText.setText(`${(waveRem / 1000).toFixed(1)}`);
      this.waveBtnRect.setStrokeStyle(2, 0x475569);
    } else {
      this.waveCooldownMask.height = 0;
      this.waveCooldownText.setText("");
      this.waveBtnRect.setStrokeStyle(2, 0x38bdf8);
    }

    // Overdrive Nova gauge
    const pct = PhaserMath.Clamp(this.novaCharge / 100, 0, 1);
    this.novaBarFill.width = 44 * pct;
    const novaReady = this.novaCharge >= 100;
    this.novaBarFill.setFillStyle(novaReady ? 0x4ade80 : 0xfacc15);
    this.novaBtnRect.setStrokeStyle(2, novaReady ? 0xfacc15 : 0x475569);
    this.novaStatusText.setText(novaReady ? `${t("hud.ready")} [L]` : `${window.Math.floor(this.novaCharge)}%`);
    this.novaStatusText.setColor(novaReady ? "#4ade80" : "#fde047");

    // Buff pills
    const buffs: string[] = [];
    if (this.aegisActive) buffs.push("AEGIS");
    const starSec = (this.starUntil - this.elapsedMs) / 1000;
    if (starSec > 0) buffs.push(`STAR ${starSec.toFixed(1)}s`);
    const windSec = (this.windUntil - this.elapsedMs) / 1000;
    if (windSec > 0) buffs.push(`WIND 2x ${windSec.toFixed(1)}s`);
    const chronoSec = (this.chronoUntil - this.elapsedMs) / 1000;
    if (chronoSec > 0) buffs.push(`SLOW ${chronoSec.toFixed(1)}s`);

    this.buffStatusText.setText(buffs.join("  ·  "));
    this.multiText.setVisible(windSec > 0);
  }

  private transitionToStage(newIndex: number) {
    this.currentStageIndex = newIndex;
    const nextStage = STAGES[newIndex];

    this.stageBadgeText.setText(
      `${t("hud.stagePrefix")} ${nextStage.index} · ${t(nextStage.nameKey)}`,
    );

    // Prepare fade layers with next biome and crossfade cleanly over 1.2s
    this.farFade.setTexture(nextStage.farBg).setAlpha(0);
    this.midFade.setTexture(nextStage.midBg).setAlpha(0);
    this.floorFade.setTexture(nextStage.floor).setAlpha(0);

    this.tweens.add({
      targets: [this.farFade, this.midFade, this.floorFade],
      alpha: 1,
      duration: 1200,
      ease: "Sine.easeInOut",
      onComplete: () => {
        if (!this.scene.isActive()) return;
        this.farPrimary.setTexture(nextStage.farBg);
        this.midPrimary.setTexture(nextStage.midBg);
        this.floorPrimary.setTexture(nextStage.floor);
        this.farFade.setAlpha(0);
        this.midFade.setAlpha(0);
        this.floorFade.setAlpha(0);
      },
    });

    this.mistRect.setFillStyle(nextStage.mistColor, nextStage.mistAlpha);
    playSynthSfx("stageUp");
    playBgm(this, nextStage.bgm, 1200);
    this.showStageBanner(nextStage);
  }

  private showStageBanner(stage: StageDef) {
    const cx = this.scale.width / 2;
    const banner = this.add
      .text(cx, 126, `${t("stage.banner")} ${stage.index} — ${t(stage.nameKey)}`, {
        fontSize: "24px",
        color: "#fde68a",
        fontFamily: "Black Ops One",
        stroke: "#090d16",
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(15)
      .setAlpha(0);

    this.tweens.add({
      targets: banner,
      alpha: 1,
      y: 114,
      duration: 320,
      ease: "Back.easeOut",
      onComplete: () => {
        this.time.delayedCall(1500, () => {
          if (!banner.active) return;
          this.tweens.add({
            targets: banner,
            alpha: 0,
            y: 98,
            duration: 380,
            onComplete: () => banner.destroy(),
          });
        });
      },
    });
  }

  private showFloatingToast(x: number, y: number, label: string, color: string) {
    const toast = this.add
      .text(x, y, label, {
        fontSize: "14px",
        color,
        fontFamily: "Black Ops One",
        stroke: "#090d16",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(14);

    this.tweens.add({
      targets: toast,
      y: y - 42,
      alpha: 0,
      duration: 850,
      ease: "Cubic.easeOut",
      onComplete: () => toast.destroy(),
    });
  }

  private updatePlayerAnimation(onGround: boolean) {
    if (this.elapsedMs < this.hurtLockUntil) return;
    if (this.elapsedMs < this.actionLockUntil) return;

    const currentKey = this.player.anims.currentAnim?.key;
    const prefix = this.hero.id;

    if (!onGround) {
      const vy = this.player.body.velocity.y;
      if (vy < -280) {
        if (currentKey !== `${prefix}_jump_start` && currentKey !== `${prefix}_jump_rise`) {
          this.player.play(`${prefix}_jump_start`);
        }
      } else if (vy <= 30) {
        if (currentKey !== `${prefix}_jump_rise`) {
          this.player.play(`${prefix}_jump_rise`);
        }
      } else {
        if (currentKey !== `${prefix}_fall`) {
          this.player.play(`${prefix}_fall`);
        }
      }
      return;
    }

    if (this.elapsedMs < this.landingUntil) {
      if (currentKey !== `${prefix}_land`) {
        this.player.play(`${prefix}_land`);
      }
      return;
    }

    if (currentKey !== `${prefix}_run`) {
      this.player.play(`${prefix}_run`);
    }
  }

  private updatePlayerShadowsAndAuras() {
    // Dynamic ground contact shadow shrinks/fades with player altitude
    const groundRestY = this.groundY + GROUND_WALK_OFFSET - PLAYER_FEET_OFFSET;
    const heightAbove = window.Math.max(0, groundRestY - this.player.y);
    const sRatio = PhaserMath.Clamp(1 - heightAbove / 280, 0.35, 1);
    this.playerShadow.setPosition(this.player.x, this.groundY + GROUND_WALK_OFFSET + 1);
    this.playerShadow.setScale(sRatio, sRatio);
    this.playerShadow.setAlpha(0.48 * sRatio);

    // Invulnerability blink
    if (this.elapsedMs < this.invulnUntil && this.starUntil <= this.elapsedMs) {
      const blink = window.Math.floor(this.elapsedMs / 80) % 2 === 0;
      this.player.setAlpha(blink ? 0.45 : 1);
    } else {
      this.player.setAlpha(1);
    }

    // Active barrier / star aura loops centered on hero torso
    const bodyY = this.player.y + PLAYER_BODY_Y_OFFSET;
    this.aegisOverlay.setPosition(this.player.x, bodyY);
    if (this.aegisActive) {
      if (!this.aegisOverlay.visible) {
        this.aegisOverlay.setVisible(true).play("vfx_aegis_ring");
      }
    } else if (this.aegisOverlay.visible) {
      this.aegisOverlay.stop().setVisible(false);
    }

    this.starOverlay.setPosition(this.player.x, bodyY);
    if (this.starUntil > this.elapsedMs) {
      if (!this.starOverlay.visible) {
        this.starOverlay.setVisible(true).play("vfx_nova_aura");
      }
    } else if (this.starOverlay.visible) {
      this.starOverlay.stop().setVisible(false);
    }
  }

  // ── Spawners ─────────────────────────────────────────────────────────────────

  private scheduleThreat() {
    const progress = PhaserMath.Clamp(this.score / DIFFICULTY_SCORE_SCALE, 0, 1);
    const minMs = PhaserMath.Linear(
      OBSTACLE_INTERVAL_MIN,
      OBSTACLE_INTERVAL_MIN_FLOOR,
      progress,
    );
    const maxMs = PhaserMath.Linear(
      OBSTACLE_INTERVAL_MAX,
      OBSTACLE_INTERVAL_MAX_FLOOR,
      progress,
    );
    const chronoBoost = this.chronoUntil > this.elapsedMs ? 1.35 : 1.0;
    const delay = PhaserMath.Between(minMs, maxMs) * chronoBoost;

    this.threatTimer = this.time.delayedCall(delay, () => {
      if (this.isGameOver) return;
      if (!this.isPaused) this.spawnThreat();
      this.scheduleThreat();
    });
  }

  private spawnThreat() {
    const stage = STAGES[this.currentStageIndex];
    const roll = window.Math.random();

    if (roll < 0.22) {
      this.spawnStageObstacle(stage);
    } else if (roll < 0.58) {
      this.spawnEnemy(stage, stage.groundEnemy, true);
    } else if (roll < 0.82) {
      this.spawnEnemy(stage, stage.midEnemy, false);
    } else {
      this.spawnEnemy(stage, stage.highEnemy, false);
    }
  }

  private spawnStageObstacle(stage: StageDef) {
    const obsCfg = stage.obstacle;
    const scale = obsCfg.displaySize / 64;
    const spawnX = this.scale.width + obsCfg.displaySize;
    const spawnY =
      this.groundY + obsCfg.groundOffsetY - (obsCfg.baseTexY - 32) * scale;

    const obs = this.threats.create(
      spawnX,
      spawnY,
      obsCfg.texture,
    ) as ThreatSprite;
    obs.setImmovable(true);
    obs.setDepth(2.4);
    obs.setDisplaySize(obsCfg.displaySize, obsCfg.displaySize);
    obs.setTint(stage.tintColor);

    if (obs.body) {
      const body = obs.body as Physics.Arcade.Body;
      body.allowGravity = false;
      const uw = obsCfg.hitboxW / obs.scaleX;
      const uh = obsCfg.hitboxH / obs.scaleY;
      body.setSize(uw, uh);
      body.setOffset((64 - uw) / 2, obsCfg.baseTexY - uh);
    }

    obs.__isObstacle = true;
    obs.__hp = 999;
    obs.__maxHp = 999;
    obs.__speedMult = 1.0; // strictly locked to floor!
    obs.__shadow = this.add
      .ellipse(
        spawnX,
        this.groundY + obsCfg.groundOffsetY + 1,
        obsCfg.shadowW,
        obsCfg.shadowH,
        0x080a12,
        obsCfg.shadowAlpha,
      )
      .setDepth(1.5);
  }

  private spawnEnemy(
    stage: StageDef,
    cfg: EnemyTierConfig,
    isGrounded: boolean,
  ) {
    const scale = cfg.displaySize / 64;
    const spawnX = this.scale.width + cfg.displaySize;
    const spawnY = isGrounded
      ? this.groundY + GROUND_WALK_OFFSET - 30 * scale
      : this.groundY - cfg.yOffset;

    const enemy = this.threats.create(
      spawnX,
      spawnY,
      cfg.texture,
      0,
    ) as ThreatSprite;
    enemy.setImmovable(true);
    enemy.setDepth(2.6);
    enemy.setDisplaySize(cfg.displaySize, cfg.displaySize);
    enemy.setTint(stage.tintColor);

    if (enemy.body) {
      const body = enemy.body as Physics.Arcade.Body;
      body.allowGravity = false;
      const uw = cfg.hitboxW / enemy.scaleX;
      const uh = cfg.hitboxH / enemy.scaleY;
      body.setSize(uw, uh);
      body.setOffset(
        (64 - uw) / 2,
        isGrounded ? 62 - uh : (64 - uh) / 2,
      );
    }

    enemy.__isObstacle = false;
    enemy.__hp = cfg.hp;
    enemy.__maxHp = cfg.hp;
    enemy.__scoreValue = cfg.score;
    enemy.__speedMult = cfg.speedMult;
    enemy.__baseY = spawnY;
    enemy.__bobAmp = cfg.bobAmp;
    enemy.__bobPhase = window.Math.random() * 6.28;
    enemy.__shadow = this.add
      .ellipse(
        spawnX,
        this.groundY + GROUND_WALK_OFFSET + 1,
        isGrounded ? 42 : 28,
        isGrounded ? 10 : 7,
        0x080a12,
        isGrounded ? 0.44 : 0.2,
      )
      .setDepth(1.5);

    if (cfg.hp > 1) {
      enemy.__hpBg = this.add
        .rectangle(spawnX, spawnY - cfg.displaySize * 0.52, 38, 6, 0x0f172a, 0.9)
        .setDepth(5);
      enemy.__hpFill = this.add
        .rectangle(spawnX - 18, spawnY - cfg.displaySize * 0.52, 36, 4, 0xf87171, 1)
        .setOrigin(0, 0.5)
        .setDepth(5.1);
    }

    if (this.anims.exists(cfg.animKey)) {
      enemy.play(cfg.animKey);
    }
  }

  private scheduleProp() {
    const delay = PhaserMath.Between(1400, 2900);
    this.propTimer = this.time.delayedCall(delay, () => {
      if (this.isGameOver) return;
      if (!this.isPaused) this.spawnProp();
      this.scheduleProp();
    });
  }

  private spawnProp() {
    const stage = STAGES[this.currentStageIndex];
    const propCfg = stage.props[PhaserMath.Between(0, stage.props.length - 1)];
    const displaySz = propCfg.displaySize;
    const scale = displaySz / 64;
    const spawnX = this.scale.width + displaySz;
    const spawnY =
      this.groundY + propCfg.groundOffsetY - (propCfg.baseTexY - 32) * scale;
    const propDepth = propCfg.depth ?? 0.85;

    const prop = this.add
      .image(spawnX, spawnY, propCfg.texture)
      .setDisplaySize(displaySz, displaySz)
      .setTint(stage.tintColor)
      .setAlpha(0.96)
      .setDepth(propDepth) as PropSprite;

    if (propCfg.shadowAlpha > 0 && propCfg.shadowW > 0) {
      prop.__shadow = this.add
        .ellipse(
          spawnX,
          this.groundY + propCfg.groundOffsetY + 1,
          propCfg.shadowW,
          propCfg.shadowH,
          0x080a12,
          propCfg.shadowAlpha,
        )
        .setDepth(propDepth - 0.05);
    }

    this.propsGroup.add(prop);
  }

  private scheduleDrop() {
    const delay = PhaserMath.Between(DROP_INTERVAL_MIN, DROP_INTERVAL_MAX);
    this.dropTimer = this.time.delayedCall(delay, () => {
      if (this.isGameOver) return;
      if (!this.isPaused) {
        const tiers = [this.groundY - 46, this.groundY - 135, this.groundY - 210];
        const y = tiers[PhaserMath.Between(0, tiers.length - 1)];
        this.spawnDropAt(this.scale.width + 48, y);
      }
      this.scheduleDrop();
    });
  }

  private spawnDropAt(x: number, y: number, forcedKind?: DropKind) {
    const kind = forcedKind ?? this.pickWeightedDrop();
    const texMap: Record<DropKind, string> = {
      heart: "drop_heart_elixir",
      aegis: "drop_aegis_shield",
      star: "drop_star_blessing",
      mana: "drop_mana_crystal",
      wind: "drop_wind_feather",
      chrono: "drop_chrono_hourglass",
      coin: "drop_gold_coin",
    };

    const drop = this.dropsGroup.create(x, y, texMap[kind]) as DropSprite;
    drop.setDisplaySize(44, 44);
    drop.setDepth(2.8);
    if (drop.body) {
      const body = drop.body as Physics.Arcade.Body;
      body.allowGravity = false;
      const u = 34 / drop.scaleX;
      body.setSize(u, u);
      body.setOffset((32 - u) / 2, (32 - u) / 2);
    }
    drop.__kind = kind;
    drop.__baseY = y;
    drop.__phase = window.Math.random() * 6.28;
    drop.__shadow = this.add
      .ellipse(x, this.groundY + GROUND_WALK_OFFSET + 1, 22, 6, 0x080a12, 0.25)
      .setDepth(1.5);
  }

  private pickWeightedDrop(): DropKind {
    const heartWeight = this.lives < 3 ? 11 : this.lives < MAX_LIVES ? 6 : 2;
    const pool: { kind: DropKind; weight: number }[] = [
      { kind: "coin", weight: 28 },
      { kind: "mana", weight: 18 },
      { kind: "aegis", weight: this.aegisActive ? 5 : 16 },
      { kind: "wind", weight: 13 },
      { kind: "chrono", weight: 11 },
      { kind: "star", weight: 9 },
      { kind: "heart", weight: heartWeight },
    ];
    const total = pool.reduce((acc, p) => acc + p.weight, 0);
    let r = window.Math.random() * total;
    for (const p of pool) {
      r -= p.weight;
      if (r <= 0) return p.kind;
    }
    return "coin";
  }

  private collectDrop(drop: DropSprite) {
    if (!drop.active) return;
    const kind = drop.__kind ?? "coin";
    const x = drop.x;
    const y = drop.y - 10;
    drop.__shadow?.destroy();
    drop.destroy();

    playSynthSfx("pickup");

    switch (kind) {
      case "heart":
        if (this.lives < MAX_LIVES) {
          this.lives += 1;
          this.refreshHeartsHud();
          this.showFloatingToast(x, y, t("drop.heart"), "#f87171");
        } else {
          this.score += 100;
          this.showFloatingToast(x, y, "+100", "#f87171");
        }
        break;
      case "aegis":
        this.aegisActive = true;
        this.showFloatingToast(x, y, t("drop.aegis"), "#38bdf8");
        break;
      case "star":
        this.starUntil = this.elapsedMs + 6000;
        this.showFloatingToast(x, y, t("drop.star"), "#facc15");
        break;
      case "mana":
        this.waveCooldownEnd = 0;
        this.novaCharge = window.Math.min(100, this.novaCharge + 40);
        this.showFloatingToast(x, y, t("drop.mana"), "#c084fc");
        break;
      case "wind":
        this.windUntil = this.elapsedMs + 8000;
        this.showFloatingToast(x, y, t("drop.wind"), "#4ade80");
        break;
      case "chrono":
        this.chronoUntil = this.elapsedMs + 6000;
        this.showFloatingToast(x, y, t("drop.chrono"), "#67e8f9");
        break;
      case "coin": {
        const bonus = this.windUntil > this.elapsedMs ? 150 : 75;
        this.score += bonus;
        this.showFloatingToast(x, y, `+${bonus}`, "#fbbf24");
        break;
      }
    }
  }

  // ── Combat & Damage ──────────────────────────────────────────────────────────

  private tryJump() {
    if (this.isGameOver || this.isPaused) return;
    const maxJumps = this.windUntil > this.elapsedMs ? 3 : 2;

    if (this.isOnGround && this.jumpCount === 0) {
      this.player.setVelocityY(JUMP_VELOCITY);
      this.jumpCount = 1;
      playSynthSfx("jump");
      this.player.play(`${this.hero.id}_jump_start`);
    } else if (!this.isOnGround && this.jumpCount < maxJumps) {
      this.player.setVelocityY(JUMP2_VELOCITY);
      this.jumpCount += 1;
      playSynthSfx("doubleJump");
      this.player.play(`${this.hero.id}_jump_start`);
    }
  }

  private trySlash() {
    if (this.isGameOver || this.isPaused) return;
    if (this.elapsedMs < this.slashCooldownEnd) return;

    this.slashCooldownEnd = this.elapsedMs + SLASH_COOLDOWN_MS;
    this.actionLockUntil = this.elapsedMs + 220;
    this.player.play(`${this.hero.id}_slash`, true);
    playSynthSfx("slash");

    const bodyY = this.player.y + PLAYER_BODY_Y_OFFSET;
    const slashVfx = this.add
      .sprite(this.player.x + 56, bodyY, "vfx_slash_arc", 0)
      .setDisplaySize(124, 124)
      .setTint(this.hero.slashTint)
      .setDepth(4);
    slashVfx.play("vfx_slash_arc");
    slashVfx.once("animationcomplete", () => slashVfx.destroy());

    // Melee hit box ahead of hero
    const minX = this.player.x + 6;
    const maxX = this.player.x + 124;
    const minY = bodyY - 54;
    const maxY = bodyY + 46;

    const snapshot = [...this.threats.getChildren()] as ThreatSprite[];
    let hitObstacle = false;
    for (const threat of snapshot) {
      if (!threat.active) continue;
      if (
        threat.x >= minX - threat.displayWidth * 0.3 &&
        threat.x <= maxX + threat.displayWidth * 0.3 &&
        threat.y >= minY - threat.displayHeight * 0.3 &&
        threat.y <= maxY + threat.displayHeight * 0.3
      ) {
        if (threat.__isObstacle) {
          hitObstacle = true;
        } else {
          this.damageEnemy(threat, 1);
        }
      }
    }
    if (hitObstacle) playSynthSfx("hit");
  }

  private tryWave() {
    if (this.isGameOver || this.isPaused) return;
    if (this.elapsedMs < this.waveCooldownEnd) return;

    this.waveCooldownEnd = this.elapsedMs + WAVE_COOLDOWN_MS;
    this.actionLockUntil = this.elapsedMs + 220;
    this.player.play(`${this.hero.id}_cast`, true);
    playSynthSfx("wave");

    const wave = this.wavesGroup.create(
      this.player.x + 52,
      this.player.y + PLAYER_BODY_Y_OFFSET,
      "vfx_crescent_wave",
      0,
    ) as WaveSprite;
    wave.setDisplaySize(96, 96);
    wave.setTint(this.hero.waveTint);
    wave.setDepth(4);
    if (wave.body) {
      const body = wave.body as Physics.Arcade.Body;
      body.allowGravity = false;
      const uw = 54 / wave.scaleX;
      const uh = 68 / wave.scaleY;
      body.setSize(uw, uh);
      body.setOffset((96 - uw) / 2, (96 - uh) / 2);
      body.setVelocityX(WAVE_PROJECTILE_SPEED);
    }
    wave.__hitSet = new Set<ThreatSprite>();
    wave.play("vfx_crescent_wave");
  }

  private tryNova() {
    if (this.isGameOver || this.isPaused) return;
    if (this.novaCharge < 100) return;

    this.novaCharge = 0;
    this.actionLockUntil = this.elapsedMs + 280;
    this.invulnUntil = window.Math.max(this.invulnUntil, this.elapsedMs + 1500);
    this.player.play(`${this.hero.id}_cast`, true);
    playSynthSfx("nova");

    this.cameras.main.flash(220, 255, 224, 110);
    this.cameras.main.shake(180, 0.008);

    const novaVfx = this.add
      .sprite(this.player.x, this.player.y + PLAYER_BODY_Y_OFFSET, "vfx_nova_aura", 0)
      .setDisplaySize(160, 160)
      .setDepth(4.5);
    novaVfx.play("vfx_nova_aura");
    this.tweens.add({
      targets: novaVfx,
      displayWidth: 520,
      displayHeight: 520,
      alpha: 0,
      duration: 480,
      ease: "Cubic.easeOut",
      onComplete: () => novaVfx.destroy(),
    });

    const snapshot = [...this.threats.getChildren()] as ThreatSprite[];
    for (const threat of snapshot) {
      if (threat.active && !threat.__isObstacle) {
        this.damageEnemy(threat, 999);
      }
    }
  }

  private handleWaveHitThreat(wave: WaveSprite, threat: ThreatSprite) {
    if (!wave.active || !threat.active) return;
    if (threat.__isObstacle) return; // Crescent Wave pierces over obstacles cleanly!
    wave.__hitSet ??= new Set<ThreatSprite>();
    if (wave.__hitSet.has(threat)) return;
    wave.__hitSet.add(threat);
    this.damageEnemy(threat, 2);
  }

  private damageEnemy(enemy: ThreatSprite, dmg: number) {
    if (!enemy.active || enemy.__isObstacle) return;
    const hp = (enemy.__hp ?? 1) - dmg;
    enemy.__hp = hp;

    if (hp <= 0) {
      const basePts = enemy.__scoreValue ?? 25;
      const pts =
        this.windUntil > this.elapsedMs ? basePts * 2 : basePts;
      this.score += pts;
      this.novaCharge = window.Math.min(100, this.novaCharge + 12);
      this.showFloatingToast(enemy.x, enemy.y - 16, `+${pts}`, "#fbbf24");
      playSynthSfx("kill");

      // 22% chance to drop loot on kill
      if (window.Math.random() < 0.22) {
        this.spawnDropAt(enemy.x, PhaserMath.Clamp(enemy.y, 260, this.groundY - 46));
      }

      const burst = this.add
        .circle(enemy.x, enemy.y, 20, 0xfde047, 0.8)
        .setDepth(4);
      this.tweens.add({
        targets: burst,
        scale: 2.2,
        alpha: 0,
        duration: 240,
        onComplete: () => burst.destroy(),
      });

      this.destroyThreatExtras(enemy);
      enemy.destroy();
    } else {
      playSynthSfx("hit");
      enemy.setTint(0xff6b6b);
      enemy.setAlpha(0.55);
      this.time.delayedCall(95, () => {
        if (enemy.active) {
          enemy.setAlpha(1);
          enemy.clearTint();
          enemy.setTint(STAGES[this.currentStageIndex].tintColor);
        }
      });
      if (enemy.__hpFill && enemy.__maxHp) {
        enemy.__hpFill.width = 36 * PhaserMath.Clamp(hp / enemy.__maxHp, 0, 1);
      }
    }
  }

  private handleThreatOverlap(threat: ThreatSprite) {
    if (this.isGameOver || !threat.active) return;

    // 1. Timed Star Blessing smashes enemies on contact & ignores obstacles
    if (this.starUntil > this.elapsedMs) {
      if (!threat.__isObstacle) {
        this.damageEnemy(threat, 999);
      }
      return;
    }

    // 2. Post-hit or post-Nova i-frames
    if (this.invulnUntil > this.elapsedMs) return;

    // 3. Aegis 1-hit barrier absorbs damage
    if (this.aegisActive) {
      this.aegisActive = false;
      this.invulnUntil = this.elapsedMs + 1200;
      playSynthSfx("shieldBreak");
      this.showFloatingToast(
        this.player.x,
        this.player.y - 36,
        t("drop.shieldBlock"),
        "#38bdf8",
      );
      if (!threat.__isObstacle) {
        this.destroyThreatExtras(threat);
        threat.destroy();
      }
      return;
    }

    // 4. Take damage — deduct 1 life
    this.lives = window.Math.max(0, this.lives - 1);
    this.refreshHeartsHud();
    this.cameras.main.flash(140, 220, 40, 40);
    this.cameras.main.shake(150, 0.008);

    if (!threat.__isObstacle) {
      this.destroyThreatExtras(threat);
      threat.destroy();
    }

    if (this.lives <= 0) {
      this.triggerGameOver();
    } else {
      playSynthSfx("hurt");
      this.invulnUntil = this.elapsedMs + 1800;
      this.hurtLockUntil = this.elapsedMs + 280;
      this.player.play(`${this.hero.id}_hurt`, true);
    }
  }

  private destroyThreatExtras(threat: ThreatSprite) {
    threat.__shadow?.destroy();
    threat.__hpBg?.destroy();
    threat.__hpFill?.destroy();
  }

  // ── Pause & Input ────────────────────────────────────────────────────────────

  private togglePause() {
    if (this.isGameOver) return;
    this.isPaused = !this.isPaused;

    if (this.isPaused) {
      this.physics.world.pause();
      this.player.anims.pause();
      const cx = this.scale.width / 2;
      const cy = this.scale.height / 2;
      const bg = this.add
        .rectangle(cx, cy, this.scale.width, this.scale.height, 0x050814, 0.72)
        .setDepth(20)
        .setInteractive();
      const title = this.add
        .text(cx, cy - 60, t("game.paused"), {
          fontSize: "40px",
          color: "#ffffff",
          fontFamily: "Black Ops One",
        })
        .setOrigin(0.5)
        .setDepth(21);

      const resumeBtn = this.add
        .text(cx, cy + 10, t("hud.resume"), {
          fontSize: "22px",
          color: "#f26500",
          fontFamily: "Black Ops One",
        })
        .setOrigin(0.5)
        .setDepth(21)
        .setInteractive({ useHandCursor: true });
      resumeBtn.on("pointerup", () => this.togglePause());

      const menuBtn = this.add
        .text(cx, cy + 56, t("game.backToMenu"), {
          fontSize: "18px",
          color: "#cbd5e1",
          fontFamily: "Black Ops One",
        })
        .setOrigin(0.5)
        .setDepth(21)
        .setInteractive({ useHandCursor: true });
      menuBtn.on("pointerup", () => this.scene.start("Menu"));

      const hint = this.add
        .text(cx, cy + 110, t("hud.pauseHint"), {
          fontSize: "12px",
          color: "#94a3b8",
          fontFamily: "Black Ops One",
        })
        .setOrigin(0.5)
        .setDepth(21);

      this.pauseOverlayGroup = [bg, title, resumeBtn, menuBtn, hint];
    } else {
      this.physics.world.resume();
      this.player.anims.resume();
      this.pauseOverlayGroup.forEach((o) => o.destroy());
      this.pauseOverlayGroup = [];
    }
  }

  private setupInput() {
    const onKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "p":
        case "P":
        case "Escape":
          this.togglePause();
          break;
        case " ":
        case "ArrowUp":
        case "w":
        case "W":
          this.tryJump();
          break;
        case "j":
        case "J":
        case "z":
        case "Z":
        case "f":
        case "F":
          this.trySlash();
          break;
        case "k":
        case "K":
        case "x":
        case "X":
          this.tryWave();
          break;
        case "l":
        case "L":
        case "c":
        case "C":
          this.tryNova();
          break;
      }
    };

    this.input.keyboard!.on("keydown", onKeyDown);

    this.input.on(
      "pointerdown",
      (ptr: Input.Pointer, currentlyOver: GameObjects.GameObject[]) => {
        if (this.isPaused || this.isGameOver) return;
        // Never jump when clicking HUD skill buttons or pause button
        if (currentlyOver.length > 0) return;
        if (ptr.rightButtonDown()) {
          this.trySlash();
        } else {
          this.tryJump();
        }
      },
    );

    this.events.once("shutdown", () => {
      this.input.keyboard!.off("keydown", onKeyDown);
      this.input.removeAllListeners();
      this.threatTimer?.remove();
      this.propTimer?.remove();
      this.dropTimer?.remove();
    });
  }

  private triggerGameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;

    this.threatTimer?.remove();
    this.propTimer?.remove();
    this.dropTimer?.remove();

    this.player.setVelocity(0, 0);
    this.player.setGravityY(0);
    this.player.setAlpha(1);
    this.aegisOverlay.setVisible(false);
    this.starOverlay.setVisible(false);

    this.threats.getChildren().forEach((obj) => {
      (obj as ThreatSprite).anims?.pause();
    });

    const durationSeconds = window.Math.round(this.elapsedMs / 1000);
    const stageReached = `${t("hud.stagePrefix")} ${STAGES[this.currentStageIndex].index} · ${t(STAGES[this.currentStageIndex].nameKey)}`;

    const finishToScene = () => {
      if (this.gameOverTransitioned || !this.scene.isActive()) return;
      this.gameOverTransitioned = true;
      this.scene.start("GameOver", {
        score: PhaserMath.FloorTo(this.score),
        duration: durationSeconds,
        hero: this.hero.id,
        stage: stageReached,
      });
    };

    playSynthSfx("death");
    this.player.play(`${this.hero.id}_dead`);
    this.player.once("animationcomplete", () => {
      this.time.delayedCall(380, finishToScene);
    });
    // Fallback guard in case animationcomplete never fires
    this.time.delayedCall(1100, finishToScene);
  }
}
