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

export const GALLERY: readonly GallerySlide[] = [
  {
    id: "meadow",
    label: "Timer",
    caption: "25-minute focus sessions, short breaks, and long breaks over animated pixel-art scenes.",
    source: require("@/assets/landing/desktop.webp") as ImageSourcePropType,
    alt: "Wickglow on desktop: a 25:00 timer over a rainy pixel-art meadow, with the Scenes picker open",
    ratio: 1600 / 759,
  },
  {
    id: "tasks",
    label: "Tasks",
    caption:
      "Split assignments into subtasks, set due dates, and pin one task directly under the timer.",
    source: require("@/assets/landing/desktop-3.webp") as ImageSourcePropType,
    alt: "Wickglow on desktop with the Tasks panel open: a task split into four subtasks above a finished one",
    ratio: 1600 / 760,
  },
  {
    id: "music",
    label: "Music",
    caption:
      "Play 14 built-in lofi tracks, layer 9 ambient loops, or paste a Spotify, YouTube, or Apple Music link.",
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

/** Hard facts under the hero actions. */
export const STRIP_ITEMS: readonly string[] = ["14 lofi tracks", "9 ambient loops", "Free with no ads"];

/**
 * The feature cards. Each card sits in the 2-column grid with a live preview drawn
 * by the app's own components (see `app-pieces.tsx`, with sample values).
 */
export const BENTO = {
  candle: {
    title: "Burns a candle down with your timer",
    body: "Switch between focus, short break, and long break. On phones and tablets, the candle melts as time passes and stays accurate while your screen sleeps.",
    times: ["25:00", "12:30", "02:30"],
  },
  xp: {
    title: "Earns 2 XP per minute and daily streaks",
    body: "Every completed focus minute adds XP toward your next level. Keep a daily streak active and finish three daily quests.",
  },
  tasks: {
    title: "Breaks work into subtasks under the timer",
    body: "Add tasks with due dates and subtasks, then pin one task to stay visible beneath the countdown while you work.",
  },
  sounds: {
    title: "Mixes 14 lofi tracks with 9 ambient loops",
    body: "Layer rain, fireplace, or cafe ambience under lofi beats, or paste a streaming link on desktop. Add your own audio files on Android.",
  },
  calendar: {
    title: "Shades each day by study minutes",
    body: "Track your last seven days beside a month calendar that shades every day by total minutes studied.",
  },
  sync: {
    title: "Syncs XP, tasks, and history across devices",
    body: "Sign in with email or Google when you want cloud sync across Android and web, or use the app with no account.",
  },
} as const;

