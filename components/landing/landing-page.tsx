import { Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold } from '@expo-google-fonts/figtree';
import { Outfit_200ExtraLight, Outfit_300Light, Outfit_400Regular, Outfit_500Medium } from '@expo-google-fonts/outfit';
import { useFonts } from 'expo-font';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { ChevronIcon, ChevronLeftIcon } from '@/components/wickglow/shared/icons';
import { useReducedMotion } from '@/components/wickglow/hooks/use-reduced-motion';
import { LogoMark } from '@/components/wickglow/shared/logo';
import { fade, fonts, radius } from '@/src/theme/tokens';
import {
  APK_URL,
  APP_VERSION,
  type GallerySlide,
  BENTO,
  GALLERY,
  PHONE_SHOT,
  STRIP_ITEMS,
} from './content';
import { CalendarNotes, CalendarPreview, CandlesPreview, HeroFlame, LevelPreview, MixerPreview, SyncPreview, TasksPreview } from './app-pieces';
<<<<<<< HEAD
import globalStats from './global-stats.json';
=======
>>>>>>> origin/main
import { land } from './palette';
import { APP_PATH, LANDING_HOME_PATH } from './returning-visitor';
import { useIsClient, web } from './web-helpers';

// The web landing page at `/` (roadmap #12); the web app is at /app. The static export renders
// it to plain HTML, so it reads without JavaScript. Sizes use wrapping rows,
// max widths and CSS clamp(), not the window size, so the server render and
// the browser render match.

const TITLE = 'Wickglow: a calm lofi Pomodoro study timer';
const DESCRIPTION =
  'A calm lofi Pomodoro study timer with XP, streaks, tasks and ambient sounds. Free for Android and the web.';

<<<<<<< HEAD
// System monospace for the decorative timer-digit ring.
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
=======
// No monospace font is bundled, so this falls back to the system one.
const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
>>>>>>> origin/main

/** True when this visitor allows motion. Starts false, so the server render and the first frame are still. */
const MotionContext = createContext(false);

// react-native-web turns `animationKeyframes` into a CSS animation only in
// StyleSheet.create; in an inline style it is dropped and nothing moves. So
// the keyframes are registered here, and `loop` adds only the timing inline.
// Transforms are CSS strings: react-native-web drops the array form inside keyframes.
const FRAMES = StyleSheet.create({
  float: web({
    animationKeyframes: {
      '0%': { transform: 'translateY(0px)' },
      '50%': { transform: 'translateY(-8px)' },
      '100%': { transform: 'translateY(0px)' },
    },
  }),
  // A hero ember drifting up and back, brightening on the way.
  drift: web({
    animationKeyframes: {
      '0%': { transform: 'translate(0px, 0px)', opacity: 0.25 },
      '50%': { transform: 'translate(12px, -26px)', opacity: 0.9 },
      '100%': { transform: 'translate(0px, 0px)', opacity: 0.25 },
    },
  }),
  // The gallery's timer bar, filling once from the left.
  fill: web({ animationKeyframes: { '0%': { transform: 'scaleX(0)' }, '100%': { transform: 'scaleX(1)' } } }),
});
type Frames = (typeof FRAMES)[keyof typeof FRAMES];

function loop(frames: Frames, seconds: number, delaySeconds = 0, timing = 'ease-in-out') {
  return [frames, web({
    animationDuration: `${seconds}s`,
    animationDelay: `${delaySeconds}s`,
    animationIterationCount: 'infinite',
    animationTimingFunction: timing,
    animationFillMode: 'both',
  })];
}

/**
 * Whether the mouse is over an element, and the props that track it. Only on
 * a device that can hover, so a tap on a phone never leaves a card lifted.
 */
function useHover() {
  const [hovered, setHovered] = useState(false);
  const props = {
    onMouseEnter: () => {
      if (typeof matchMedia !== 'undefined' && matchMedia('(hover: hover)').matches) setHovered(true);
    },
    onMouseLeave: () => setHovered(false),
  } as object;
  return [hovered, props] as const;
}

/**
 * A View that fades in and rises when it scrolls into view. Anything already on
 * screen at load stays put, and with no JavaScript, reduced motion or no
 * IntersectionObserver the content simply shows, so nothing is ever hidden for good.
 */
