import { GameObjects, Scene } from "phaser";
import { t } from "../i18n";
import Settings from "../settings";

declare const __APP_VERSION__: string;
const VERSION = `v${__APP_VERSION__}`;
const DEV_NAME = "Jackson Kao";

export class BaseScene extends Scene {
  private contrastOverlay?: GameObjects.Rectangle;

  addFooter(depth = 0) {
    const { height } = this.scale;
    const bottomY = height - 24;

    this.add
      .text(10, bottomY - 16, t("footer.developedBy"), {
        fontSize: "11px",
        color: "#aaaaaa",
        fontFamily: "Black Ops One",
      })
      .setOrigin(0, 0.5)
      .setDepth(depth);

    this.add
      .text(10, bottomY, DEV_NAME, {
        fontSize: "14px",
        color: "#ffffff",
        fontFamily: "Black Ops One",
      })
      .setOrigin(0, 0.5)
      .setDepth(depth);

    this.add.rectangle(115, bottomY - 8, 1, 32, 0xaaaaaa).setDepth(depth);

    this.add
      .text(130, bottomY - 16, t("footer.version"), {
        fontSize: "11px",
        color: "#aaaaaa",
        fontFamily: "Black Ops One",
      })
      .setOrigin(0, 0.5)
      .setDepth(depth);

    this.add
      .text(130, bottomY, VERSION, {
        fontSize: "14px",
        color: "#ffffff",
        fontFamily: "Black Ops One",
      })
      .setOrigin(0, 0.5)
      .setDepth(depth);
  }

  showConfirm(
    message: string,
    onYes: () => void,
    onNo: () => void,
    onOpen?: () => void,
    onClose?: () => void,
  ) {
    const { width, height } = this.scale;
    const centerX = width / 2;
    const centerY = height / 2;

    // Dedicated modal depth layer cleanly above MenuScene & HUD elements
    const MODAL_DEPTH = 50;

    // Full-screen dim backdrop (blocks clicks behind modal)
    const overlay = this.add
      .rectangle(centerX, centerY, width, height, 0x050814, 0.78)
      .setDepth(MODAL_DEPTH)
      .setInteractive();

    // Gilded RPG dialog panel
    const box = this.add
      .rectangle(centerX, centerY, 420, 198, 0x0f172a, 0.97)
      .setStrokeStyle(2, 0xfacc15, 0.9)
      .setDepth(MODAL_DEPTH + 1);

    const crest = this.add
      .text(centerX, centerY - 70, t("confirm.title"), {
        fontSize: "12px",
        color: "#38bdf8",
        fontFamily: "Black Ops One",
        letterSpacing: 3,
      })
      .setOrigin(0.5)
      .setDepth(MODAL_DEPTH + 2);

    const divider = this.add
      .rectangle(centerX, centerY - 50, 260, 1, 0xfacc15, 0.35)
      .setDepth(MODAL_DEPTH + 2);

    const text = this.add
      .text(centerX, centerY - 12, message, {
        fontSize: "17px",
        color: "#f8fafc",
        fontFamily: "Black Ops One",
        align: "center",
        lineSpacing: 6,
        wordWrap: { width: 370 },
      })
      .setOrigin(0.5)
      .setDepth(MODAL_DEPTH + 2);

    // Yes pill button
    const yesBg = this.add
      .rectangle(centerX - 78, centerY + 54, 120, 38, 0xf26500, 1)
      .setStrokeStyle(2, 0xfdba74)
      .setDepth(MODAL_DEPTH + 2)
      .setInteractive({ useHandCursor: true });

    const yes = this.add
      .text(centerX - 78, centerY + 54, t("confirm.yes"), {
        fontSize: "16px",
        color: "#ffffff",
        fontFamily: "Black Ops One",
        letterSpacing: 1,
      })
      .setOrigin(0.5)
      .setDepth(MODAL_DEPTH + 3);

    // No pill button
    const noBg = this.add
      .rectangle(centerX + 78, centerY + 54, 120, 38, 0x1e293b, 1)
      .setStrokeStyle(2, 0x475569)
      .setDepth(MODAL_DEPTH + 2)
      .setInteractive({ useHandCursor: true });

    const no = this.add
      .text(centerX + 78, centerY + 54, t("confirm.no"), {
        fontSize: "16px",
        color: "#cbd5e1",
        fontFamily: "Black Ops One",
        letterSpacing: 1,
      })
      .setOrigin(0.5)
      .setDepth(MODAL_DEPTH + 3);

    let selectedIndex = 0;

    const highlight = (index: number) => {
      const yesActive = index === 0;
      yesBg.setFillStyle(yesActive ? 0xf26500 : 0x1e293b, 1);
      yesBg.setStrokeStyle(2, yesActive ? 0xfdba74 : 0x475569);
      yes.setColor(yesActive ? "#ffffff" : "#94a3b8");

      noBg.setFillStyle(!yesActive ? 0x334155 : 0x1e293b, 1);
      noBg.setStrokeStyle(2, !yesActive ? 0x38bdf8 : 0x475569);
      no.setColor(!yesActive ? "#ffffff" : "#94a3b8");
    };

    highlight(selectedIndex);
    onOpen?.();

    const modalItems: GameObjects.GameObject[] = [
      overlay,
      box,
      crest,
      divider,
      text,
      yesBg,
      yes,
      noBg,
      no,
    ];

    const destroy = () => {
      modalItems.forEach((item) => item.destroy());
      this.input.keyboard!.off("keydown", onKeyDown);
      onClose?.();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowLeft":
        case "ArrowRight":
        case "a":
        case "A":
        case "d":
        case "D":
          selectedIndex = selectedIndex === 0 ? 1 : 0;
          highlight(selectedIndex);
          break;

        case " ":
        case "Enter":
          if (selectedIndex === 0) {
            destroy();
            onYes();
          } else {
            destroy();
            onNo();
          }
          break;

        case "Escape":
          destroy();
          onNo();
          break;
      }
    };

    this.input.keyboard!.on("keydown", onKeyDown);

    yesBg.on("pointerover", () => {
      selectedIndex = 0;
      highlight(0);
    });
    noBg.on("pointerover", () => {
      selectedIndex = 1;
      highlight(1);
    });
    yesBg.on("pointerup", () => {
      destroy();
      onYes();
    });
    noBg.on("pointerup", () => {
      destroy();
      onNo();
    });
  }

  playSfx(key: string) {
    const settings = Settings.load();
    this.sound.play(key, { volume: settings.sfxVolume });
  }

  applyContrast(value: number) {
    const alpha = (1 - value) * 0.5;

    if (this.contrastOverlay && this.contrastOverlay.active) {
      this.contrastOverlay.setAlpha(alpha);
    } else {
      this.contrastOverlay = this.add
        .rectangle(
          this.scale.width / 2,
          this.scale.height / 2,
          this.scale.width,
          this.scale.height,
          0x000000,
        )
        .setDepth(999)
        .setAlpha(alpha);
    }
  }
}
