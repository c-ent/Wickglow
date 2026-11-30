import type { ImageSourcePropType } from "react-native";

// The landing page's links and copy (roadmap #12). Kept apart from the layout
// so a link or a sentence changes in one place.

/**
 * The Android APK download: the owner's Google Drive folder share link
 * ("Anyone with the link"). It opens the folder that holds the APK, so a new
 * build can replace the file without changing this link.
 */

export const APK_URL = "https://drive.google.com/drive/folders/16YLvSxAZZvNAGfRcZ5KzufVkMgB3-PLh?usp=sharing";

export const APP_VERSION = "1.0.0";

/**
 * The desktop screenshots in the gallery, in order; the first is shown first.
 * They are web-sized copies (WebP) of the originals in
 * `assets/images/screenshots/`, and the gallery window takes their exact shape
 * (1920 x 911, a ratio of about 2.11). To change one, replace its file in
 * `assets/landing/` and keep `ratio` (width / height) matching; all slides must
 * share the same ratio.
 */
export type GallerySlide = {
  id: string;
  /** Short name on the slide's tab under the window. */
  label: string;
  /** One line under the tabs while the slide is shown. */
  caption: string;
  source: ImageSourcePropType;
  alt: string;
  ratio: number;
};

/** The address shown in the gallery window's title bar. */
export const GALLERY_ADDRESS = "wickglow.vercel.app";

export const GALLERY: readonly GallerySlide[] = [
  {
    id: "meadow",
    label: "Timer",
    caption: "A big, calm timer over warm rain. Focus, short break or long break.",
    source: require("@/assets/landing/desktop.webp") as ImageSourcePropType,
    alt: "Wickglow on desktop: a 25:00 timer over a rainy pixel-art meadow, with the Scenes picker open",
    ratio: 1600 / 759,
  },
  {
    id: "tasks",
    label: "Tasks",
    caption:
      "Break study into tasks and subtasks, then pick one to focus on under the timer.",
    source: require("@/assets/landing/desktop-3.webp") as ImageSourcePropType,
    alt: "Wickglow on desktop with the Tasks panel open: a task split into four subtasks above a finished one",
    ratio: 1600 / 760,
  },
  {
    id: "music",
    label: "Music",
    caption:
      "Play the built-in lofi playlist, or paste a Spotify, YouTube or Apple Music link.",
    source: require("@/assets/landing/desktop-2.webp") as ImageSourcePropType,
    alt: "Wickglow on desktop with the Music panel open: the lofi playlist beside a pasted Spotify playlist",
    ratio: 1600 / 756,
  },
];

/** The phone screenshot, shown beside the Android download. */
export const PHONE_SHOT = {
  source: require("@/assets/landing/mobile.webp") as ImageSourcePropType,
  alt: "Wickglow on a phone: a lit candle above a 24:59 focus timer, with the Pause button",
  ratio: 374 / 816,
};

/** The pills under the hero. */
export const STRIP_ITEMS: readonly string[] = ["Free", "No ads", "No account needed"];

/**
 * The "What's inside" cards. Each one sits in the bento grid with a picture drawn
 * by the app's own components (see `app-pieces.tsx`, with sample values).
 */
export const BENTO = {
  candle: {
    badge: "Candle on phones and tablets",
    title: "A Pomodoro timer with a candle",
    body: "Focus, short break and long break. The candle burns down as the session runs, and the time stays right even while your phone sleeps.",
    times: ["25:00", "12:30", "02:30"],
  },
  xp: {
    title: "XP, levels and streaks",
    body: "Every focus minute earns XP. Keep a daily streak going and finish three small quests each day.",
  },
  tasks: {
    title: "Tasks to focus on",
    body: "Add tasks with due dates and subtasks, then pick one to keep under the timer while you work.",
  },
  sounds: {
    title: "Lofi and ambient sounds",
    body: "Fourteen lofi tracks and nine ambient loops to mix, from rain to a fireplace to a café. Add your own music on Android.",
  },
  calendar: {
    title: "See your study time",
    body: "A month calendar shades each day by the minutes you studied, next to your last seven days.",
  },
  sync: {
    title: "Your progress on every device",
    body: "An optional account, with email or Google, keeps XP, streaks, tasks and history in sync. Everything works without one.",
  },
} as const;