function Reveal({
  children,
  style,
  delay = 0,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
<<<<<<< HEAD
=======
  /** A card: under the mouse it warms its border and lifts (motion allowed). */
  lift?: boolean;
>>>>>>> origin/main
}) {
  const motion = useContext(MotionContext);
  const ref = useRef<React.ComponentRef<typeof View>>(null);
  const [phase, setPhase] = useState<'visible' | 'hidden' | 'shown'>('visible');

  // Once the entrance has played, drop its slow transition.
  useEffect(() => {
    if (phase !== 'shown') return undefined;
    const timer = setTimeout(() => setPhase('visible'), delay + 750);
    return () => clearTimeout(timer);
  }, [delay, phase]);

<<<<<<< HEAD
=======
  const liftProps = lift ? hoverProps : {};

>>>>>>> origin/main
  useEffect(() => {
    const node = ref.current as unknown as HTMLElement | null;
    if (!motion || Platform.OS !== 'web' || !node || typeof IntersectionObserver === 'undefined') {
      setPhase('visible');
      return;
    }
    // On screen, or already scrolled past, when the page loads: leave it be.
    if (node.getBoundingClientRect().top < window.innerHeight) return;
    setPhase('hidden');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPhase('shown');
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [motion]);

  const phaseStyle =
    phase === 'hidden'
      ? web({ opacity: 0, transform: [{ translateY: 28 }] })
      : phase === 'shown'
        ? web({
            opacity: 1,
            transform: [{ translateY: 0 }],
            transitionProperty: 'opacity, transform',
            transitionDuration: '700ms',
            transitionDelay: `${delay}ms`,
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          })
        : null;

  return (
<<<<<<< HEAD
    <View ref={ref} style={[style, phaseStyle]}>
=======
    <View
      ref={ref}
      {...liftProps}
      style={[
        style,
        lift && styles.lift,
        phaseStyle,
        lift && hovered && styles.liftOn,
        lift && hovered && motion && styles.liftUp,
      ]}
    >
>>>>>>> origin/main
      {children}
    </View>
  );
}

function formatGlobalStat(totalMinutes: number, totalSessions: number): string | null {
  if (totalSessions < 10 && totalMinutes < 60) return null;
  const hours = Math.round(totalMinutes / 60);
  const focusPart =
    hours > 0
      ? `${hours.toLocaleString('en-US')} ${hours === 1 ? 'hour' : 'hours'} of quiet focus`
      : `${totalMinutes.toLocaleString('en-US')} minutes of quiet focus`;
  return `${focusPart}  ·  ${totalSessions.toLocaleString('en-US')} candles burned`;
}

export function LandingPage() {
  useFonts({
    [fonts.time]: Outfit_200ExtraLight,
    [fonts.timeLight]: Outfit_300Light,
    [fonts.timeRegular]: Outfit_400Regular,
    [fonts.timeMedium]: Outfit_500Medium,
    // The app's own pieces in the feature cards use these.
    [fonts.body]: Figtree_400Regular,
    [fonts.bodyMedium]: Figtree_500Medium,
    [fonts.bodySemibold]: Figtree_600SemiBold,
  });
  const isClient = useIsClient();
  const { width } = useWindowDimensions();
  const compact = isClient && width < 640;
  const stacked = isClient && width < 860;
  const motion = !useReducedMotion();
  // Known only after hydration, so the server render (and every non-Android visitor) leads with the browser app.
  const android = isClient && typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);
<<<<<<< HEAD
  const globalStat = formatGlobalStat(globalStats.totalMinutes, globalStats.totalSessions);
=======
>>>>>>> origin/main

  return (
    <MotionContext.Provider value={motion}>
    <ScrollView
      style={[styles.page, motion && web({ scrollBehavior: 'smooth' })]}
      contentContainerStyle={styles.pageContent}
    >
      {/* React 19 lifts these into <head>, in the static export and in the browser. */}
      <title>{TITLE}</title>
      <meta name="description" content={DESCRIPTION} />
      <meta property="og:title" content={TITLE} />
      <meta property="og:description" content={DESCRIPTION} />
      <meta property="og:type" content="website" />

      {/* Hero: a full-height screen with the glowing ring behind the copy. */}
      <View style={styles.hero}>
        <View style={styles.fx} pointerEvents="none" aria-hidden>
          <View style={styles.ring} />
          <Text style={styles.ascii}>{ASCII}</Text>
          {EMBERS.map((ember, index) => (
            <View
              key={index}
              style={[
                styles.ember,
                { left: ember.left, top: ember.top, width: ember.size, height: ember.size },
                motion && loop(FRAMES.drift, ember.seconds, ember.delay),
              ]}
            />
          ))}
        </View>

        <View style={styles.header}>
          {/* `/?home`, so a returning visitor is not sent on to the app. */}
          <Anchor href={LANDING_HOME_PATH} style={styles.brand}>
            <LogoMark size={22} />
            <Text style={styles.brandText}>Wickglow</Text>
          </Anchor>
          <View style={styles.nav}>
            {compact ? null : (
              <>
                <TextLink href="#features" style={styles.navLink} label="Features" />
                <TextLink href="#android" style={styles.navLink} label="Android" />
              </>
            )}
            <Anchor href={APP_PATH} style={[styles.button, styles.buttonSmall, styles.ghost]} hoverStyle={styles.ghostOn}>
              <Text style={[styles.buttonText, styles.buttonTextSmall]}>Open the app</Text>
            </Anchor>
          </View>
        </View>

        <View style={styles.heroCenter}>
          <HeroFlame />
<<<<<<< HEAD
          {globalStat ? <Text style={styles.heroStat}>{globalStat}</Text> : null}
=======
>>>>>>> origin/main
          <Text role="heading" aria-level={1} style={styles.heroTitle}>
            Get the work done.
          </Text>
          <Text style={styles.heroBody}>
            A calm focus timer with lofi music, rain sounds and a candle that burns while you work.
          </Text>
          <View style={styles.actions}>
            {android ? (
              <>
                <DownloadButton primary />
                <BrowserButton />
              </>
            ) : (
              <>
                <BrowserButton primary />
                <DownloadButton />
              </>
            )}
          </View>
<<<<<<< HEAD
=======
        </View>

        <View style={styles.pills}>
          {STRIP_ITEMS.map((label) => (
            <View key={label} style={styles.pill}>
              <View style={styles.pillDot} />
              <Text style={styles.pillText}>{label}</Text>
            </View>
          ))}
>>>>>>> origin/main
        </View>

        <Text style={styles.heroMeta}>{STRIP_ITEMS.join('  ·  ')}</Text>
      </View>

      {/* Gallery */}
      <View style={[styles.section, styles.demo]}>
        <SectionHeading title="Press start and stay on task" />
        <Reveal>
          <Gallery slides={GALLERY} />
        </Reveal>
      </View>

      {/* What's inside */}
      <View id="features" style={[styles.section, styles.features]}>
        <SectionHeading title="Everything a study session needs, nothing it doesn't." align="start" />
        <View style={styles.bentoGrid}>
          <View style={styles.bentoRow}>
            <Reveal style={[styles.bento, styles.bentoCandle]}>
              <View style={styles.bentoSplit}>
                <View style={styles.bentoText}>
                  <BentoCopy title={BENTO.candle.title} body={BENTO.candle.body} />
                </View>
                <CandlesPreview times={BENTO.candle.times} />
              </View>
            </Reveal>
            <Reveal style={[styles.bento, styles.bentoXp]} delay={90}>
              <LevelPreview />
              <BentoCopy title={BENTO.xp.title} body={BENTO.xp.body} />
            </Reveal>
          </View>
          <View style={styles.bentoRow}>
            <Reveal style={[styles.bento, styles.bentoTasks]}>
              <TasksPreview />
              <BentoCopy title={BENTO.tasks.title} body={BENTO.tasks.body} />
            </Reveal>
            <Reveal style={[styles.bento, styles.bentoSounds]} delay={90}>
              <MixerPreview />
              <BentoCopy title={BENTO.sounds.title} body={BENTO.sounds.body} />
            </Reveal>
          </View>
          <View style={styles.bentoRow}>
            <Reveal style={[styles.bento, styles.bentoCalendar]}>
              <View style={styles.bentoSplit}>
                <CalendarPreview />
                <View style={styles.bentoText}>
                  <BentoCopy title={BENTO.calendar.title} body={BENTO.calendar.body} />
                  <CalendarNotes />
                </View>
              </View>
            </Reveal>
            <Reveal style={[styles.bento, styles.bentoSync]} delay={90}>
              <SyncPreview />
              <BentoCopy title={BENTO.sync.title} body={BENTO.sync.body} />
            </Reveal>
          </View>
        </View>
      </View>

      {/* Android */}
      <View id="android" style={styles.androidSection}>
        <Reveal style={[styles.android, stacked && styles.androidStacked]}>
          <View style={stacked ? styles.androidTextStacked : styles.androidText}>
            <Text role="heading" aria-level={2} style={[styles.sectionTitle, stacked && styles.center]}>
              Get Wickglow for Android
            </Text>
            <Text style={[styles.text, styles.androidBody, stacked && styles.center]}>
              Not on Google Play yet. Download the APK and allow installs from your browser the first time.
            </Text>
            <View style={[styles.actions, styles.actionsLeft, stacked && styles.actionsCentered]}>
              <DownloadButton primary />
              <BrowserButton />
            </View>
            <Text style={[styles.version, stacked && styles.center]}>v{APP_VERSION} · APK file on Google Drive</Text>
          </View>
          <PhoneShot />
        </Reveal>
      </View>

      {/* No Reveal: at the very bottom the footer can never scroll far enough in to trigger it. */}
      <View role="contentinfo" style={[styles.footer, compact && styles.footerCompact]}>
        <Text style={styles.footerName}>Wickglow</Text>
        <View style={[styles.footerLinks, compact && styles.footerLinksCompact]}>
          <TextLink href="/privacy" style={styles.navLink} label="Privacy" />
        </View>
      </View>
    </ScrollView>
    </MotionContext.Provider>
  );
}

