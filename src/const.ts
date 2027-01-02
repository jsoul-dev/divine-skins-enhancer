export interface PopupSpec {
  readonly id: string;
  readonly title: string;
  readonly verify: readonly string[];
  readonly fallbackButtonText?: string;
  readonly hasCountdown?: boolean;
}

export interface InlinePromoSpec {
  readonly id: string;
  readonly title: string;
  readonly bodyPhrases: readonly string[];
  readonly ctaPhrase: string;
}

export const HIDDEN_ATTR = 'data-ds-hidden';
export const COLLAPSED_ATTR = 'data-ds-collapsed';
export const NO_ANCHOR_AD_ATTR = 'data-ds-no-anchor-ad';
export const ADS_BLOCKED_ATTR = 'data-ds-ads-blocked';
export const DOWNLOAD_PAGE_ATTR = 'data-ds-download-page';
export const STYLE_ELEMENT_ID = 'ds-enhancer-style';
export const LEGACY_CACHE_KEY = '__ds_popup_suppression_v1';

export const ADBLOCK_COOKIE = 'adblockNoticeSeen=1; path=/; max-age=31536000; SameSite=Lax; Secure';
export const ADBLOCK_RELOAD_ATTEMPTS_KEY = 'adblockReloadAttempts';
export const ADBLOCK_SUPPRESSED_GIFT_KEY = 'adblockSuppressedByGift';
export const ANCHOR_AD_DISMISSED_KEY = 'anchor-ad-dismissed';
export const POST_DOWNLOAD_UPSELL_KEY = 'divinePlus.postDownloadUpsellLastShown';
export const VIDEO_UPSELL_KEY = 'divinePlus.videoUpsellShown';
export const DONATIONS_PROMPT_KEY = 'donations.promptLastShown';
export const DONATIONS_MILESTONE_KEY = 'donations.milestoneShown';
export const AD_LOADER_URL_RE = /(?:aditude-loader\.js|prebid-load\.js)/i;

export const DIALOG_SELECTOR = '[role="dialog"], [role="alertdialog"], [aria-modal="true"], dialog';
export const HOUSE_AD_SELECTOR = 'a[data-house], a[href*="src=house_ad"]';
export const HEADER_DIVINE_PLUS_SELECTOR =
  'header a[href="/divine-plus"], header a[href^="/divine-plus?"]';
export const BULK_INSTALL_SELECTOR = [
  'button[title*="Celestial" i][title*="Divine+" i]',
  'main button:has(svg.lucide-list-checks):has(svg.lucide-crown)',
].join(', ');
export const CELESTIAL_PROMO_SELECTOR =
  'main div.text-center:has(h1):has(a[href="/install-mods"], a[href^="/install-mods?"])';
export const DOWNLOAD_HERO_SPACER_SELECTOR = 'main div[class*="pt-[120px]"]';
export const AD_CONTAINER_SELECTOR = '.aditude-ad-container, [id^="pb-slot-"]';
export const AD_RAIL_MARKER_SELECTOR = `${AD_CONTAINER_SELECTOR}, ${HOUSE_AD_SELECTOR}`;
export const ANCHOR_AD_SELECTOR = [
  'iframe[id^="google_ads_iframe"]',
  'iframe[src*="doubleclick.net"]',
  'iframe[src*="googlesyndication.com"]',
  'iframe[title*="Advertisement" i]',
  '.aditude-ad-container iframe',
  '[id^="pb-slot-"] iframe',
  '[id*="htlad" i] iframe',
  '[class*="htlad" i] iframe',
  '[class*="anchor-ad" i] iframe',
].join(', ');
export const NON_CONTENT_TAGS: ReadonlySet<string> = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'TEMPLATE',
]);
export const SUPPORT_PAGE_RE =
  /^\/(support|donate|donations|divine-plus|pricing|install-mods)(?:\/|$)/i;
export const DOWNLOAD_PAGE_RE = /^\/download(?:\/|$)/i;

export const INLINE_PROMOS: readonly InlinePromoSpec[] = [
  {
    id: 'sidebar-donation-card',
    title: 'help keep divine running',
    bodyPhrases: ['donations help pay the server bill', 'run by a few people as a hobby'],
    ctaPhrase: 'support divine',
  },
  {
    id: 'download-celestial-promo',
    title: 'still installing by hand?',
    bodyPhrases: ['celestial launcher', 'one-click install'],
    ctaPhrase: 'download celestial',
  },
];

export const INLINE_PROMO_MAP: ReadonlyMap<string, InlinePromoSpec> = new Map(
  INLINE_PROMOS.map((p) => [p.title, p]),
);

export const SKIP_COUNTDOWN_RE = /skip\s+in\s*\d+\s*s/i;
export const DOWNLOAD_COUNTDOWN_RE = /ready\s+to\s+download\s+in\s*\d+\s*seconds?/i;
export const QUICK_MATCH_RE =
  /tired of waiting\?|one small ask|keep blocking ads\?|enjoying free mods\?|see what divine\+ actually does|help keep divine running|still installing|ready to download in|skip\s+in\s*\d+\s*s/i;

export const POPUPS: readonly PopupSpec[] = [
  {
    id: 'adblock-ask',
    title: 'one small ask',
    verify: ['turn off your adblocker', 'done, reload'],
  },
  {
    id: 'adblock-confirm',
    title: 'keep blocking ads?',
    verify: ['keep blocking', 'divine+'],
    fallbackButtonText: 'keep blocking',
  },
  {
    id: 'download-upsell',
    title: 'tired of waiting?',
    verify: ['get divine+', 'no waiting and no ads'],
    fallbackButtonText: 'skip',
    hasCountdown: true,
  },
  {
    id: 'post-download-upsell',
    title: 'enjoying free mods?',
    verify: ['no ads and faster downloads', '75% goes to creators'],
    fallbackButtonText: 'maybe later',
  },
  {
    id: 'video-upsell',
    title: 'see what divine+ actually does',
    verify: ['get divine+', 'maybe later'],
    fallbackButtonText: 'maybe later',
  },
];

export const TITLE_MAP: ReadonlyMap<string, PopupSpec> = new Map(POPUPS.map((p) => [p.title, p]));
export const CLOSE_TEXTS: ReadonlySet<string> = new Set(['', 'x', '×', '✕', '✖', 'close']);

export const CLICK_COOLDOWN_MS = 300;
export const MAX_RETRIES = 60;
export const FAST_TICK_MS = 4;
export const MIN_COUNTDOWN_DELAY_MS = 100;
export const MAX_COUNTDOWN_DELAY_MS = 15_000;
export const RECENT_TIMER_WINDOW_MS = 5_000;

export function normalize(str: string | null | undefined): string {
  return (str ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}
