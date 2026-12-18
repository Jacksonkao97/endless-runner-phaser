import type { Scene, Sound } from "phaser";
import { lazyAudio } from "../assets";
import Settings from "../settings";

let activeKey: string | null = null;
let activeSound: Sound.WebAudioSound | null = null;
let pendingKey: string | null = null;
let lazyLoadStarted = false;

/**
 * Loads Stage 2-4 BGM tracks quietly in the background after Menu opens
 * so initial boot stays fast while stage crossfades are ready before Stage 2.
 */
export function preloadStageBgmsInBackground(scene: Scene): void {
  if (lazyLoadStarted) return;
  const missing = lazyAudio.filter((a) => !scene.cache.audio.exists(a.key));
  if (missing.length === 0) {
    lazyLoadStarted = true;
    return;
  }

  lazyLoadStarted = true;
  for (const track of missing) {
    scene.load.audio(track.key, track.path);
  }

  scene.load.on("filecomplete", (key: string) => {
    if (pendingKey === key && scene.sys?.isActive()) {
      playBgm(scene, key, 1000);
    }
  });

  scene.load.once("complete", () => {
    const stillMissing = lazyAudio.some((a) => !scene.cache.audio.exists(a.key));
    if (stillMissing) lazyLoadStarted = false;
  });

  scene.events.once("shutdown", () => {
    const stillMissing = lazyAudio.some((a) => !scene.cache.audio.exists(a.key));
    if (stillMissing) lazyLoadStarted = false;
  });

  if (!scene.load.isLoading()) {
    scene.load.start();
  }
}

/**
 * Starts or smoothly crossfades to the requested BGM track.
 * If the requested track is already active, keeps it playing seamlessly.
 */
export function playBgm(scene: Scene, key: string, fadeMs = 1100): void {
  const targetVol = Settings.load().bgmVolume;

  if (!scene.cache.audio.exists(key)) {
    pendingKey = key;
    preloadStageBgmsInBackground(scene);
    return;
  }
  pendingKey = null;

  // Already playing this track — keep seamless continuity
  if (activeKey === key && activeSound && activeSound.isPlaying) {
    activeSound.setVolume(targetVol);
    return;
  }

  const outgoing = activeSound;
  const existing = scene.sound.get(key) as Sound.WebAudioSound | null;
  const next =
    existing ??
    (scene.sound.add(key, {
      loop: true,
      volume: outgoing && fadeMs > 0 ? 0 : targetVol,
    }) as Sound.WebAudioSound);

  activeKey = key;
  activeSound = next;

  if (outgoing && outgoing !== next && outgoing.isPlaying && fadeMs > 0) {
    const fadeOutState = { vol: outgoing.volume };
    scene.tweens.add({
      targets: fadeOutState,
      vol: 0,
      duration: fadeMs,
      ease: "Sine.easeOut",
      onUpdate: () => {
        if (outgoing.isPlaying) outgoing.setVolume(fadeOutState.vol);
      },
      onComplete: () => {
        if (outgoing !== activeSound && outgoing.isPlaying) {
          outgoing.stop();
        }
      },
    });

    next.setVolume(0);
    if (!next.isPlaying) next.play();
    const fadeInState = { vol: 0 };
    scene.tweens.add({
      targets: fadeInState,
      vol: targetVol,
      duration: fadeMs,
      ease: "Sine.easeIn",
      onUpdate: () => {
        if (next === activeSound && next.isPlaying) {
          next.setVolume(Math.min(fadeInState.vol, Settings.load().bgmVolume));
        }
      },
      onComplete: () => {
        if (next === activeSound && next.isPlaying) {
          next.setVolume(Settings.load().bgmVolume);
        }
      },
    });
  } else {
    if (outgoing && outgoing !== next && outgoing.isPlaying) {
      outgoing.stop();
    }
    next.setVolume(targetVol);
    if (!next.isPlaying) {
      next.play();
    }
  }
}

/**
 * Updates volume of the currently active BGM immediately when adjusted in Settings.
 */
export function syncBgmVolume(volume: number): void {
  if (activeSound && activeSound.isPlaying) {
    activeSound.setVolume(volume);
  }
}