function ActionButton({ href, external, primary, label }: { href: string; external?: boolean; primary?: boolean; label: string }) {
  return (
    <Anchor
      href={href}
      external={external}
      style={[styles.button, primary ? styles.primary : styles.ghost]}
      hoverStyle={primary ? styles.primaryOn : styles.ghostOn}
    >
      <Text style={[styles.buttonText, primary && styles.primaryText]}>{label}</Text>
    </Anchor>
  );
}

function DownloadButton({ primary }: { primary?: boolean }) {
  return <ActionButton href={APK_URL} external primary={primary} label="Download for Android" />;
}

function BrowserButton({ primary }: { primary?: boolean }) {
  return <ActionButton href={APP_PATH} primary={primary} label="Open in browser" />;
}

/**
 * A real `<a>` on web. react-native-web renders a View with `href` as an
 * anchor. Plain anchors, not expo-router's Link, because /privacy is a
 * static file in `public/`, not an app route, so a client-side navigation to
 * it would land on the not-found screen.
 */
function Anchor({
  href,
  external = false,
  style,
  hoverStyle,
  children,
}: {
  href: string;
  external?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Added while the mouse is over the link. */
  hoverStyle?: StyleProp<ViewStyle>;
  /** Content, or a function of whether the mouse is over the link (to recolor text). */
  children: React.ReactNode | ((hovered: boolean) => React.ReactNode);
}) {
  const [hovered, hoverProps] = useHover();
  const webLink = {
    href,
    role: 'link',
    hrefAttrs: external ? { target: '_blank', rel: 'noopener noreferrer' } : undefined,
  } as object;
  return (
    <View {...webLink} {...hoverProps} style={[styles.link, style, hovered && hoverStyle]}>
      {typeof children === 'function' ? children(hovered) : children}
    </View>
  );
}

