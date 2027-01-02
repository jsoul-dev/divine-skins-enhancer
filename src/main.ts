import { startPopupObserver } from '@/observer';
import {
  applySuppressionFlags,
  injectHideStyle,
  installAdBlockDetector,
  setDownloadPageState,
  setNoAnchorAdState,
} from '@/suppression';
import { installTimerAccelerator } from '@/timers';

// 1. Suppress adblock, anchor-ad, and upsell popups immediately at document-start before site scripts run
applySuppressionFlags();
injectHideStyle();
setDownloadPageState();
setNoAnchorAdState(true);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    applySuppressionFlags();
  }
});

// 2. Install scoped /assets/ countdown accelerator (leaves Cloudflare Turnstile untouched)
const timers = installTimerAccelerator();

// 3. Observe DOM mutations synchronously before paint for zero-flash dismissal & countdown detection
const observer = startPopupObserver(timers);

// 4. Detect blocked Aditude loader scripts to cleanly collapse empty "Loading ad..." boxes
installAdBlockDetector(undefined, document, () => observer.scan());
