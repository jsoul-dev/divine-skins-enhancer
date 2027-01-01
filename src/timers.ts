import {
  FAST_TICK_MS,
  MAX_COUNTDOWN_DELAY_MS,
  MIN_COUNTDOWN_DELAY_MS,
  RECENT_TIMER_WINDOW_MS,
} from '@/const';

export interface TimerHost {
  setTimeout: typeof window.setTimeout;
  clearTimeout: typeof window.clearTimeout;
  setInterval: typeof window.setInterval;
  clearInterval: typeof window.clearInterval;
}

export interface TimerAcceleratorOptions {
  getStack?: () => string;
  now?: () => number;
  fastTickMs?: number;
}

export interface TimerAccelerator {
  readonly origSetTimeout: typeof window.setTimeout;
  readonly origClearTimeout: typeof window.clearTimeout;
  isCountdownActive(): boolean;
  setCountdownActive(active: boolean): void;
  acceleratePending(): void;
}

interface TrackedTimeout {
  realId: ReturnType<typeof window.setTimeout>;
  fn: (...args: unknown[]) => void;
  args: unknown[];
  createdAt: number;
  acceleratedCycle: number;
}

interface TrackedInterval {
  realId: ReturnType<typeof window.setTimeout>;
  fn: (...args: unknown[]) => void;
  args: unknown[];
  delay: number;
  createdAt: number;
  acceleratedCycle: number;
  cleared: boolean;
}

export function isCountdownDelay(delay: unknown): boolean {
  const d = Number(delay);
  return Number.isFinite(d) && d >= MIN_COUNTDOWN_DELAY_MS && d <= MAX_COUNTDOWN_DELAY_MS;
}

export function isAppBundleStack(stack: string): boolean {
  if (!stack) return false;
  if (stack.includes('challenges.cloudflare.com') || stack.includes('turnstile')) {
    return false;
  }
  return stack.includes('/assets/');
}

export function installTimerAccelerator(
  host: TimerHost = window,
  options: TimerAcceleratorOptions = {},
): TimerAccelerator {
  const origSetTimeout = host.setTimeout.bind(host);
  const origClearTimeout = host.clearTimeout.bind(host);
  const origSetInterval = host.setInterval.bind(host);
  const origClearInterval = host.clearInterval.bind(host);

  const getStack = options.getStack ?? (() => new Error().stack ?? '');
  const now = options.now ?? (() => Date.now());
  const fastTickMs = options.fastTickMs ?? FAST_TICK_MS;

  let countdownActive = false;
  let countdownCycle = 0;
  let nextSyntheticId = 1_000_000_000;

  const trackedTimeouts = new Map<number, TrackedTimeout>();
  const trackedIntervals = new Map<number, TrackedInterval>();

  function clearAnyTracked(id: number | undefined): boolean {
    if (typeof id !== 'number') return false;
    const timeout = trackedTimeouts.get(id);
    if (timeout) {
      trackedTimeouts.delete(id);
      origClearTimeout(timeout.realId);
      return true;
    }
    const interval = trackedIntervals.get(id);
    if (interval) {
      interval.cleared = true;
      trackedIntervals.delete(id);
      origClearTimeout(interval.realId);
      return true;
    }
    return false;
  }

  host.setTimeout = ((fn: TimerHandler, delay?: number, ...args: unknown[]) => {
    if (typeof fn !== 'function' || !isCountdownDelay(delay) || !isAppBundleStack(getStack())) {
      return origSetTimeout(fn, delay, ...args);
    }

    const d = Number(delay);
    const id = nextSyntheticId++;
    const accelerated = countdownActive;
    const callback = fn as (...cbArgs: unknown[]) => void;

    const realId = origSetTimeout(
      () => {
        trackedTimeouts.delete(id);
        callback(...args);
      },
      accelerated ? fastTickMs : d,
    );

    trackedTimeouts.set(id, {
      realId,
      fn: callback,
      args,
      createdAt: now(),
      acceleratedCycle: accelerated ? countdownCycle : 0,
    });

    return id;
  }) as typeof window.setTimeout;

  host.clearTimeout = ((id?: number) => {
    if (clearAnyTracked(id)) return;
    origClearTimeout(id);
  }) as typeof window.clearTimeout;

  host.setInterval = ((fn: TimerHandler, delay?: number, ...args: unknown[]) => {
    if (typeof fn !== 'function' || !isCountdownDelay(delay) || !isAppBundleStack(getStack())) {
      return origSetInterval(fn, delay, ...args);
    }

    const d = Number(delay);
    const id = nextSyntheticId++;
    const callback = fn as (...cbArgs: unknown[]) => void;
    const entry: TrackedInterval = {
      realId: 0 as unknown as ReturnType<typeof window.setTimeout>,
      fn: callback,
      args,
      delay: d,
      createdAt: now(),
      acceleratedCycle: countdownActive ? countdownCycle : 0,
      cleared: false,
    };

    const scheduleNext = (ms: number): void => {
      if (entry.cleared) return;
      entry.realId = origSetTimeout(() => {
        if (entry.cleared) return;
        try {
          callback(...args);
        } finally {
          if (!entry.cleared) {
            scheduleNext(countdownActive ? fastTickMs : d);
          }
        }
      }, ms);
    };

    trackedIntervals.set(id, entry);
    scheduleNext(countdownActive ? fastTickMs : d);
    return id;
  }) as typeof window.setInterval;

  host.clearInterval = ((id?: number) => {
    if (clearAnyTracked(id)) return;
    origClearInterval(id);
  }) as typeof window.clearInterval;

  function acceleratePending(): void {
    const ts = now();

    for (const [id, entry] of trackedTimeouts.entries()) {
      if (
        entry.acceleratedCycle !== countdownCycle &&
        ts - entry.createdAt <= RECENT_TIMER_WINDOW_MS
      ) {
        entry.acceleratedCycle = countdownCycle;
        origClearTimeout(entry.realId);
        entry.realId = origSetTimeout(() => {
          trackedTimeouts.delete(id);
          entry.fn(...entry.args);
        }, fastTickMs);
      }
    }

    for (const [, entry] of trackedIntervals.entries()) {
      if (
        entry.acceleratedCycle !== countdownCycle &&
        !entry.cleared &&
        ts - entry.createdAt <= RECENT_TIMER_WINDOW_MS
      ) {
        entry.acceleratedCycle = countdownCycle;
        origClearTimeout(entry.realId);
        const loop = (): void => {
          if (entry.cleared) return;
          try {
            entry.fn(...entry.args);
          } finally {
            if (!entry.cleared) {
              entry.realId = origSetTimeout(loop, countdownActive ? fastTickMs : entry.delay);
            }
          }
        };
        entry.realId = origSetTimeout(loop, fastTickMs);
      }
    }
  }

  return {
    origSetTimeout,
    origClearTimeout,
    isCountdownActive: () => countdownActive,
    setCountdownActive(active: boolean) {
      if (active) {
        if (!countdownActive) {
          countdownActive = true;
          countdownCycle += 1;
        }
        acceleratePending();
      } else {
        countdownActive = false;
      }
    },
    acceleratePending,
  };
}