/** A text link that brightens under the mouse. */
function TextLink({ href, external, style, label }: { href: string; external?: boolean; style: StyleProp<TextStyle>; label: string }) {
  return (
    <Anchor href={href} external={external}>
      {(hovered) => <Text style={[style, styles.linkText, hovered && styles.linkTextOn]}>{label}</Text>}
    </Anchor>
  );
}

/**
 * One browser-style window of screenshots that loops forever. Swipe or scroll sideways,
 * press the arrows, or pick a tab; past the last slide it carries on to the first,
 * and back from the first to the last. It is a plain horizontal scroller with CSS
 * scroll snapping, so touch swiping, trackpads and keyboard scrolling all work. The
 * window takes the exact shape of the screenshots, so nothing is cropped or padded.
 *
 * The loop is a copy of the last slide before the first and a copy of the first
 * after the last. When a scroll settles on a copy, the view jumps (without
 * animating) to the real slide it copies, which looks identical, so it never
 * rewinds across the whole strip.
 */
const AUTO_SECONDS = 6;
// How many 140ms pauses (about a second) the tabs wait for an arrow, tab or
// autoplay scroll to arrive before trusting wherever the strip stopped.
const HEADING_MAX_WAITS = 7;

function Gallery({ slides }: { slides: readonly GallerySlide[] }) {
  const motion = useContext(MotionContext);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const count = slides.length;
  // Position in the strip of count + 2 panels: 0 is the copy of the last slide,
  // 1 to count are the real slides, count + 1 is the copy of the first.
  const rawRef = useRef(1);
  // Where an arrow press is heading, so quick presses add up instead of counting once.
  const pendingRef = useRef<number | null>(null);
  // Where a scroll the page started (arrow, tab, autoplay) is heading, until it settles.
  const headingRef = useRef<number | null>(null);
  // How many pauses that scroll has waited through without arriving.
  const headingWaitsRef = useRef(0);
  // Where the last scroll event put the strip.
  const lastRawRef = useRef(1);
  const widthRef = useRef(0);
  const [index, setIndex] = useState(0);
  // The window's width in pixels. Percentage widths do not resolve inside a
  // horizontal scroller, so each panel is sized in pixels once this is measured;
  // until then the first real slide fills the window, which is what the server renders.
  const [stageWidth, setStageWidth] = useState(0);
  // Autoplay: moves on every AUTO_SECONDS while the gallery is on screen, pauses
  // under the mouse, and stops for good once the visitor picks a slide themselves.
  const wrapRef = useRef<React.ComponentRef<typeof View>>(null);
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);
  const [hovered, hoverProps] = useHover();
  const running = motion && auto && inView && !hovered && stageWidth > 0;

  const panels = [
    { key: `${slides[count - 1].id}-before`, slide: slides[count - 1] },
    ...slides.map((slide) => ({ key: slide.id, slide })),
    { key: `${slides[0].id}-after`, slide: slides[0] },
  ];

  const realIndex = (raw: number) => (((raw - 1) % count) + count) % count;

  const scrollToRaw = (raw: number, animated: boolean) => {
    rawRef.current = raw;
    headingRef.current = animated ? raw : null;
    headingWaitsRef.current = 0;
    setIndex(realIndex(raw));
    scroller.current?.scrollTo({ x: raw * widthRef.current, animated });
  };

  const step = (direction: 1 | -1) => {
    let base = pendingRef.current ?? rawRef.current;
    // Already on (or heading to) a copy at either end: jump to the real slide
    // it copies, which looks the same, and step on from there, so the press
    // is not lost against the end of the strip.
    if (base + direction > count + 1 || base + direction < 0) {
      base = base === 0 ? count : 1;
      scrollToRaw(base, false);
    }
    const target = base + direction;
    pendingRef.current = target;
    scrollToRaw(target, motion);
  };

  // Once scrolling has stopped on a copy, jump to the real slide it copies.
  const normalize = () => {
    if (rawRef.current === 0) scrollToRaw(count, false);
    else if (rawRef.current === count + 1) scrollToRaw(1, false);
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement } = event.nativeEvent;
    if (layoutMeasurement.width <= 0) return;
    const raw = Math.round(contentOffset.x / layoutMeasurement.width);
    lastRawRef.current = raw;
    // While an arrow, tab or autoplay scroll is on its way, the tab and caption
    // stay on the slide it is heading to. Following the scroll position would
    // flick them back to the old slide and forward again on the way.
    if (headingRef.current === null) {
      rawRef.current = raw;
      setIndex(realIndex(raw));
    }
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(settleScroll, 140);
  };

  // Scrolling has paused. A scroll the page started counts as done only once
  // the strip is on its target (a pause before it gets there is not the end),
  // or after HEADING_MAX_WAITS pauses, when it trusts wherever the strip stopped.
  const settleScroll = () => {
    const heading = headingRef.current;
    if (heading !== null) {
      if (lastRawRef.current !== heading && headingWaitsRef.current < HEADING_MAX_WAITS) {
        headingWaitsRef.current += 1;
        settle.current = setTimeout(settleScroll, 140);
        return;
      }
      headingRef.current = null;
      rawRef.current = lastRawRef.current;
      setIndex(realIndex(lastRawRef.current));
    }
    pendingRef.current = null;
    normalize();
  };

  // The visitor takes over: autoplay stops, and the tabs follow their scroll from now on.
  const takeOver = () => {
    setAuto(false);
    headingRef.current = null;
  };

  // A sideways trackpad or wheel scroll is the visitor choosing a slide.
  const onWheel = (event: { nativeEvent: WheelEvent }) => {
    if (Math.abs(event.nativeEvent.deltaX) > Math.abs(event.nativeEvent.deltaY)) takeOver();
  };

  const onLayout = (event: LayoutChangeEvent) => {
    widthRef.current = event.nativeEvent.layout.width;
    setStageWidth(event.nativeEvent.layout.width);
  };

  // Start on the first real slide, and keep the same slide in view after a resize.
  useEffect(() => {
    if (stageWidth > 0) scroller.current?.scrollTo({ x: rawRef.current * stageWidth, animated: false });
  }, [stageWidth]);

  useEffect(
    () => () => {
      if (settle.current) clearTimeout(settle.current);
    },
    [],
  );

  // Autoplay only counts while at least part of the window is on screen.
  useEffect(() => {
    const node = wrapRef.current as unknown as HTMLElement | null;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver((entries) => setInView(entries.some((entry) => entry.isIntersecting)), {
      threshold: 0.4,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // The latest `step`, for the autoplay timer.
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => stepRef.current(1), AUTO_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [index, running]);

  return (
    // Keyboard focus on a gallery control is the visitor taking over, so autoplay stops for good.
    <View ref={wrapRef} {...hoverProps} {...({ onFocus: () => setAuto(false) } as object)}>
      <View style={styles.browser}>
<<<<<<< HEAD
=======
        <View style={styles.browserBar}>
          <View style={styles.browserDots}>
            <View style={styles.browserDot} />
            <View style={styles.browserDot} />
            <View style={styles.browserDot} />
          </View>
          <Text numberOfLines={1} style={styles.address} aria-hidden>
            {GALLERY_ADDRESS}
          </Text>
          {/* Balances the dots so the address sits in the middle. */}
          <View style={styles.browserDots} />
        </View>
>>>>>>> origin/main
        {/* A swipe is the visitor choosing a slide, so autoplay stops. */}
        <View style={styles.viewport} onTouchStart={takeOver} {...({ onWheel } as object)}>
          <ScrollView
            ref={scroller}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={onScroll}
            onLayout={onLayout}
            style={[styles.scroller, { aspectRatio: slides[0].ratio }]}
          >
            {panels.map(({ key, slide }, position) => {
              const width = (stageWidth > 0 ? stageWidth : position === 1 ? '100%' : 0) as ViewStyle['width'];
              const isCopy = position === 0 || position === count + 1;
              return (
                <View key={key} style={[styles.slide, { width }]} aria-hidden={isCopy || undefined}>
                  <Image
                    source={slide.source}
                    alt={isCopy ? '' : slide.alt}
                    resizeMode="cover"
                    style={styles.slideFill}
                  />
                </View>
              );
            })}
          </ScrollView>
          <Pressable
            role="button"
            aria-label="Previous screenshot"
            onPress={() => {
              setAuto(false);
              step(-1);
            }}
            style={[styles.arrow, styles.arrowLeft]}
          >
            <ChevronLeftIcon size={22} color={land.text} />
          </Pressable>
          <Pressable
            role="button"
            aria-label="Next screenshot"
            onPress={() => {
              setAuto(false);
              step(1);
            }}
            style={[styles.arrow, styles.arrowRight]}
          >
            <ChevronIcon size={22} color={land.text} />
          </Pressable>
        </View>
      </View>
      <View style={styles.tabs} role="tablist" aria-label="App views">
        {slides.map((slide, position) => {
          const on = position === index;
          return (
            <Pressable
              key={slide.id}
              role="tab"
              aria-selected={on}
              aria-label={`Show the ${slide.label} screenshot`}
              onPress={() => {
                // A tab names its slide outright: an arrow press still settling must not add to it.
                pendingRef.current = null;
                setAuto(false);
                scrollToRaw(position + 1, motion);
              }}
              style={[styles.tab, on && styles.tabOn]}
            >
              <Text style={[styles.tabText, on && styles.tabTextOn]}>{slide.label}</Text>
              {/* How long until autoplay moves on: fills once, then starts over on the next slide. */}
              {on && running ? (
                <View
                  key={index}
                  pointerEvents="none"
                  style={[styles.tabTimer, FRAMES.fill, web({ animationDuration: `${AUTO_SECONDS}s`, animationTimingFunction: 'linear', animationFillMode: 'both' })]}
                />
              ) : null}
            </Pressable>
          );
        })}
      </View>
      {/* Autoplay changes are not announced; a slide the visitor picks is. */}
      <Text style={styles.caption} aria-live={running ? 'off' : 'polite'}>
        {slides[index]?.caption}
      </Text>
    </View>
  );
}

/** The phone screenshot in a device frame. It floats gently. */
function PhoneShot() {
  const motion = useContext(MotionContext);
  return (
    <View style={[styles.phone, motion && loop(FRAMES.float, 7)]}>
      <View style={[styles.phoneScreen, { aspectRatio: PHONE_SHOT.ratio }]}>
        <Image source={PHONE_SHOT.source} alt={PHONE_SHOT.alt} resizeMode="cover" style={styles.slideFill} />
      </View>
    </View>
  );
}

function SectionHeading({ title, align = 'center' }: { title: string; align?: 'center' | 'start' }) {
  const start = align === 'start';
  return (
    <Reveal style={[styles.sectionHead, start && styles.sectionHeadStart]}>
      <Text role="heading" aria-level={2} style={[styles.sectionTitle, !start && styles.center]}>
        {title}
      </Text>
    </Reveal>
  );
}

/** A card's title and short text. */
function BentoCopy({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.bentoCopy}>
      <Text role="heading" aria-level={3} style={styles.bentoTitle}>
        {title}
      </Text>
      <Text style={styles.text}>{body}</Text>
    </View>
  );
}

// Fixed pseudo-random digits and embers, so the server render and the browser match.
const random = (() => {
  let seed = 11;
  return () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
})();

const ASCII = (() => {
  const chars = '0123456789:.:.·  ';
  return Array.from({ length: 60 }, () =>
    Array.from({ length: 200 }, () => chars[Math.floor(random() * chars.length)]).join(''),
  ).join('\n');
})();

const EMBERS = Array.from({ length: 12 }, () => ({
  left: `${(random() * 100).toFixed(1)}%`,
  top: `${(10 + random() * 85).toFixed(1)}%`,
  size: 2 + random() * 3,
  seconds: 5 + random() * 6,
  delay: -random() * 8,
})) as { left: `${number}%`; top: `${number}%`; size: number; seconds: number; delay: number }[];

const MAX = 1120;
// Half-width and half-height of the hero ring. Its colour stops are percentages of these.
const RING_SIZE = 'ellipse max(330px, min(720px, 74vw)) 720px at 50% 50%';

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: land.bg,
  },
  pageContent: {
    alignItems: 'center',
    overflow: 'hidden',
  },

  // Hero
  hero: web({
    width: '100%',
    minHeight: '100vh',
    overflow: 'hidden',
    // react-native-web drops a background with two gradients, so the ring is its own layer (`ring`).
    backgroundImage: `linear-gradient(to bottom, ${land.heroTop}, ${land.heroMid} 70%, ${land.heroBottom})`,
  }),
  fx: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  // The glowing ring: dark core, rust, bright orange, fading out 720px from the centre.
  // On a narrow screen it narrows into a tall ellipse (RING_SIZE), so the orange
  // stays at the screen's edges instead of falling off them.
  ring: web({
    ...StyleSheet.absoluteFill,
    backgroundImage: `radial-gradient(${RING_SIZE}, #26160c 0, #26160c 40.3%, #5c2c10 51.4%, #e06d1e 59%, #8a3c12 70.8%, rgba(90,44,16,0) 100%)`,
  }),
  // Faint timer digits, shown only in a band around the ring.
  ascii: web({
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    color: land.accent,
    opacity: 0.5,
    fontFamily: MONO,
    fontSize: 13,
    lineHeight: 20,
    letterSpacing: 2,
    whiteSpace: 'pre',
    maskImage: `radial-gradient(${RING_SIZE}, transparent 0, transparent 41.7%, #000 51.4%, #000 62.5%, transparent 88.9%)`,
  }),
  ember: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.5,
    backgroundColor: land.accent,
    boxShadow: `0 0 8px 2px ${fade('#FFA046', 0.5)}`,
  },
  header: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    paddingTop: 28,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandText: {
    color: land.text,
    fontFamily: fonts.timeRegular,
    fontSize: 19,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
  },
  navLink: {
    color: land.link,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  heroCenter: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
<<<<<<< HEAD
  },
  heroStat: {
    marginTop: 4,
    marginBottom: 14,
    color: land.faint,
    fontFamily: fonts.body,
    fontVariant: ['tabular-nums'],
    fontSize: 13,
    letterSpacing: 0.3,
    textAlign: 'center',
=======
>>>>>>> origin/main
  },
  heroTitle: web({
    color: land.text,
    fontFamily: fonts.timeLight,
    fontSize: 'clamp(44px, 6vw, 80px)',
    lineHeight: 'clamp(44px, 6vw, 80px)',
    letterSpacing: -2,
    textAlign: 'center',
  }),
  heroBody: web({
    marginTop: 24,
    maxWidth: 480,
    color: land.textSoft,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 29,
    textAlign: 'center',
    textWrap: 'pretty',
  }),
  actions: {
    marginTop: 36,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  actionsLeft: {
    marginTop: 32,
    justifyContent: 'flex-start',
  },
  actionsCentered: {
    justifyContent: 'center',
  },

  // Buttons
  button: {
    minHeight: 48,
    paddingHorizontal: 26,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSmall: {
    minHeight: 44,
    paddingHorizontal: 20,
  },
  buttonText: web({
    color: land.text,
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
    whiteSpace: 'nowrap',
  }),
  buttonTextSmall: {
    fontSize: 14,
  },
  primary: {
    backgroundColor: land.text,
  },
  primaryOn: {
    backgroundColor: '#FFFFFF',
  },
  primaryText: {
    color: land.ink,
  },
  ghost: web({
    backgroundColor: fade(land.wash, 0.06),
    borderWidth: 1,
    borderColor: fade(land.line, 0.22),
  }),
  ghostOn: {
    backgroundColor: fade(land.wash, 0.12),
  },
  // Every landing link eases its hover changes.
  link: web({
    transitionProperty: 'background-color, border-color',
    transitionDuration: '220ms',
    transitionTimingFunction: 'ease-out',
  }),
  linkText: web({
    transitionProperty: 'color',
    transitionDuration: '220ms',
  }),
  linkTextOn: {
    color: '#FFFFFF',
  },

<<<<<<< HEAD
  // Quiet metadata line at the foot of the hero.
  heroMeta: {
    color: land.muted,
    fontFamily: fonts.body,
    fontSize: 13,
    letterSpacing: 0.3,
    textAlign: 'center',
    paddingHorizontal: 24,
    paddingBottom: 36,
=======
  // Pills at the foot of the hero.
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingBottom: 36,
  },
  pill: web({
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: fade(land.line, 0.18),
    backgroundColor: fade('#1A0F08', 0.62),
    backdropFilter: 'blur(10px)',
  }),
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: land.accent,
  },
  pillText: {
    color: '#F3E5D6',
    fontFamily: fonts.body,
    fontSize: 14,
>>>>>>> origin/main
  },

  // Sections
  section: {
    width: '100%',
    maxWidth: MAX,
    paddingHorizontal: 24,
  },
  demo: web({
    paddingTop: 'clamp(96px, 14vw, 160px)',
  }),
  features: web({
    paddingTop: 'clamp(96px, 14vw, 160px)',
    paddingBottom: 'clamp(72px, 10vw, 120px)',
  }),
  sectionHead: {
    alignItems: 'center',
    marginBottom: 56,
  },
  sectionHeadStart: {
    alignItems: 'flex-start',
    maxWidth: 620,
  },
  sectionTitle: web({
    color: land.text,
    fontFamily: fonts.timeLight,
    fontSize: 'clamp(30px, 3.4vw, 42px)',
    lineHeight: 'clamp(36px, 4.1vw, 50px)',
    letterSpacing: -0.8,
    textWrap: 'balance',
  }),
  center: {
    textAlign: 'center',
  },
  text: {
    color: land.muted,
<<<<<<< HEAD
=======
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
  },

  // Gallery: a browser-style window around the shots.
  browser: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: fade(land.line, 0.14),
    backgroundColor: land.windowBg,
    boxShadow: `0 40px 120px ${fade(land.glow, 0.18)}`,
  },
  browserBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: fade(land.line, 0.08),
  },
  browserDots: {
    width: 46,
    flexDirection: 'row',
    gap: 8,
  },
  browserDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: fade(land.line, 0.18),
  },
  address: {
    flexShrink: 1,
    paddingVertical: 4,
    paddingHorizontal: 16,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: fade(land.wash, 0.05),
    color: land.faint,
>>>>>>> origin/main
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
  },
