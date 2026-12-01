import { Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold } from '@expo-google-fonts/figtree';
import { Outfit_200ExtraLight, Outfit_300Light, Outfit_400Regular, Outfit_500Medium } from '@expo-google-fonts/outfit';
import { useFonts } from 'expo-font';
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useReducedMotion } from '@/components/wickglow/hooks/use-reduced-motion';
import { ChevronIcon, DownloadIcon, FlameIcon } from '@/components/wickglow/shared/icons';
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
import globalStats from './global-stats.json';
import { land } from './palette';
import { APP_PATH, LANDING_HOME_PATH } from './returning-visitor';
import { useIsClient, web } from './web-helpers';

// The web landing page at `/` (roadmap #12); the web app is at /app. The static export renders
// it to plain HTML, so it reads without JavaScript. Sizes use wrapping rows,
// max widths and CSS clamp(), not the window size, so the server render and
// the browser render match.

const TITLE = 'Wickglow: lofi Pomodoro study timer for Android and web';
const DESCRIPTION =
  'A Pomodoro study timer with 14 lofi tracks, 9 ambient sound loops, tasks, XP, and streaks. Free for Android and the web.';

// System monospace for the decorative timer-digit ring.
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

// react-native-web turns `animationKeyframes` into a CSS animation only in
// StyleSheet.create; in an inline style it is dropped and nothing moves.
const FRAMES = StyleSheet.create({
  heroEnter: web({
    animationKeyframes: {
      '0%': { opacity: 0.01, transform: 'translateY(14px)' },
      '100%': { opacity: 1, transform: 'translateY(0px)' },
    },
  }),
  fadeSwap: web({
    animationKeyframes: {
      '0%': { opacity: 0.35, transform: 'scale(0.992)' },
      '100%': { opacity: 1, transform: 'scale(1)' },
    },
  }),
  ringBreathe: web({
    animationKeyframes: {
      '0%': { opacity: 0.62, transform: 'scale(0.985)' },
      '50%': { opacity: 0.78, transform: 'scale(1.02)' },
      '100%': { opacity: 0.62, transform: 'scale(0.985)' },
    },
  }),
  pulseRing: web({
    animationKeyframes: {
      '0%': { opacity: 0.75, transform: 'scale(1)' },
      '70%': { opacity: 0, transform: 'scale(2.4)' },
      '100%': { opacity: 0, transform: 'scale(2.4)' },
    },
  }),
  eqBar: web({
    animationKeyframes: {
      '0%': { transform: 'scaleY(0.35)' },
      '50%': { transform: 'scaleY(1)' },
      '100%': { transform: 'scaleY(0.4)' },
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
});
type Frames = (typeof FRAMES)[keyof typeof FRAMES];

function loop(frames: Frames, seconds: number, delaySeconds = 0, timing = 'ease-in-out') {
  return [
    frames,
    web({
      animationDuration: `${seconds}s`,
      animationDelay: `${delaySeconds}s`,
      animationIterationCount: 'infinite',
      animationTimingFunction: timing,
      animationFillMode: 'both',
    }),
  ];
}

function enter(active: boolean, delayMs: number, durationMs = 520) {
  if (!active) return null;
  return [
    FRAMES.heroEnter,
    web({
      animationDuration: `${durationMs}ms`,
      animationDelay: `${delayMs}ms`,
      animationTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      animationFillMode: 'both',
    }),
  ];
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

function splitGlobalStat(totalMinutes: number, totalSessions: number): { hoursValue: string; hoursLabel: string; sessionsValue: string; sessionsLabel: string } | null {
  if (totalSessions < 10 && totalMinutes < 60) return null;
  const hours = Math.round(totalMinutes / 60);
  if (hours > 0) {
    return {
      hoursValue: hours.toLocaleString('en-US'),
      hoursLabel: hours === 1 ? 'hour of focus' : 'hours of focus',
      sessionsValue: totalSessions.toLocaleString('en-US'),
      sessionsLabel: 'candles burned',
    };
  }
  return {
    hoursValue: totalMinutes.toLocaleString('en-US'),
    hoursLabel: 'minutes of focus',
    sessionsValue: totalSessions.toLocaleString('en-US'),
    sessionsLabel: 'candles burned',
  };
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
  const animateHero = isClient && motion;
  // Known only after hydration, so the server render (and every non-Android visitor) leads with the browser app.
  const android = isClient && typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);
  const stat = splitGlobalStat(globalStats.totalMinutes, globalStats.totalSessions);

  return (
    <ScrollView
      style={[styles.page, motion && web({ scrollBehavior: 'smooth' })]}
      contentContainerStyle={styles.pageContent}
    >
      {/* React 19 lifts these into <head>, in the static export and in the browser. */}
      <title>{TITLE}</title>
      <meta name="description" content={DESCRIPTION} />
      <meta name="theme-color" content={land.bg} />
      <meta name="page-type" content="software" />
      <meta name="site-kind" content="software" />
      <meta property="og:title" content={TITLE} />
      <meta property="og:description" content={DESCRIPTION} />
      <meta property="og:type" content="website" />

      {/* Elevated frosted top navigation bar aligned to the page container edges. */}
      <View role="banner" style={[styles.navBar, compact && styles.navBarCompact]}>
        <View style={[styles.wrap, styles.headerRow]}>
          <Anchor href="#main-content" style={styles.skipLink} hoverStyle={styles.skipLinkVisible}>
            <Text style={styles.skipLinkText}>Skip to content</Text>
          </Anchor>

          {/* `/?home`, so a returning visitor is not sent on to the app. */}
          <Anchor href={LANDING_HOME_PATH} style={styles.brand}>
            <View style={styles.brandMarkWrap}>
              <View style={styles.brandGlow} pointerEvents="none" />
              <LogoMark size={22} />
            </View>
            <Text style={styles.brandText}>Wickglow</Text>
            {!compact ? (
              <View style={styles.versionBadge}>
                <Text style={styles.versionBadgeText}>v{APP_VERSION}</Text>
              </View>
            ) : null}
          </Anchor>

          <View style={styles.nav}>
            {!compact ? (
              <View style={styles.navPillGroup}>
                <TextLink href="#preview" style={styles.navLink} label="Preview" underline />
                <TextLink href="#features" style={styles.navLink} label="Features" underline />
                <TextLink href="#android" style={styles.navLink} label="Android" underline />
              </View>
            ) : null}
            <Anchor
              href={APP_PATH}
              style={[styles.button, styles.buttonSmall, styles.primary, styles.navCta]}
              hoverStyle={styles.primaryOn}
            >
              {(hovered) => (
                <View style={styles.buttonInner}>
                  <Text style={[styles.buttonText, styles.buttonTextSmall, styles.primaryText]}>Open in browser</Text>
                  <View style={[styles.arrowShift, hovered && styles.arrowShiftOn]}>
                    <ChevronIcon size={13} color={land.ink} />
                  </View>
                </View>
              )}
            </Anchor>
          </View>
        </View>
      </View>

      <View id="main-content" role="main" style={styles.main}>
        {/* Hero: one full-height screen with the glowing ring behind the copy. */}
        <View style={[styles.hero, compact && styles.heroCompact]}>
          <View style={styles.fx} pointerEvents="none" aria-hidden>
            <View style={[styles.ring, compact && styles.ringCompact, motion && loop(FRAMES.ringBreathe, 6)]} />
            <Text style={[styles.ascii, compact && styles.asciiCompact]}>{RING_TEXT}</Text>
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

          <View style={[styles.wrap, styles.heroCenter]}>
            <View style={[styles.flameWrap, compact && styles.flameWrapCompact, enter(animateHero, 0, 480)]}>
              <HeroFlame />
            </View>

            {stat ? (
              <View style={[styles.statPill, enter(animateHero, 60, 480)]}>
                <View style={styles.liveDotWrap} aria-hidden>
                  {motion ? <View style={[styles.liveDotRing, loop(FRAMES.pulseRing, 2.4)]} /> : null}
                  <View style={styles.liveDotCore} />
                </View>
                <Text style={styles.statPillText}>
                  <Text style={styles.statValue}>{stat.hoursValue}</Text> {stat.hoursLabel}
                  <Text style={styles.statSep}>  ·  </Text>
                  <Text style={styles.statValue}>{stat.sessionsValue}</Text> {stat.sessionsLabel}
                </Text>
              </View>
            ) : null}

            <Text role="heading" aria-level={1} style={[styles.heroTitle, enter(animateHero, 110, 560)]}>
              Lofi Pomodoro study timer for Android and web
            </Text>

            <Text style={[styles.heroBody, enter(animateHero, 180, 520)]}>
              Run 25-minute focus sessions beside a burning candle, 14 lofi tracks, and 9 ambient sound loops. Works in your browser with no account.
            </Text>

            <View style={[styles.actions, compact && styles.actionsCompact, enter(animateHero, 240, 520)]}>
              {android ? (
                <>
                  <DownloadButton primary fullWidth={compact} />
                  <BrowserButton fullWidth={compact} />
                </>
              ) : (
                <>
                  <BrowserButton primary fullWidth={compact} />
                  <DownloadButton fullWidth={compact} />
                </>
              )}
            </View>

            <View style={[styles.heroMetaWrap, enter(animateHero, 310, 500)]}>
              <Text style={styles.heroMeta}>{STRIP_ITEMS.join('  ·  ')}</Text>
            </View>
          </View>
        </View>

        {/* Product preview: click-only mode switcher inside a framed desktop window. */}
        <View id="preview" style={[styles.wrap, styles.section, styles.previewSection]}>
          <SectionHeading title="Switch between timer, tasks, and music" align="start" />
          <ProductPreview slides={GALLERY} stacked={stacked} motion={isClient && motion} />
        </View>

        {/* Features: asymmetric 12-column bento grid aligned to the exact container edges. */}
        <View id="features" style={[styles.wrap, styles.section, styles.featuresSection]}>
          <SectionHeading title="Built for focus sessions, tasks, and streaks" align="start" />
          <View
            style={[
              styles.bentoGrid,
              web({
                display: 'grid',
                gridTemplateColumns: stacked ? 'minmax(0, 1fr)' : 'repeat(12, minmax(0, 1fr))',
                gap: 20,
              }),
            ]}
          >
            <BentoCard span={stacked ? 1 : 7}>
              <View style={styles.bentoSplit}>
                <View style={styles.bentoText}>
                  <BentoCopy title={BENTO.candle.title} body={BENTO.candle.body} />
                </View>
                <CandlesPreview times={BENTO.candle.times} />
              </View>
            </BentoCard>

            <BentoCard span={stacked ? 1 : 5} variant="accent">
              <View style={styles.cardHeaderRow}>
                <FlameIcon size={15} color={land.ink} />
                <Text style={[styles.cardEyebrow, styles.cardEyebrowInverted]}>Daily progression</Text>
              </View>
              <View style={styles.bentoInset}>
                <LevelPreview />
              </View>
              <BentoCopy title={BENTO.xp.title} body={BENTO.xp.body} inverted />
            </BentoCard>

            <BentoCard span={stacked ? 1 : 6} variant="recessed">
              <TasksPreview />
              <BentoCopy title={BENTO.tasks.title} body={BENTO.tasks.body} />
            </BentoCard>

            <BentoCard span={stacked ? 1 : 6} variant="warm">
              <View style={styles.cardHeaderRow}>
                <EqualizerBars active={motion} />
                <Text style={styles.cardEyebrow}>Audio mixer</Text>
              </View>
              <MixerPreview />
              <BentoCopy title={BENTO.sounds.title} body={BENTO.sounds.body} />
            </BentoCard>

            <BentoCard span={stacked ? 1 : 7}>
              <View style={styles.bentoSplit}>
                <CalendarPreview />
                <View style={styles.bentoText}>
                  <BentoCopy title={BENTO.calendar.title} body={BENTO.calendar.body} />
                  <CalendarNotes />
                </View>
              </View>
            </BentoCard>

            <BentoCard span={stacked ? 1 : 5} variant="recessed">
              <View style={styles.cardHeaderRow}>
                <View style={styles.liveDotWrap} aria-hidden>
                  {motion ? <View style={[styles.liveDotRing, styles.liveDotRingGreen, loop(FRAMES.pulseRing, 2.6)]} /> : null}
                  <View style={[styles.liveDotCore, styles.liveDotCoreGreen]} />
                </View>
                <Text style={styles.cardEyebrow}>Optional cloud sync</Text>
              </View>
              <SyncPreview />
              <BentoCopy title={BENTO.sync.title} body={BENTO.sync.body} />
            </BentoCard>
          </View>
        </View>

        {/* Android */}
        <View id="android" style={styles.androidSection}>
          <View style={[styles.wrap, styles.android, stacked && styles.androidStacked]}>
            <View style={stacked ? styles.androidTextStacked : styles.androidText}>
              <Text role="heading" aria-level={2} style={[styles.sectionTitle, stacked && styles.center]}>
                Install Wickglow on Android
              </Text>
              <Text style={[styles.text, styles.androidBody, stacked && styles.center]}>
                Not on Google Play yet. Download the APK and allow browser installs the first time.
              </Text>
              <View style={[styles.installSteps, stacked && styles.installStepsCentered]}>
                <InstallStep number="1" text="Download APK" />
                <InstallStep number="2" text="Allow browser installs" />
                <InstallStep number="3" text="Open Wickglow" />
              </View>
              <View style={[styles.actions, styles.actionsLeft, stacked && styles.actionsCentered, compact && styles.actionsCompact]}>
                <DownloadButton primary fullWidth={compact} icon />
                <BrowserButton fullWidth={compact} />
              </View>
              <Text style={[styles.version, stacked && styles.center]}>v{APP_VERSION} · APK on Google Drive</Text>
            </View>
            <PhoneShot />
          </View>
        </View>
      </View>

      {/* Footer aligned to the same container edges. */}
      <View role="contentinfo" style={[styles.wrap, styles.closingWrap]}>
        <View style={[styles.footer, compact && styles.footerCompact]}>
          <Anchor href={LANDING_HOME_PATH} style={styles.brand}>
            <LogoMark size={18} />
            <Text style={styles.footerName}>Wickglow</Text>
          </Anchor>
          <View style={[styles.footerLinks, compact && styles.footerLinksCompact]}>
            <TextLink href="#preview" style={styles.navLink} label="Preview" underline />
            <TextLink href="#features" style={styles.navLink} label="Features" underline />
            <TextLink href="#android" style={styles.navLink} label="Android" underline />
            <TextLink href="/privacy" style={styles.navLink} label="Privacy" underline />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function EqualizerBars({ active }: { active: boolean }) {
  return (
    <View style={styles.eqWrap} aria-hidden>
      {[0, 0.18, 0.34].map((delay, idx) => (
        <View
          key={idx}
          style={[
            styles.eqBar,
            active && loop(FRAMES.eqBar, 0.75, delay, 'ease-in-out'),
          ]}
        />
      ))}
    </View>
  );
}

function InstallStep({ number, text }: { number: string; text: string }) {
  return (
    <View style={styles.installStep}>
      <View style={styles.installStepNum}>
        <Text style={styles.installStepNumText}>{number}</Text>
      </View>
      <Text style={styles.installStepText}>{text}</Text>
    </View>
  );
}

type BentoVariant = 'default' | 'recessed' | 'warm' | 'accent';

function BentoCard({
  children,
  span,
  variant = 'default',
}: {
  children: React.ReactNode;
  span: number;
  variant?: BentoVariant;
}) {
  const [hovered, hoverProps] = useHover();
  const variantStyles: Record<BentoVariant, [ViewStyle | null, ViewStyle]> = {
    default: [null, styles.bentoHover],
    recessed: [styles.bentoRecessed, styles.bentoRecessedHover],
    warm: [styles.bentoWarm, styles.bentoWarmHover],
    accent: [styles.bentoAccent, styles.bentoAccentHover],
  };
  const [surfaceStyle, hoverStyle] = variantStyles[variant];
  return (
    <View
      {...hoverProps}
      style={[
        styles.bento,
        surfaceStyle,
        span > 1 && web({ gridColumn: `span ${span}` }),
        hovered && hoverStyle,
      ]}
    >
      {children}
    </View>
  );
}

function ActionButton({
  href,
  external,
  primary,
  fullWidth,
  label,
  showArrow,
  showDownload,
}: {
  href: string;
  external?: boolean;
  primary?: boolean;
  fullWidth?: boolean;
  label: string;
  showArrow?: boolean;
  showDownload?: boolean;
}) {
  return (
    <Anchor
      href={href}
      external={external}
      style={[styles.button, primary ? styles.primary : styles.ghost, fullWidth && styles.buttonFull]}
      hoverStyle={primary ? styles.primaryOn : styles.ghostOn}
    >
      {(hovered) => (
        <View style={styles.buttonInner}>
          {showDownload ? (
            <DownloadIcon size={15} color={primary ? land.ink : land.text} />
          ) : null}
          <Text style={[styles.buttonText, primary && styles.primaryText]}>{label}</Text>
          {showArrow ? (
            <View style={[styles.arrowShift, hovered && styles.arrowShiftOn]}>
              <ChevronIcon size={14} color={primary ? land.ink : land.text} />
            </View>
          ) : null}
        </View>
      )}
    </Anchor>
  );
}

function DownloadButton({ primary, fullWidth, icon }: { primary?: boolean; fullWidth?: boolean; icon?: boolean }) {
  return (
    <ActionButton
      href={APK_URL}
      external
      primary={primary}
      fullWidth={fullWidth}
      showDownload={icon}
      label="Download for Android"
    />
  );
}

function BrowserButton({ primary, fullWidth }: { primary?: boolean; fullWidth?: boolean }) {
  return (
    <ActionButton
      href={APP_PATH}
      primary={primary}
      fullWidth={fullWidth}
      showArrow
      label="Open in browser"
    />
  );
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
  hoverStyle?: StyleProp<ViewStyle>;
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

/** A text link that brightens under the mouse and optionally draws a 1px underline. */
function TextLink({
  href,
  external,
  style,
  label,
  underline = false,
}: {
  href: string;
  external?: boolean;
  style: StyleProp<TextStyle>;
  label: string;
  underline?: boolean;
}) {
  return (
    <Anchor href={href} external={external} style={styles.textLinkHit}>
      {(hovered) => (
        <View style={styles.textLinkInner}>
          <Text style={[style, styles.linkText, hovered && styles.linkTextOn]}>{label}</Text>
          {underline ? <View style={[styles.linkUnderline, hovered && styles.linkUnderlineOn]} /> : null}
        </View>
      )}
    </Anchor>
  );
}

/**
 * Click-only product preview switcher. Tabs and summary sit above the framed
 * desktop window—no autoplay timer, no carousel arrows, and no caption below the image.
 */
function ProductPreview({ slides, stacked, motion }: { slides: readonly GallerySlide[]; stacked: boolean; motion: boolean }) {
  const [index, setIndex] = useState(0);
  const current = slides[index] ?? slides[0];

  return (
    <View style={styles.previewWrap}>
      <View style={[styles.previewToolbar, stacked && styles.previewToolbarStacked]}>
        <View style={styles.tabs} role="tablist" aria-label="App views">
          {slides.map((slide, position) => {
            const on = position === index;
            return (
              <Pressable
                key={slide.id}
                role="tab"
                aria-selected={on}
                aria-label={`Show ${slide.label} view`}
                onPress={() => setIndex(position)}
                style={[styles.tab, on && styles.tabOn]}
              >
                <Text style={[styles.tabText, on && styles.tabTextOn]}>{slide.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.previewSummary, stacked && styles.previewSummaryStacked]}>{current.caption}</Text>
      </View>

      <View style={styles.browser}>
        <View style={styles.browserChrome}>
          <View style={styles.browserDots} aria-hidden>
            <View style={styles.browserDot} />
            <View style={styles.browserDot} />
            <View style={styles.browserDot} />
          </View>
          <Text style={styles.browserTitle}>Wickglow — {current.label}</Text>
          <Anchor href={APP_PATH} style={styles.browserLaunch}>
            {(hovered) => (
              <Text style={[styles.browserLaunchText, hovered && styles.linkTextOn]}>Launch →</Text>
            )}
          </Anchor>
        </View>
        <View
          key={current.id}
          style={[
            styles.previewFrame,
            { aspectRatio: current.ratio },
            motion && [FRAMES.fadeSwap, web({ animationDuration: '240ms', animationTimingFunction: 'ease-out' })],
          ]}
        >
          <Image source={current.source} alt={current.alt} resizeMode="cover" style={styles.slideFill} />
        </View>
      </View>
    </View>
  );
}

/** The phone screenshot in a static device frame with subtle hover elevation. */
function PhoneShot() {
  const [hovered, hoverProps] = useHover();
  return (
    <View {...hoverProps} style={[styles.phone, hovered && styles.phoneHover]}>
      <View style={[styles.phoneScreen, { aspectRatio: PHONE_SHOT.ratio }]}>
        <Image source={PHONE_SHOT.source} alt={PHONE_SHOT.alt} resizeMode="cover" style={styles.slideFill} />
      </View>
    </View>
  );
}

function SectionHeading({ title, align = 'center' }: { title: string; align?: 'center' | 'start' }) {
  const start = align === 'start';
  return (
    <View style={[styles.sectionHead, start && styles.sectionHeadStart]}>
      <Text role="heading" aria-level={2} style={[styles.sectionTitle, !start && styles.center]}>
        {title}
      </Text>
    </View>
  );
}

/** A card's title and short text. */
function BentoCopy({ title, body, inverted = false }: { title: string; body: string; inverted?: boolean }) {
  return (
    <View style={styles.bentoCopy}>
      <Text role="heading" aria-level={3} style={[styles.bentoTitle, inverted && styles.bentoTitleInverted]}>
        {title}
      </Text>
      <Text style={[styles.text, inverted && styles.bentoBodyInverted]}>{body}</Text>
    </View>
  );
}

// Fixed pseudo-random pattern and embers, so the server render and the browser match.
const random = (() => {
  let seed = 11;
  return () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
})();

const RING_TOKENS = ['25:00', 'focus', '05:00', 'rain', '15:00', 'lofi', 'break', 'fire', 'cafe', '·'];

const RING_TEXT = Array.from({ length: 52 }, (_, row) =>
  Array.from({ length: 22 }, (__, col) => RING_TOKENS[(row * 5 + col) % RING_TOKENS.length]).join('   '),
).join('\n');

const EMBERS = Array.from({ length: 12 }, () => ({
  left: `${(random() * 100).toFixed(1)}%`,
  top: `${(10 + random() * 85).toFixed(1)}%`,
  size: 2 + random() * 3,
  seconds: 5 + random() * 6,
  delay: -random() * 8,
})) as { left: `${number}%`; top: `${number}%`; size: number; seconds: number; delay: number }[];

const MAX = 1160;
// Radius of the hero ring (true circle). Its colour stops are percentages of this radius.
const RING_SIZE = 'circle max(360px, min(680px, 52vw)) at 50% 50%';
const RING_SIZE_COMPACT = 'circle 560px at 50% 50%';

function ringGradient(size: string): string {
  return `radial-gradient(${size}, rgba(38,22,12,0.9) 0, rgba(38,22,12,0.9) 52%, #5c2c10 59%, #d9681b 66%, #8a3c12 77%, rgba(90,44,16,0) 100%)`;
}

function asciiMask(size: string): string {
  return `radial-gradient(${size}, transparent 0, transparent 52%, #000 61%, #000 69%, transparent 88%)`;
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: land.bg,
  },
  pageContent: web({
    alignItems: 'center',
    overflowX: 'hidden',
    backgroundColor: land.bg,
    backgroundImage: [
      `linear-gradient(to bottom, ${land.heroTop} 0px, ${land.heroMid} 320px, transparent 820px)`,
      `radial-gradient(circle 780px at 50% 42%, ${fade('#D6782C', 0.1)} 0%, transparent 70%)`,
      `radial-gradient(ellipse 900px 600px at 20% 64%, ${fade('#C4631E', 0.08)} 0%, transparent 70%)`,
      `radial-gradient(ellipse 800px 600px at 80% 86%, ${fade('#D6782C', 0.12)} 0%, transparent 65%)`,
    ].join(', '),
  }),
  main: {
    width: '100%',
    alignItems: 'center',
  },
  wrap: {
    width: '100%',
    maxWidth: MAX,
    paddingHorizontal: 24,
    alignSelf: 'center',
  },

  // Transparent top navigation bar floating over the hero
  navBar: web({
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 76,
    zIndex: 10,
    justifyContent: 'center',
  }),
  navBarCompact: web({
    height: 64,
  }),
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  skipLink: web({
    position: 'absolute',
    left: 24,
    top: -100,
    backgroundColor: land.text,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.sm,
    zIndex: 20,
  }),
  skipLinkVisible: web({
    top: 12,
  }),
  skipLinkText: {
    color: land.ink,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
  },
  brandMarkWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandGlow: web({
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundImage: `radial-gradient(circle, ${fade(land.accent, 0.28)} 0%, transparent 72%)`,
  }),
  brandText: {
    color: land.text,
    fontFamily: fonts.timeRegular,
    fontSize: 19,
    letterSpacing: -0.2,
  },
  versionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: fade(land.line, 0.16),
    backgroundColor: fade(land.wash, 0.04),
  },
  versionBadgeText: {
    color: land.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  navPillGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: fade(land.line, 0.1),
    backgroundColor: fade(land.wash, 0.03),
  },
  navLink: {
    color: land.link,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  navCta: {
    paddingHorizontal: 16,
  },
  textLinkHit: {
    minHeight: 44,
    justifyContent: 'center',
  },
  textLinkInner: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  linkUnderline: web({
    height: 1,
    width: '100%',
    marginTop: 2,
    backgroundColor: land.accent,
    transform: 'scaleX(0)',
    transformOrigin: 'left',
    transitionProperty: 'transform',
    transitionDuration: '160ms',
    transitionTimingFunction: 'ease-out',
  }),
  linkUnderlineOn: web({
    transform: 'scaleX(1)',
  }),

  // Transparent top navigation bar floating over the hero
  navBar: web({
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 76,
    zIndex: 10,
    justifyContent: 'center',
  }),
  navBarCompact: web({
    height: 64,
  }),
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  skipLink: web({
    position: 'absolute',
    left: 24,
    top: -100,
    backgroundColor: land.text,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.sm,
    zIndex: 20,
  }),
  skipLinkVisible: web({
    top: 12,
  }),
  skipLinkText: {
    color: land.ink,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
  },
  brandMarkWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandGlow: web({
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundImage: `radial-gradient(circle, ${fade(land.accent, 0.28)} 0%, transparent 72%)`,
  }),
  brandText: {
    color: land.text,
    fontFamily: fonts.timeRegular,
    fontSize: 19,
    letterSpacing: -0.2,
  },
  versionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: fade(land.line, 0.16),
    backgroundColor: fade(land.wash, 0.04),
  },
  versionBadgeText: {
    color: land.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  navPillGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: fade(land.line, 0.1),
    backgroundColor: fade(land.wash, 0.03),
  },
  navLink: {
    color: land.link,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  navCta: {
    paddingHorizontal: 16,
  },
  textLinkHit: {
    minHeight: 44,
    justifyContent: 'center',
  },
  textLinkInner: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  linkUnderline: web({
    height: 1,
    width: '100%',
    marginTop: 2,
    backgroundColor: land.accent,
    transform: 'scaleX(0)',
    transformOrigin: 'left',
    transitionProperty: 'transform',
    transitionDuration: '160ms',
    transitionTimingFunction: 'ease-out',
  }),
  linkUnderlineOn: web({
    transform: 'scaleX(1)',
  }),

  // Hero
  hero: web({
    width: '100%',
    paddingTop: 232,
    paddingBottom: 116,
  }),
  heroCompact: web({
    paddingTop: 180,
    paddingBottom: 64,
  }),
  // Anchored so the ring's 50% midpoint (720px into the 1440px box) sits at
  // 50% + 58px of the hero—matching (paddingTop - paddingBottom) / 2 so the
  // entire flame-glow-to-metadata stack is centered inside the ring.
  fx: web({
    position: 'absolute',
    top: '50%',
    marginTop: -662,
    left: 0,
    right: 0,
    height: 1440,
    pointerEvents: 'none',
  }),
  ring: web({
    ...StyleSheet.absoluteFill,
    opacity: 0.68,
    backgroundImage: ringGradient(RING_SIZE),
  }),
  ringCompact: web({
    backgroundImage: ringGradient(RING_SIZE_COMPACT),
  }),
  // Subtle Pomodoro intervals and ambient words, masked to the outer ring.
  ascii: web({
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    color: land.accent,
    opacity: 0.1,
    fontFamily: MONO,
    fontSize: 12,
    lineHeight: 28,
    letterSpacing: 3,
    textAlign: 'center',
    whiteSpace: 'pre',
    maskImage: asciiMask(RING_SIZE),
  }),
  asciiCompact: web({
    maskImage: asciiMask(RING_SIZE_COMPACT),
  }),
  ember: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.5,
    backgroundColor: land.accent,
    boxShadow: `0 0 8px 2px ${fade('#FFA046', 0.5)}`,
  },
  heroCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  // HeroFlame's 176px box keeps 103px of upper halo room above the flame tip;
  // -73px leaves 30px of visible upper glow in flow so the flame + glow and
  // the bottom metadata line sit equidistant from the inner edges of the ring.
  flameWrap: {
    marginTop: -73,
    marginBottom: 6,
  },
  flameWrapCompact: {
    marginTop: -81,
  },

  // Highlighted global focus stat pill
  statPill: {
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: fade(land.accent, 0.32),
    backgroundColor: fade(land.accent, 0.1),
    boxShadow: `0 4px 20px ${fade(land.accent, 0.14)}`,
  },
  liveDotWrap: {
    width: 10,
    height: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveDotRing: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: land.accent,
  },
  liveDotCore: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: land.accent,
  },
  liveDotRingGreen: {
    backgroundColor: '#62D0C0',
  },
  liveDotCoreGreen: {
    backgroundColor: '#62D0C0',
  },
  statPillText: {
    color: land.textSoft,
    fontFamily: fonts.body,
    fontVariant: ['tabular-nums'],
    fontSize: 13,
    letterSpacing: 0.15,
  },
  statValue: {
    color: land.text,
    fontFamily: fonts.bodySemibold,
  },
  statSep: {
    color: land.accent,
  },

  heroTitle: web({
    maxWidth: 820,
    color: land.text,
    fontFamily: fonts.timeLight,
    fontSize: 'clamp(38px, 5.4vw, 72px)',
    lineHeight: 'clamp(42px, 5.8vw, 76px)',
    letterSpacing: -1.6,
    textAlign: 'center',
    textWrap: 'balance',
  }),
  heroBody: web({
    marginTop: 20,
    maxWidth: 580,
    color: land.textSoft,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 28,
    textAlign: 'center',
    textWrap: 'pretty',
  }),
  actions: {
    marginTop: 32,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  actionsCompact: {
    width: '100%',
    flexDirection: 'column',
  },
  actionsLeft: {
    marginTop: 28,
    justifyContent: 'flex-start',
  },
  actionsCentered: {
    justifyContent: 'center',
  },

  // Buttons
  button: {
    minHeight: 46,
    paddingHorizontal: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSmall: {
    minHeight: 44,
    paddingHorizontal: 18,
  },
  buttonFull: {
    width: '100%',
  },
  buttonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  arrowShift: web({
    transitionProperty: 'transform',
    transitionDuration: '160ms',
    transitionTimingFunction: 'ease-out',
  }),
  arrowShiftOn: web({
    transform: 'translateX(3px)',
  }),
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
  primaryOn: web({
    backgroundColor: '#FFFFFF',
    transform: 'translateY(-1px)',
  }),
  primaryText: {
    color: land.ink,
  },
  ghost: web({
    backgroundColor: fade(land.wash, 0.06),
    borderWidth: 1,
    borderColor: fade(land.line, 0.22),
  }),
  ghostOn: web({
    backgroundColor: fade(land.wash, 0.14),
    borderColor: fade(land.line, 0.36),
    transform: 'translateY(-1px)',
  }),
  // Every landing link eases its hover changes.
  link: web({
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: '200ms',
    transitionTimingFunction: 'ease-out',
  }),
  linkText: web({
    transitionProperty: 'color',
    transitionDuration: '200ms',
  }),
  linkTextOn: {
    color: '#FFFFFF',
  },

  // Quiet metadata line at the foot of the hero copy stack.
  heroMetaWrap: {
    marginTop: 24,
  },
  heroMeta: {
    color: land.muted,
    fontFamily: fonts.body,
    fontSize: 14,
    letterSpacing: 0.2,
    textAlign: 'center',
  },

  // Sections
  section: {
    width: '100%',
  },
  previewSection: web({
    paddingTop: 'clamp(56px, 7vw, 88px)',
  }),
  featuresSection: web({
    paddingTop: 'clamp(88px, 11vw, 136px)',
    paddingBottom: 'clamp(72px, 9vw, 112px)',
  }),
  sectionHead: {
    alignItems: 'center',
    marginBottom: 40,
  },
  sectionHeadStart: {
    alignItems: 'flex-start',
    maxWidth: 640,
  },
  sectionTitle: web({
    color: land.text,
    fontFamily: fonts.timeLight,
    fontSize: 'clamp(28px, 3.2vw, 40px)',
    lineHeight: 'clamp(34px, 3.8vw, 48px)',
    letterSpacing: -0.8,
    textWrap: 'balance',
  }),
  center: {
    textAlign: 'center',
  },
  text: {
    color: land.muted,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
  },

  // Product preview
  previewWrap: {
    gap: 20,
  },
  previewToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20,
  },
  previewToolbarStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 14,
  },
  tabs: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: fade(land.line, 0.14),
    backgroundColor: fade(land.wash, 0.03),
  },
  tab: web({
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: radius.pill,
    cursor: 'pointer',
    transitionProperty: 'background-color',
    transitionDuration: '200ms',
  }),
  tabOn: {
    backgroundColor: land.text,
  },
  tabText: web({
    color: land.link,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    whiteSpace: 'nowrap',
  }),
  tabTextOn: {
    color: land.ink,
  },
  previewSummary: web({
    flexShrink: 1,
    color: land.textSoft,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'right',
    maxWidth: 520,
  }),
  previewSummaryStacked: {
    textAlign: 'left',
  },
  browser: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: fade(land.line, 0.18),
    backgroundColor: land.windowBg,
    boxShadow: `0 36px 100px ${fade(land.glow, 0.2)}`,
  },
  browserChrome: {
    height: 42,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: fade(land.line, 0.1),
    backgroundColor: fade(land.wash, 0.03),
  },
  browserDots: {
    flexDirection: 'row',
    gap: 6,
  },
  browserDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: fade(land.line, 0.24),
  },
  browserTitle: {
    color: land.muted,
    fontFamily: fonts.body,
    fontSize: 13,
  },
  browserLaunch: {
    minHeight: 32,
    justifyContent: 'center',
  },
  browserLaunchText: {
    color: land.accent,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
  },
  previewFrame: {
    width: '100%',
    overflow: 'hidden',
  },
  slideFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },

  // Features: 12-column asymmetric bento grid
  bentoGrid: {
    width: '100%',
    gap: 20,
  },
  bento: web({
    padding: 'clamp(22px, 3vw, 28px)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: fade(land.line, 0.12),
    backgroundColor: fade(land.wash, 0.035),
    justifyContent: 'space-between',
    gap: 20,
    transitionProperty: 'transform, border-color, background-color',
    transitionDuration: '220ms',
    transitionTimingFunction: 'ease-out',
  }),
  bentoHover: web({
    transform: 'translateY(-2px)',
    borderColor: fade(land.line, 0.26),
    backgroundColor: fade(land.wash, 0.055),
  }),
  bentoRecessed: web({
    backgroundColor: land.windowBg,
    borderColor: fade(land.line, 0.16),
  }),
  bentoRecessedHover: web({
    transform: 'translateY(-2px)',
    backgroundColor: land.bg,
    borderColor: fade(land.line, 0.28),
  }),
  bentoWarm: web({
    backgroundColor: land.heroTop,
    borderColor: fade(land.line, 0.18),
  }),
  bentoWarmHover: web({
    transform: 'translateY(-2px)',
    backgroundColor: land.heroTop,
    borderColor: fade(land.line, 0.3),
  }),
  bentoAccent: web({
    backgroundColor: land.accent,
    borderColor: fade(land.ink, 0.14),
  }),
  bentoAccentHover: web({
    transform: 'translateY(-2px)',
    backgroundColor: land.accent,
    borderColor: fade(land.ink, 0.28),
    boxShadow: `0 8px 24px ${fade(land.accent, 0.18)}`,
  }),
  bentoInset: web({
    backgroundColor: land.windowBg,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: fade(land.ink, 0.14),
  }),
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardEyebrow: {
    color: land.muted,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    letterSpacing: 0.2,
  },
  cardEyebrowInverted: {
    color: land.ink,
  },
  eqWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 14,
  },
  eqBar: web({
    width: 3,
    height: 13,
    borderRadius: 1.5,
    backgroundColor: land.accent,
    transformOrigin: 'bottom',
  }),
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
  bentoTitleInverted: {
    color: land.ink,
  },
  bentoBodyInverted: {
    color: fade(land.ink, 0.82),
  },

  // Android
  androidSection: web({
    width: '100%',
    alignItems: 'center',
    paddingTop: 'clamp(72px, 9vw, 112px)',
    paddingBottom: 'clamp(88px, 11vw, 136px)',
  }),
  android: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 64,
  },
  androidStacked: {
    flexDirection: 'column',
    gap: 44,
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
  installSteps: {
    marginTop: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  installStepsCentered: {
    justifyContent: 'center',
  },
  installStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: fade(land.line, 0.14),
    backgroundColor: fade(land.wash, 0.04),
  },
  installStepNum: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: fade(land.accent, 0.2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  installStepNumText: {
    color: land.accent,
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  installStepText: {
    color: land.textSoft,
    fontFamily: fonts.body,
    fontSize: 13,
  },
  version: {
    marginTop: 14,
    color: land.faint,
    fontFamily: fonts.body,
    fontVariant: ['tabular-nums'],
    fontSize: 13,
  },
  phone: web({
    width: 'clamp(200px, 60vw, 250px)',
    flexShrink: 0,
    padding: 10,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: fade(land.line, 0.18),
    backgroundColor: land.phoneBg,
    boxShadow: `0 40px 100px ${fade(land.glow, 0.26)}`,
    transitionProperty: 'transform, border-color',
    transitionDuration: '220ms',
    transitionTimingFunction: 'ease-out',
  }),
  phoneHover: web({
    transform: 'translateY(-3px)',
    borderColor: fade(land.line, 0.32),
  }),
  phoneScreen: {
    width: '100%',
    borderRadius: 32,
    overflow: 'hidden',
    backgroundColor: land.heroTop,
  },

  // Footer
  closingWrap: {
    paddingTop: 12,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 20,
    paddingTop: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: fade(land.line, 0.12),
  },
  footerCompact: {
    flexDirection: 'column',
    flexWrap: 'nowrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingTop: 20,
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
    rowGap: 8,
  },
  footerLinksCompact: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
