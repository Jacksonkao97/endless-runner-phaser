import type { GameObjects, Sound } from "phaser";
import { t } from "../i18n";
import Settings from "../settings";
import { BaseScene } from "./BaseScene";

export default class MenuScene extends BaseScene {
  public bgm!: Sound.WebAudioSound;

  private keyboardActive = true;
  private farBg?: GameObjects.TileSprite;
  private midBg?: GameObjects.TileSprite;
  private floorStrip?: GameObjects.TileSprite;

  constructor() {
    super("Menu");
  }

  create() {
    this.keyboardActive = true;

    const buttons = [
      { label: t("menu.play"), scene: "HeroSelect" },
      { label: t("menu.leaderboard"), scene: "Leaderboard" },
      { label: t("menu.settings"), scene: "Settings" },
      { label: t("menu.credits"), scene: "Credits" },
      { label: t("menu.exit"), scene: null },
    ];

    const settings = Settings.load();
    const existing = this.sound.get("bgm") as Sound.WebAudioSound;
    const bgm =
      existing ??
      (this.sound.add("bgm", {
        loop: true,
        volume: settings.bgmVolume,
      }) as Sound.WebAudioSound);

    if (!bgm.isPlaying) {
      bgm.play();
    }

    this.bgm = bgm;

    const { width, height } = this.scale;
    const centerX = width / 2;
    const centerY = height / 2;
    const groundY = height - 80;

    // Scenic Stage 1 parallax backdrop behind menu
    this.farBg = this.add
      .tileSprite(centerX, groundY / 2, width, groundY, "bg_stage1_far")
      .setDepth(-3);
    this.midBg = this.add
      .tileSprite(centerX, groundY / 2, width, groundY, "bg_stage1_mid")
      .setDepth(-2);
    this.floorStrip = this.add
      .tileSprite(centerX, groundY - 12 + 46, width, 92, "floor_stage1")
      .setDepth(-1);
    this.add
      .rectangle(centerX, centerY, width, height, 0x0a0e1a, 0.56)
      .setDepth(0);

    this.cameras.main.fadeIn(220, 9, 13, 26);

    this.add
      .text(centerX, centerY - 152, t("preload.crest"), {
        fontSize: "13px",
        color: "#38bdf8",
        fontFamily: "Black Ops One",
        letterSpacing: 4,
        stroke: "#090d16",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(2);

    this.add
      .text(centerX, centerY - 110, t("menu.title"), {
        fontSize: "46px",
        color: "#fde68a",
        fontFamily: "Black Ops One",
        letterSpacing: 2,
        stroke: "#090d16",
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setDepth(2);

    let selectedIndex = 0;
    const buttonRefs = buttons.map((btn, i) =>
      this.createButton(centerX, centerY - 25 + i * 42, btn.label, () => {
        if (btn.scene) {
          this.scene.start(btn.scene);
        } else {
          this.showConfirm(
            t("menu.exit.confirm"),
            () =>
              window.open(
                "https://github.com/Jacksonkao97/endless-runner-phaser",
                "_blank",
              ),
            () => {},
            () => {
              this.keyboardActive = false;
            },
            () => {
              this.keyboardActive = true;
            },
          );
        }
      }),
    );

    const highlight = (index: number) => {
      buttonRefs.forEach((btn, i) =>
        btn.setColor(i === index ? "#ffffff" : "#cbd5e1"),
      );
    };

    highlight(selectedIndex);

    this.input.keyboard!.on("keydown", (e: KeyboardEvent) => {
      if (!this.keyboardActive) return;

      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          selectedIndex = (selectedIndex - 1 + buttons.length) % buttons.length;
          highlight(selectedIndex);
          break;

        case "ArrowDown":
        case "s":
        case "S":
          selectedIndex = (selectedIndex + 1) % buttons.length;
          highlight(selectedIndex);
          break;

        case " ":
        case "Enter":
          buttonRefs[selectedIndex].emit("pointerup");
          break;
      }
    });

    this.addFooter(2);

    this.applyContrast(Settings.load().contrast);
  }

  update(_time: number, delta: number) {
    const dx = 90 * (delta / 1000);
    if (this.farBg) this.farBg.tilePositionX += dx * 0.16;
    if (this.midBg) this.midBg.tilePositionX += dx * 0.4;
    if (this.floorStrip) this.floorStrip.tilePositionX += dx;
  }

  private createButton(
    x: number,
    y: number,
    label: string,
    onClick: () => void,
  ) {
    const btn = this.add
      .text(x, y, label, {
        fontSize: "20px",
        color: "#cbd5e1",
        fontFamily: "Black Ops One",
        stroke: "#090d16",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(2)
      .setInteractive({ useHandCursor: true });

    btn.on("pointerover", () => btn.setColor("#ffffff"));
    btn.on("pointerout", () => btn.setColor("#cbd5e1"));
    btn.on("pointerdown", () => btn.setColor("#f26500"));
    btn.on("pointerup", () => {
      btn.setColor("#ffffff");
      onClick();
    });

    return btn;
  }
}