<<<<<<< HEAD

  // Gallery: a clean framed viewport around the shots.
  browser: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: fade(land.line, 0.14),
    backgroundColor: land.windowBg,
    boxShadow: `0 40px 120px ${fade(land.glow, 0.18)}`,
  },
=======
>>>>>>> origin/main
  viewport: {
    overflow: 'hidden',
  },
  scroller: web({
    width: '100%',
    flexGrow: 0,
    scrollSnapType: 'x mandatory',
  }),
  slide: web({
    height: '100%',
    overflow: 'hidden',
    scrollSnapAlign: 'start',
    scrollSnapStop: 'always',
  }),
  // A local image keeps its own pixel size unless told otherwise, so fill its box explicitly.
  slideFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  arrow: web({
    position: 'absolute',
    top: '50%',
    marginTop: -22,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: fade(land.bg, 0.55),
    borderWidth: 1,
    borderColor: fade(land.line, 0.14),
    backdropFilter: 'blur(12px)',
    cursor: 'pointer',
  }),
  arrowLeft: {
    left: 14,
  },
  arrowRight: {
    right: 14,
  },
  tabs: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    marginTop: 28,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: fade(land.line, 0.14),
  },
  tab: web({
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: radius.pill,
    cursor: 'pointer',
    transitionProperty: 'background-color',
    transitionDuration: '250ms',
  }),
  tabOn: {
    backgroundColor: land.text,
  },
  // The autoplay timer under the active tab's label.
  tabTimer: web({
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 6,
    height: 2,
    borderRadius: 1,
    backgroundColor: fade(land.ink, 0.35),
    transformOrigin: 'left',
  }),
  tabText: web({
    color: land.link,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    whiteSpace: 'nowrap',
  }),
  tabTextOn: {
    color: land.ink,
  },
  caption: web({
    alignSelf: 'center',
    maxWidth: 440,
    minHeight: 48,
    marginTop: 16,
    color: land.muted,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
    textWrap: 'balance',
  }),

  // Features: the bento grid of the app's own pieces.
  bentoGrid: {
    gap: 16,
  },
  bentoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  // Each card's flexBasis is the width it wants on a wide screen. React Native's
  // flexShrink defaults to 0, so without these two a card wider than a phone
  // keeps that width and spills off the right edge.
  bento: web({
    flexShrink: 1,
    minWidth: 0,
    padding: 'clamp(20px, 4vw, 28px)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: fade(land.line, 0.1),
    backgroundColor: fade(land.wash, 0.035),
    justifyContent: 'space-between',
    gap: 24,
  }),
