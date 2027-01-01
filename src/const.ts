export interface PopupSpec {
  readonly id: string;
  readonly title: string;
  readonly verify: readonly string[];
  readonly fallbackButtonText?: string;
  readonly hasCountdown?: boolean;
}

export const HIDDEN_ATTR = 'data-ds-hidden';
export const STYLE_ELEMENT_ID = 'ds-enhancer-style';
export const LEGACY_CACHE_KEY = '__ds_popup_suppression_v1';

export const ADBLOCK_COOKIE = 'adblockNoticeSeen=1; path=/; max-age=31536000; SameSite=Lax; Secure';
export const POST_DOWNLOAD_UPSELL_KEY = 'divinePlus.postDownloadUpsellLastShown';
export const VIDEO_UPSELL_KEY = 'divinePlus.videoUpsellShown';
export const DONATIONS_PROMPT_KEY = 'donations.promptLastShown';

export const DIALOG_SELECTOR = '[role="dialog"], [role="alertdialog"], [aria-modal="true"], dialog';
export const NON_CONTENT_TAGS: ReadonlySet<string> = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'TEMPLATE',
]);

export const SKIP_COUNTDOWN_RE = /skip\s+in\s*\d+\s*s/i;
export const DOWNLOAD_COUNTDOWN_RE = /ready\s+to\s+download\s+in\s*\d+\s*seconds?/i;
export const QUICK_MATCH_RE =
  /tired of waiting\?|one small ask|keep blocking ads\?|ready to download in|skip\s+in\s*\d+\s*s/i;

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
