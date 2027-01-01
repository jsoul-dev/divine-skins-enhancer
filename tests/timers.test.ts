import assert from 'node:assert/strict';
import test from 'node:test';
import { installTimerAccelerator, isAppBundleStack, isCountdownDelay } from '@/timers';

test('isCountdownDelay accepts 100ms-15000ms delays only', () => {
  assert.equal(isCountdownDelay(100), true);
  assert.equal(isCountdownDelay(1000), true);
  assert.equal(isCountdownDelay(10000), true);
  assert.equal(isCountdownDelay(15000), true);
  assert.equal(isCountdownDelay(50), false);
  assert.equal(isCountdownDelay(30000), false);
  assert.equal(isCountdownDelay(Number.NaN), false);
});

test('isAppBundleStack matches first-party /assets/ callers and excludes Turnstile, Sentry internals, and third-party scripts', () => {
  assert.equal(
    isAppBundleStack('Error\n at tick (https://divineskins.gg/assets/index-v2-abc.js:10:5)'),
    true,
  );
  // Firefox/Safari stack format
  assert.equal(
    isAppBundleStack('tick@https://divineskins.gg/assets/DownloadModal-v2-xyz.js:10:5'),
    true,
  );
  // App bundle wrapped by Sentry + inline userscript frame on page URL
  assert.equal(
    isAppBundleStack(
      'Error\n at getStack (https://divineskins.gg/mods/lol:1:200)\n at r (https://divineskins.gg/assets/index-v2-r5KwgIFN.js:74:1)\n at tick (https://divineskins.gg/assets/CatalogRoute-v2-CC1NS989.js:12:4)',
    ),
    true,
  );
  // Turnstile wrapped by Sentry
  assert.equal(
    isAppBundleStack(
      'Error\n at fn (https://challenges.cloudflare.com/turnstile/v0/api.js:2:1)\n at r (https://divineskins.gg/assets/index-v2-abc.js:74:1)',
    ),
    false,
  );
  // Third-party ad/analytics callers wrapped by Sentry in /assets/index-v2-*.js
  assert.equal(
    isAppBundleStack(
      'Error\n at r (https://divineskins.gg/assets/index-v2-r5KwgIFN.js:74:1)\n at load (https://htlbid.com/v3/divineskins.gg/aditude-loader.js:1:200)',
    ),
    false,
  );
  assert.equal(
    isAppBundleStack(
      'Error\n at r (https://divineskins.gg/assets/index-v2-r5KwgIFN.js:74:1)\n at gtag (https://www.googletagmanager.com/gtag/js?id=G-53DQYT6V0B:1:1)',
    ),
    false,
  );
  // Sentry's own background outcome flusher
  assert.equal(
    isAppBundleStack(
      'Error\n at sendEnvelope (https://divineskins.gg/assets/index-v2-r5KwgIFN.js:66:1)\n at _flushOutcomes (https://divineskins.gg/assets/index-v2-r5KwgIFN.js:67:1)',
    ),
    false,
  );
  // Our own extension frame above /assets/ is allowed for first-party app callers
  assert.equal(
    isAppBundleStack(
      'Error\n at host.setTimeout (chrome-extension://abc/divine-skins-enhancer.user.js:99:1)\n at r (https://divineskins.gg/assets/index-v2-r5KwgIFN.js:74:1)\n at tick (https://divineskins.gg/assets/DownloadModal-v2-xyz.js:12:4)',
    ),
    true,
  );
  // Sibling userscript/extension (e.g. video-enhancer) calling setTimeout through Sentry is excluded
  assert.equal(
    isAppBundleStack(
      'Error\n at host.setTimeout (chrome-extension://abc/divine-skins-enhancer.user.js:99:1)\n at r (https://divineskins.gg/assets/index-v2-r5KwgIFN.js:74:1)\n at pollVideo (chrome-extension://abc/video-enhancer.user.js:42:5)',
    ),
    false,
  );
  // Inline page recovery script without any /assets/ frame
  assert.equal(
    isAppBundleStack('Error\n at recover (https://divineskins.gg/mods/lol:120:5)'),
    false,
  );
  assert.equal(isAppBundleStack('Error\n at thirdParty (https://example.com/ad.js:1:1)'), false);
});

test('installTimerAccelerator fast-forwards recent /assets/ intervals when countdown activates', async () => {
  const scheduled: Array<{ fn: () => void; delay: number; cleared: boolean; id: number }> = [];
  let nextId = 1;

  const host = {
    setTimeout(fn: TimerHandler, delay?: number) {
      const id = nextId++;
      scheduled.push({ fn: fn as () => void, delay: Number(delay ?? 0), cleared: false, id });
      return id as unknown as ReturnType<typeof window.setTimeout>;
    },
    clearTimeout(id?: ReturnType<typeof window.setTimeout>) {
      const found = scheduled.find((item) => item.id === (id as unknown as number));
      if (found) found.cleared = true;
    },
    setInterval(fn: TimerHandler, delay?: number) {
      return host.setTimeout(fn, delay);
    },
    clearInterval(id?: ReturnType<typeof window.setInterval>) {
      host.clearTimeout(id as unknown as ReturnType<typeof window.setTimeout>);
    },
  } as unknown as typeof window;

  let currentStack = 'Error\n at countdown (https://divineskins.gg/assets/Download-123.js:1:1)';
  const accelerator = installTimerAccelerator(host, {
    getStack: () => currentStack,
    now: () => 1000,
    fastTickMs: 4,
  });

  // 1. App timer created just before modal detection uses normal 1000ms delay initially
  let ticks = 0;
  const intervalId = host.setInterval(() => {
    ticks += 1;
  }, 1000);
  assert.equal(scheduled.at(-1)?.delay, 1000);

  // 2. Activating countdown cancels the 1000ms wait and reschedules at 4ms
  accelerator.setCountdownActive(true);
  assert.equal(scheduled[0].cleared, true);
  assert.equal(scheduled.at(-1)?.delay, 4);

  // Running the accelerated tick increments counter and schedules another 4ms tick
  scheduled.at(-1)!.fn();
  assert.equal(ticks, 1);
  assert.equal(scheduled.at(-1)?.delay, 4);

  // 3. Deactivating countdown restores normal 1000ms cadence
  accelerator.setCountdownActive(false);
  scheduled.at(-1)!.fn();
  assert.equal(ticks, 2);
  assert.equal(scheduled.at(-1)?.delay, 1000);

  host.clearInterval(intervalId);
  assert.equal(scheduled.at(-1)?.cleared, true);

  // 4. Cloudflare Turnstile callers bypass acceleration completely
  currentStack = 'Error\n at fn (https://challenges.cloudflare.com/turnstile/v0/api.js:2:1)';
  accelerator.setCountdownActive(true);
  host.setTimeout(() => {}, 1000);
  assert.equal(scheduled.at(-1)?.delay, 1000);
});