<<<<<<< HEAD
=======
  // Hover on a feature card (`Reveal lift`): the border warms and the card rises a little.
  lift: web({
    cursor: 'default',
    transitionProperty: 'transform, border-color, box-shadow',
    transitionDuration: '300ms',
    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
  }),
  liftOn: {
    borderColor: fade(land.accent, 0.38),
    boxShadow: `0 18px 48px ${fade('#000000', 0.45)}`,
  },
  liftUp: {
    transform: [{ translateY: -4 }],
  },
>>>>>>> origin/main
  // Cards with a picture beside the text align both to the top; the others keep the picture on top and the text at the bottom.
  bentoCandle: { flexGrow: 1.7, flexBasis: 420, justifyContent: 'flex-start' },
  bentoXp: { flexGrow: 1, flexBasis: 250 },
  bentoTasks: { flexGrow: 1, flexBasis: 320 },
  bentoSounds: { flexGrow: 1, flexBasis: 320 },
  bentoCalendar: { flexGrow: 1.15, flexBasis: 520, justifyContent: 'flex-start' },
  bentoSync: { flexGrow: 1, flexBasis: 340, justifyContent: 'flex-start' },
  bentoSplit: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: 24,
    rowGap: 18,
  },
  bentoText: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    flexBasis: 200,
    gap: 12,
  },
  bentoCopy: {
    gap: 8,
  },
  bentoTitle: {
    color: land.text,
    fontFamily: fonts.timeRegular,
    fontSize: 18,
    lineHeight: 24,
  },
<<<<<<< HEAD

  // Android
  androidSection: web({
    width: '100%',
    alignItems: 'center',
    paddingTop: 'clamp(72px, 10vw, 120px)',
    paddingBottom: 'clamp(96px, 14vw, 160px)',
    paddingHorizontal: 24,
    backgroundImage: `radial-gradient(ellipse at 70% 60%, ${fade('#D6782C', 0.3)} 0, transparent 55%)`,
  }),
  android: {
    width: '100%',
    maxWidth: 1000,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 64,
  },
  androidStacked: {
    flexDirection: 'column',
    gap: 48,
  },
  androidText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 420,
    minWidth: 0,
  },
  androidTextStacked: {
    width: '100%',
    alignItems: 'center',
  },
  androidBody: {
    marginTop: 16,
    maxWidth: 440,
  },
  version: {
    marginTop: 14,
    color: land.faint,
    fontFamily: fonts.body,
    fontVariant: ['tabular-nums'],
    fontSize: 13,
  },
  phone: {
    width: 'clamp(200px, 60vw, 250px)' as unknown as number,
    flexShrink: 0,
    padding: 10,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: fade(land.line, 0.18),
    backgroundColor: land.phoneBg,
    boxShadow: `0 40px 100px ${fade(land.glow, 0.28)}`,
  },
=======
  badge: {
    alignSelf: 'flex-start',
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: fade(land.line, 0.16),
  },
  badgeText: {
    color: '#D6C4B2',
    fontFamily: fonts.body,
    fontSize: 12,
  },

  // Android
  androidSection: web({
    width: '100%',
    alignItems: 'center',
    paddingTop: 'clamp(72px, 10vw, 120px)',
    paddingBottom: 'clamp(96px, 14vw, 160px)',
    paddingHorizontal: 24,
    backgroundImage: `radial-gradient(ellipse at 70% 60%, ${fade('#D6782C', 0.3)} 0, transparent 55%)`,
  }),
  android: {
    width: '100%',
    maxWidth: 1000,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 64,
  },
  androidStacked: {
    flexDirection: 'column',
    gap: 48,
  },
  androidText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 420,
    minWidth: 0,
  },
  androidTextStacked: {
    width: '100%',
    alignItems: 'center',
  },
  androidBody: {
    marginTop: 16,
    maxWidth: 440,
  },
  version: {
    marginTop: 14,
    color: land.faint,
    fontFamily: MONO,
    fontSize: 12,
  },
  phone: {
    width: 'clamp(200px, 60vw, 250px)' as unknown as number,
    flexShrink: 0,
    padding: 10,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: fade(land.line, 0.18),
    backgroundColor: land.phoneBg,
    boxShadow: `0 40px 100px ${fade(land.glow, 0.28)}`,
  },
>>>>>>> origin/main
  phoneScreen: {
    width: '100%',
    borderRadius: 32,
    overflow: 'hidden',
    backgroundColor: land.heroTop,
  },

  // Footer
  footer: {
    width: '100%',
    maxWidth: 1080,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 20,
    paddingTop: 28,
    paddingBottom: 40,
    paddingHorizontal: 24,
    borderTopWidth: 1,
    borderTopColor: fade(land.line, 0.12),
  },
  footerCompact: {
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 12,
    paddingTop: 24,
    paddingBottom: 32,
  },
  footerName: {
    color: land.muted,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  footerLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 24,
    rowGap: 12,
  },
  footerLinksCompact: {
    justifyContent: 'center',
  },
});
