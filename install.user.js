// ==UserScript==
// @name         Divine Skins Enhancer
// @namespace    https://github.com/jsoul-dev/divine-skins-enhancer
// @version      1.4.0
// @author       jsoul-dev
// @description  Zero-flash popup suppression, instant download countdowns, and clean ad-rail collapse for divineskins.gg.
// @license      MIT
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJvbGU9ImltZyIgYXJpYS1sYWJlbGxlZGJ5PSJ0aXRsZSI+PHRpdGxlIGlkPSJ0aXRsZSI+RGl2aW5lIFNraW5zIEVuaGFuY2VyPC90aXRsZT48cmVjdCB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiIgcng9IjU2IiBmaWxsPSIjM0IyNjVDIi8+PHJlY3QgeD0iNCIgeT0iNCIgd2lkdGg9IjI0OCIgaGVpZ2h0PSIyNDgiIHJ4PSI1MiIgZmlsbD0iIzE2MTMyMCIvPjxnIGlkPSJzeW1ib2wiPjxwYXRoIGZpbGw9IiNGMEMyNzQiIGQ9Ik04MCA4Mi40IFE5Mi4yIDExNS44IDExOCAxMjggUTkyLjIgMTQwLjIgODAgMTczLjYgUTY3LjggMTQwLjIgNDIgMTI4IFE2Ny44IDExNS44IDgwIDgyLjQgWiIvPjxwYXRoIGZpbGw9IiM4QjQ0RTgiIGQ9Ik02Ni40IDU4IEM4Ny43IDU4IDEwMi45IDYyLjYgMTE1IDc0LjggTDE2OC4yIDEyOCBMMTE1IDE4MS4yIEMxMDIuOSAxOTMuNCA4Ny43IDE5OCA2Ni40IDE5OCBMMTM2LjMgMTI4IFoiLz48cGF0aCBmaWxsPSIjRjBDMjc0IiBkPSJNMTEyIDU4IEMxMzMuMyA1OCAxNDguNSA2Mi42IDE2MC42IDc0LjggTDIxMy44IDEyOCBMMTYwLjYgMTgxLjIgQzE0OC41IDE5My40IDEzMy4zIDE5OCAxMTIgMTk4IEwxODEuOSAxMjggWiIvPjwvZz48L3N2Zz4=
// @homepage     https://github.com/jsoul-dev/divine-skins-enhancer#readme
// @homepageURL  https://github.com/jsoul-dev/divine-skins-enhancer
// @source       https://github.com/jsoul-dev/divine-skins-enhancer.git
// @supportURL   https://github.com/jsoul-dev/divine-skins-enhancer/issues
// @match        https://divineskins.gg/*
// @match        https://*.divineskins.gg/*
// @grant        none
// @run-at       document-start
// @noframes
// @updateURL    https://jsoul-dev.github.io/divine-skins-enhancer/install.meta.js
// @downloadURL  https://jsoul-dev.github.io/divine-skins-enhancer/install.user.js
// ==/UserScript==

(function() {
	"use strict";
	var HIDDEN_ATTR = "data-ds-hidden";
	var COLLAPSED_ATTR = "data-ds-collapsed";
	var NO_ANCHOR_AD_ATTR = "data-ds-no-anchor-ad";
	var ADS_BLOCKED_ATTR = "data-ds-ads-blocked";
	var DOWNLOAD_PAGE_ATTR = "data-ds-download-page";
	var STYLE_ELEMENT_ID = "ds-enhancer-style";
	var LEGACY_CACHE_KEY = "__ds_popup_suppression_v1";
	var ADBLOCK_COOKIE = "adblockNoticeSeen=1; path=/; max-age=31536000; SameSite=Lax; Secure";
	var ADBLOCK_RELOAD_ATTEMPTS_KEY = "adblockReloadAttempts";
	var ADBLOCK_SUPPRESSED_GIFT_KEY = "adblockSuppressedByGift";
	var ANCHOR_AD_DISMISSED_KEY = "anchor-ad-dismissed";
	var POST_DOWNLOAD_UPSELL_KEY = "divinePlus.postDownloadUpsellLastShown";
	var VIDEO_UPSELL_KEY = "divinePlus.videoUpsellShown";
	var DONATIONS_PROMPT_KEY = "donations.promptLastShown";
	var DONATIONS_MILESTONE_KEY = "donations.milestoneShown";
	var AD_LOADER_URL_RE = /(?:aditude-loader\.js|prebid-load\.js)/i;
	var DIALOG_SELECTOR = "[role=\"dialog\"], [role=\"alertdialog\"], [aria-modal=\"true\"], dialog";
	var HOUSE_AD_SELECTOR = "a[data-house], a[href*=\"src=house_ad\"]";
	var HEADER_DIVINE_PLUS_SELECTOR = "header a[href=\"/divine-plus\"], header a[href^=\"/divine-plus?\"]";
	var BULK_INSTALL_SELECTOR = ["button[title*=\"Celestial\" i][title*=\"Divine+\" i]", "main button:has(svg.lucide-list-checks):has(svg.lucide-crown)"].join(", ");
	var CELESTIAL_PROMO_SELECTOR = "main div.text-center:has(h1):has(a[href=\"/install-mods\"], a[href^=\"/install-mods?\"])";
	var DOWNLOAD_HERO_SPACER_SELECTOR = "main div[class*=\"pt-[120px]\"]";
	var AD_CONTAINER_SELECTOR = ".aditude-ad-container, [id^=\"pb-slot-\"]";
	`${AD_CONTAINER_SELECTOR}`;
	var ANCHOR_AD_SELECTOR = [
		"iframe[id^=\"google_ads_iframe\"]",
		"iframe[src*=\"doubleclick.net\"]",
		"iframe[src*=\"googlesyndication.com\"]",
		"iframe[title*=\"Advertisement\" i]",
		".aditude-ad-container iframe",
		"[id^=\"pb-slot-\"] iframe",
		"[id*=\"htlad\" i] iframe",
		"[class*=\"htlad\" i] iframe",
		"[class*=\"anchor-ad\" i] iframe"
	].join(", ");
	var NON_CONTENT_TAGS = new Set([
		"SCRIPT",
		"STYLE",
		"NOSCRIPT",
		"TEMPLATE"
	]);
	var SUPPORT_PAGE_RE = /^\/(support|donate|donations|divine-plus|pricing|install-mods)(?:\/|$)/i;
	var DOWNLOAD_PAGE_RE = /^\/download(?:\/|$)/i;
	var INLINE_PROMO_MAP = new Map([{
		id: "sidebar-donation-card",
		title: "help keep divine running",
		bodyPhrases: ["donations help pay the server bill", "run by a few people as a hobby"],
		ctaPhrase: "support divine"
	}, {
		id: "download-celestial-promo",
		title: "still installing by hand?",
		bodyPhrases: ["celestial launcher", "one-click install"],
		ctaPhrase: "download celestial"
	}].map((p) => [p.title, p]));
	var SKIP_COUNTDOWN_RE = /skip\s+in\s*\d+\s*s/i;
	var DOWNLOAD_COUNTDOWN_RE = /ready\s+to\s+download\s+in\s*\d+\s*seconds?/i;
	var QUICK_MATCH_RE = /tired of waiting\?|one small ask|keep blocking ads\?|enjoying free mods\?|see what divine\+ actually does|help keep divine running|still installing|ready to download in|skip\s+in\s*\d+\s*s/i;
	var TITLE_MAP = new Map([
		{
			id: "adblock-ask",
			title: "one small ask",
			verify: ["turn off your adblocker", "done, reload"]
		},
		{
			id: "adblock-confirm",
			title: "keep blocking ads?",
			verify: ["keep blocking", "divine+"],
			fallbackButtonText: "keep blocking"
		},
		{
			id: "download-upsell",
			title: "tired of waiting?",
			verify: ["get divine+", "no waiting and no ads"],
			fallbackButtonText: "skip",
			hasCountdown: true
		},
		{
			id: "post-download-upsell",
			title: "enjoying free mods?",
			verify: ["no ads and faster downloads", "75% goes to creators"],
			fallbackButtonText: "maybe later"
		},
		{
			id: "video-upsell",
			title: "see what divine+ actually does",
			verify: ["get divine+", "maybe later"],
			fallbackButtonText: "maybe later"
		}
	].map((p) => [p.title, p]));
	var CLOSE_TEXTS = new Set([
		"",
		"x",
		"×",
		"✕",
		"✖",
		"close"
	]);
	function normalize(str) {
		return (str ?? "").trim().replace(/\s+/g, " ").toLowerCase();
	}
	function isVisible(el) {
		if (!el || !(el instanceof HTMLElement) || !el.isConnected) return false;
		const style = window.getComputedStyle(el);
		if (style.display === "none" || style.visibility === "hidden") return false;
		const rect = el.getBoundingClientRect();
		return rect.width > 0 && rect.height > 0;
	}
	function isClickable(el) {
		if (!isVisible(el)) return false;
		if ("disabled" in el && Boolean(el.disabled)) return false;
		if (el.getAttribute("aria-disabled") === "true") return false;
		if (!Boolean(el.closest(`[data-ds-hidden="1"]`)) && window.getComputedStyle(el).pointerEvents === "none") return false;
		return true;
	}
	function pickTopRight(elements, modalRect) {
		return elements.slice().sort((a, b) => {
			const ra = a.getBoundingClientRect();
			const rb = b.getBoundingClientRect();
			return Math.abs(ra.top - modalRect.top) + Math.abs(modalRect.right - ra.right) - (Math.abs(rb.top - modalRect.top) + Math.abs(modalRect.right - rb.right));
		})[0];
	}
	function findCloseButton(modal, popup) {
		const modalRect = modal.getBoundingClientRect();
		const buttons = Array.from(modal.querySelectorAll("button, [role=\"button\"]")).filter(isClickable);
		const labeled = buttons.find((btn) => {
			const label = `${btn.getAttribute("aria-label") ?? ""} ${btn.getAttribute("title") ?? ""}`;
			return /\b(close|dismiss)\b/i.test(label);
		});
		if (labeled) return labeled;
		const iconCloseButtons = buttons.filter((btn) => {
			const text = normalize(btn.textContent);
			if (!CLOSE_TEXTS.has(text)) return false;
			return text !== "" || Boolean(btn.querySelector("svg, img, i, span"));
		});
		if (iconCloseButtons.length) return pickTopRight(iconCloseButtons, modalRect);
		const clickableIcons = Array.from(modal.querySelectorAll("div, span, a")).filter((el) => {
			if (!isClickable(el)) return false;
			if (window.getComputedStyle(el).cursor !== "pointer") return false;
			const text = normalize(el.textContent);
			if (!CLOSE_TEXTS.has(text)) return false;
			const rect = el.getBoundingClientRect();
			return rect.width <= 64 && rect.height <= 64 && (text !== "" || Boolean(el.querySelector("svg")));
		});
		if (clickableIcons.length) return pickTopRight(clickableIcons, modalRect);
		if (popup.fallbackButtonText) {
			const fallback = buttons.find((btn) => normalize(btn.textContent) === popup.fallbackButtonText);
			if (fallback) return fallback;
		}
		return null;
	}
	function findModal(titleEl, popup) {
		const matchesVerify = (el) => {
			const text = normalize(el.textContent);
			return popup.verify.some((phrase) => text.includes(phrase));
		};
		const semanticModal = titleEl.closest(DIALOG_SELECTOR);
		if (semanticModal instanceof HTMLElement && matchesVerify(semanticModal)) return semanticModal;
		let fallbackModal = null;
		let current = titleEl.parentElement;
		for (let depth = 0; depth < 10 && current && current !== document.body && current !== document.documentElement; depth++) {
			if (matchesVerify(current)) {
				if (!fallbackModal) fallbackModal = current;
				if (findCloseButton(current, popup) || SKIP_COUNTDOWN_RE.test(current.textContent ?? "")) return current;
			}
			current = current.parentElement;
		}
		return fallbackModal;
	}
	function hideOverlay(modal, activeHidden) {
		let target = modal;
		let cur = modal;
		while (cur && cur !== document.body && cur !== document.documentElement && cur.id !== "root") {
			if (cur.querySelector("main, nav")) break;
			if (window.getComputedStyle(cur).position === "fixed") target = cur;
			cur = cur.parentElement;
		}
		target.setAttribute(HIDDEN_ATTR, "1");
		activeHidden.add(target);
		for (const sibling of [target.previousElementSibling, target.nextElementSibling]) if (sibling instanceof HTMLElement && (sibling.textContent ?? "").trim() === "" && window.getComputedStyle(sibling).position === "fixed") {
			sibling.setAttribute(HIDDEN_ATTR, "1");
			activeHidden.add(sibling);
		}
	}
	var LANDMARK_TAGS = new Set([
		"MAIN",
		"NAV",
		"HEADER",
		"FOOTER"
	]);
	var HEADING_TAGS = new Set([
		"H1",
		"H2",
		"H3",
		"H4"
	]);
	var UNSAFE_PROMO_WRAPPER_SELECTOR = "main, nav, header, footer, input, form, video, canvas, iframe";
	function matchInlinePromo(normalizedText, parentEl) {
		const direct = INLINE_PROMO_MAP.get(normalizedText);
		if (direct) return {
			promo: direct,
			titleEl: parentEl
		};
		const heading = HEADING_TAGS.has(parentEl.tagName) ? parentEl : INLINE_WRAPPER_TAGS.has(parentEl.tagName) && parentEl.parentElement && HEADING_TAGS.has(parentEl.parentElement.tagName) ? parentEl.parentElement : null;
		if (!heading) return null;
		const headingPromo = INLINE_PROMO_MAP.get(normalize(heading.textContent));
		return headingPromo ? {
			promo: headingPromo,
			titleEl: heading
		} : null;
	}
	function findInlinePromoContainer(titleEl, promo, doc = document) {
		let card = null;
		let current = titleEl.parentElement;
		for (let depth = 0; depth < 8 && current && current !== doc.body && current !== doc.documentElement; depth++) {
			if (current.id === "root" || LANDMARK_TAGS.has(current.tagName) || current.querySelector(UNSAFE_PROMO_WRAPPER_SELECTOR)) break;
			const text = normalize(current.textContent);
			if (text.length > 260) break;
			if (promo.bodyPhrases.some((phrase) => text.includes(phrase)) && text.includes(promo.ctaPhrase)) {
				card = current;
				break;
			}
			current = current.parentElement;
		}
		if (!card) return null;
		const cardText = normalize(card.textContent);
		let target = card;
		let parent = card.parentElement;
		for (let depth = 0; depth < 5 && parent && parent !== doc.body && parent !== doc.documentElement; depth++) {
			if (parent.id === "root" || LANDMARK_TAGS.has(parent.tagName) || parent.querySelector(UNSAFE_PROMO_WRAPPER_SELECTOR)) break;
			if (normalize(parent.textContent) !== cardText) break;
			target = parent;
			parent = parent.parentElement;
		}
		return target;
	}
	function findEmptyAdRails(doc = document, adsBlocked = false) {
		const emptyRails = new Set();
		const adExcludedSelector = `${AD_CONTAINER_SELECTOR}, ${HOUSE_AD_SELECTOR}, [${COLLAPSED_ATTR}="1"]`;
		const hasNonAdText = (container) => {
			const walker = doc.createTreeWalker(container, NodeFilter.SHOW_TEXT);
			let node;
			while (node = walker.nextNode()) {
				const parentEl = node.parentElement;
				if (!parentEl || NON_CONTENT_TAGS.has(parentEl.tagName)) continue;
				if (!(node.nodeValue ?? "").trim()) continue;
				const excluded = parentEl.closest(adExcludedSelector);
				if (!excluded || excluded === container) return true;
			}
			return false;
		};
		for (const aside of doc.querySelectorAll("aside")) {
			if (!(aside instanceof HTMLElement)) continue;
			if (!aside.querySelector(".aditude-ad-container, [id^=\"pb-slot-\"], a[data-house], a[href*=\"src=house_ad\"]")) continue;
			if (aside.querySelector("main, nav, header, footer, input, form, video, canvas")) continue;
			if (Array.from(aside.querySelectorAll("iframe")).some(isVisible)) continue;
			if (Array.from(aside.querySelectorAll(".aditude-ad-container, [id^=\"pb-slot-\"]")).some((container) => isVisible(container) && container.getBoundingClientRect().height >= 30)) continue;
			if (!hasNonAdText(aside)) emptyRails.add(aside);
		}
		if (adsBlocked) {
			const nonAdInteractiveSelector = "main, nav, header, footer, input, form, video, canvas, iframe, button, a:not([data-house]):not([href*=\"src=house_ad\"])";
			for (const slot of doc.querySelectorAll(AD_CONTAINER_SELECTOR)) {
				if (!(slot instanceof HTMLElement)) continue;
				if (slot.querySelector("iframe")) continue;
				let target = slot;
				let parent = slot.parentElement;
				for (let depth = 0; depth < 3 && parent && parent !== doc.body && parent !== doc.documentElement; depth++) {
					if (parent.id === "root" || LANDMARK_TAGS.has(parent.tagName) || parent.querySelector(nonAdInteractiveSelector) || hasNonAdText(parent)) break;
					target = parent;
					parent = parent.parentElement;
				}
				emptyRails.add(target);
			}
		}
		return Array.from(emptyRails);
	}
	function hasVisibleAnchorAd(doc = document, win = window) {
		const candidates = doc.querySelectorAll(ANCHOR_AD_SELECTOR);
		if (!candidates.length) return false;
		const viewportHeight = win.innerHeight;
		for (const el of candidates) {
			if (!isVisible(el)) continue;
			const rect = el.getBoundingClientRect();
			if (rect.height < 30) continue;
			if (!(rect.bottom >= viewportHeight - 160 && rect.top >= viewportHeight - 240)) continue;
			let cur = el;
			while (cur && cur !== doc.body && cur !== doc.documentElement) {
				const pos = win.getComputedStyle(cur).position;
				if (pos === "fixed" || pos === "sticky") return true;
				cur = cur.parentElement;
			}
		}
		return false;
	}
	function isElementLike(node) {
		return Boolean(node && node.nodeType === 1 && typeof node.closest === "function");
	}
	var INLINE_WRAPPER_TAGS = new Set([
		"SPAN",
		"STRONG",
		"B",
		"EM",
		"SMALL"
	]);
	function hasRelevantMutation(records) {
		for (const record of records) {
			if (record.type === "characterData") {
				if (QUICK_MATCH_RE.test(record.target.nodeValue ?? "")) return true;
				const parent = record.target.parentElement;
				if (parent && parent.id !== "root" && parent.tagName !== "BODY") {
					if (QUICK_MATCH_RE.test(parent.textContent ?? "")) return true;
					const grandParent = INLINE_WRAPPER_TAGS.has(parent.tagName) ? parent.parentElement : null;
					if (grandParent && grandParent.id !== "root" && grandParent.tagName !== "BODY" && QUICK_MATCH_RE.test(grandParent.textContent ?? "")) return true;
				}
				continue;
			}
			if (record.addedNodes.length) for (const added of record.addedNodes) {
				if ((added.nodeType === 1 || added.nodeType === 3) && QUICK_MATCH_RE.test(added.textContent ?? "")) return true;
				if (isElementLike(added) && typeof added.querySelector === "function" && (added.matches?.(".aditude-ad-container, [id^=\"pb-slot-\"], a[data-house], a[href*=\"src=house_ad\"]") || Boolean(added.querySelector("a[data-house], a[href*=\"src=house_ad\"]")))) return true;
			}
			if (isElementLike(record.target) && record.target.closest(`[data-ds-hidden="1"]`)) return true;
		}
		return false;
	}
	function needsDeferredScan(records) {
		for (const record of records) {
			if (record.type === "childList") {
				for (const node of record.addedNodes) if (node.nodeType === 1 || node.nodeType === 3) return true;
				for (const node of record.removedNodes) if (node.nodeType === 1 || node.nodeType === 3) return true;
				continue;
			}
			if (record.type === "characterData") return true;
			if (record.type === "attributes" && isElementLike(record.target)) {
				if (record.attributeName === "data-state" && record.target.getAttribute("data-state") === "open") return true;
				if (record.target.closest("[role=\"dialog\"], [role=\"alertdialog\"], [aria-modal=\"true\"], dialog")) return true;
			}
		}
		return false;
	}
	function applySuppressionFlags(doc = document, storage = getLocalStorageSafe(), now = Date.now, session = getSessionStorageSafe()) {
		const timestamp = String(now());
		try {
			doc.cookie = ADBLOCK_COOKIE;
		} catch {}
		if (session) try {
			session.setItem(ANCHOR_AD_DISMISSED_KEY, "true");
			session.setItem(ADBLOCK_SUPPRESSED_GIFT_KEY, "1");
		} catch {}
		if (!storage) return;
		try {
			storage.removeItem(LEGACY_CACHE_KEY);
			storage.removeItem(ADBLOCK_RELOAD_ATTEMPTS_KEY);
			storage.setItem(POST_DOWNLOAD_UPSELL_KEY, timestamp);
			storage.setItem(VIDEO_UPSELL_KEY, "true");
			storage.setItem(DONATIONS_PROMPT_KEY, timestamp);
			storage.setItem(DONATIONS_MILESTONE_KEY, "100");
		} catch {}
	}
	function injectHideStyle(doc = document) {
		if (doc.getElementById("ds-enhancer-style")) return;
		const root = doc.head || doc.documentElement;
		if (!root) return;
		const style = doc.createElement("style");
		style.id = STYLE_ELEMENT_ID;
		style.textContent = `
    [${HIDDEN_ATTR}="1"],
    [${HIDDEN_ATTR}="1"] * {
      opacity: 0 !important;
      pointer-events: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      transition: none !important;
      animation: none !important;
    }
    [${COLLAPSED_ATTR}="1"],
    ${HOUSE_AD_SELECTOR},
    ${HEADER_DIVINE_PLUS_SELECTOR},
    ${BULK_INSTALL_SELECTOR},
    html[${DOWNLOAD_PAGE_ATTR}="1"] ${CELESTIAL_PROMO_SELECTOR},
    html[${ADS_BLOCKED_ATTR}="1"] .aditude-ad-container:not(:has(iframe)) {
      display: none !important;
    }
    html[${DOWNLOAD_PAGE_ATTR}="1"] ${DOWNLOAD_HERO_SPACER_SELECTOR} {
      padding-top: 2rem !important;
    }
    html[${NO_ANCHOR_AD_ATTR}="1"] {
      --anchor-ad-height: 0px !important;
    }
  `;
		root.appendChild(style);
	}
	function setHtmlFlag(attr, enabled, doc = document) {
		const html = doc.documentElement;
		if (!html) return;
		if (enabled) {
			if (html.getAttribute(attr) !== "1") html.setAttribute(attr, "1");
		} else if (html.hasAttribute(attr)) html.removeAttribute(attr);
	}
	function setNoAnchorAdState(collapsed, doc = document) {
		setHtmlFlag(NO_ANCHOR_AD_ATTR, collapsed, doc);
	}
	function setDownloadPageState(pathname = window.location.pathname, doc = document) {
		setHtmlFlag(DOWNLOAD_PAGE_ATTR, DOWNLOAD_PAGE_RE.test(pathname), doc);
	}
	function isAdLoaderBlocked(doc = document) {
		return doc.documentElement?.getAttribute(ADS_BLOCKED_ATTR) === "1";
	}
	function installAdBlockDetector(host = window, doc = document, onDetected) {
		const markBlocked = () => {
			if (isAdLoaderBlocked(doc)) return;
			setHtmlFlag(ADS_BLOCKED_ATTR, true, doc);
			onDetected?.();
		};
		host.addEventListener("error", (event) => {
			const target = event.target;
			if (!target || target.tagName !== "SCRIPT") return;
			const url = target.src ?? "";
			if (AD_LOADER_URL_RE.test(url)) markBlocked();
		}, true);
		const checkAfterLoad = () => {
			if (host.__loadAditude?.loaded && typeof host.tude?.refreshAdsViaDivMappings !== "function" && !doc.querySelector(".aditude-ad-container iframe")) markBlocked();
		};
		if (doc.readyState === "complete") checkAfterLoad();
		else host.addEventListener("load", checkAfterLoad, { once: true });
	}
	function getLocalStorageSafe() {
		try {
			return window.localStorage;
		} catch {
			return null;
		}
	}
	function getSessionStorageSafe() {
		try {
			return window.sessionStorage;
		} catch {
			return null;
		}
	}
	function startPopupObserver(timers) {
		const lastClickedAt = new Map();
		const currentlyHidden = new Set();
		const currentlyCollapsed = new Set();
		let rafScheduled = false;
		let retryTimer = null;
		let consecutiveRetries = 0;
		function scan() {
			if (!document.body) return;
			injectHideStyle();
			setDownloadPageState();
			setNoAnchorAdState(!hasVisibleAnchorAd());
			const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
			const activeHidden = new Set();
			const activeCollapsed = new Set();
			const allowInlinePromos = !SUPPORT_PAGE_RE.test(window.location.pathname);
			let node;
			let popupVisible = false;
			let sawCountdown = false;
			while (node = walker.nextNode()) {
				const parentEl = node.parentElement;
				if (!parentEl || NON_CONTENT_TAGS.has(parentEl.tagName)) continue;
				const text = normalize(node.nodeValue);
				if (!text) continue;
				if (!sawCountdown && text.includes("ready to download in")) {
					if (isVisible(parentEl)) {
						const containerText = `${parentEl.textContent ?? ""} ${parentEl.parentElement?.textContent ?? ""}`;
						if (DOWNLOAD_COUNTDOWN_RE.test(containerText)) sawCountdown = true;
					}
				}
				if (allowInlinePromos) {
					const promoMatch = matchInlinePromo(text, parentEl);
					if (promoMatch && (Boolean(promoMatch.titleEl.closest(`[data-ds-collapsed="1"]`)) || isVisible(promoMatch.titleEl))) {
						const container = findInlinePromoContainer(promoMatch.titleEl, promoMatch.promo);
						if (container) {
							container.setAttribute(COLLAPSED_ATTR, "1");
							activeCollapsed.add(container);
							continue;
						}
					}
				}
				const popup = TITLE_MAP.get(text);
				if (!popup) continue;
				if (!isVisible(parentEl)) continue;
				popupVisible = true;
				const modal = findModal(parentEl, popup);
				if (!modal) continue;
				hideOverlay(modal, activeHidden);
				if (popup.hasCountdown && SKIP_COUNTDOWN_RE.test(modal.textContent ?? "")) sawCountdown = true;
				const btn = findCloseButton(modal, popup);
				if (!btn) continue;
				const now = Date.now();
				if (now - (lastClickedAt.get(popup.id) ?? 0) >= 300) {
					lastClickedAt.set(popup.id, now);
					btn.click();
				}
			}
			if (popupVisible) applySuppressionFlags();
			if (allowInlinePromos) for (const rail of findEmptyAdRails(document, isAdLoaderBlocked())) {
				rail.setAttribute(COLLAPSED_ATTR, "1");
				activeCollapsed.add(rail);
			}
			for (const el of currentlyHidden) if (!activeHidden.has(el)) {
				el.removeAttribute(HIDDEN_ATTR);
				currentlyHidden.delete(el);
			}
			for (const el of activeHidden) currentlyHidden.add(el);
			for (const el of currentlyCollapsed) if (!activeCollapsed.has(el)) {
				el.removeAttribute(COLLAPSED_ATTR);
				currentlyCollapsed.delete(el);
			}
			for (const el of activeCollapsed) currentlyCollapsed.add(el);
			timers.setCountdownActive(sawCountdown);
			if (popupVisible || sawCountdown) {
				if (!retryTimer && consecutiveRetries < 60) {
					consecutiveRetries += 1;
					retryTimer = timers.origSetTimeout(() => {
						retryTimer = null;
						scan();
					}, timers.isCountdownActive() ? 30 : 200);
				}
			} else consecutiveRetries = 0;
		}
		function scheduleScan() {
			if (rafScheduled) return;
			rafScheduled = true;
			window.requestAnimationFrame(() => {
				rafScheduled = false;
				scan();
			});
		}
		function mount() {
			injectHideStyle();
			if (!document.body) {
				window.addEventListener("DOMContentLoaded", mount, { once: true });
				return;
			}
			let lastPathname = window.location.pathname;
			new MutationObserver((records) => {
				if (window.location.pathname !== lastPathname || timers.isCountdownActive() || currentlyHidden.size > 0 || hasRelevantMutation(records)) {
					lastPathname = window.location.pathname;
					consecutiveRetries = 0;
					scan();
				} else if (needsDeferredScan(records)) {
					consecutiveRetries = 0;
					scheduleScan();
				}
			}).observe(document.body, {
				childList: true,
				subtree: true,
				characterData: true,
				attributes: true,
				attributeFilter: [
					"disabled",
					"aria-disabled",
					"class",
					"style",
					"data-state"
				]
			});
			scan();
		}
		mount();
		return { scan: scheduleScan };
	}
	var STACK_URL_RE = /https?:\/\/([a-z0-9.-]+)(?::\d+)?(\/[^\s)"']*)/gi;
	var SENTRY_INTERNAL_RE = /\b(_flushOutcomes|sendEnvelope)\b/;
	var EXTENSION_FRAME_RE = /(?:chrome|moz|safari-web)-extension:\/\/|extension:\/\/|\.user\.js\b/i;
	function isFirstPartyHost(host) {
		const lower = host.toLowerCase();
		return lower === "divineskins.gg" || lower.endsWith(".divineskins.gg");
	}
	function isCountdownDelay(delay) {
		const d = Number(delay);
		return Number.isFinite(d) && d >= 100 && d <= 15e3;
	}
	function isAppBundleStack(stack) {
		if (!stack) return false;
		if (stack.includes("challenges.cloudflare.com") || stack.includes("turnstile")) return false;
		if (SENTRY_INTERNAL_RE.test(stack)) return false;
		let hasAppAsset = false;
		STACK_URL_RE.lastIndex = 0;
		let match;
		while ((match = STACK_URL_RE.exec(stack)) !== null) {
			const host = match[1];
			const path = match[2];
			if (!isFirstPartyHost(host)) return false;
			if (path.startsWith("/assets/")) hasAppAsset = true;
		}
		if (!hasAppAsset) return false;
		const lines = stack.split("\n");
		const firstAssetLine = lines.findIndex((line) => line.includes("/assets/"));
		if (firstAssetLine !== -1) {
			for (let i = firstAssetLine + 1; i < lines.length; i++) if (EXTENSION_FRAME_RE.test(lines[i])) return false;
		}
		return true;
	}
	function installTimerAccelerator(host = window, options = {}) {
		const origSetTimeout = host.setTimeout.bind(host);
		const origClearTimeout = host.clearTimeout.bind(host);
		const origSetInterval = host.setInterval.bind(host);
		const origClearInterval = host.clearInterval.bind(host);
		const getStack = options.getStack ?? (() => new Error().stack ?? "");
		const now = options.now ?? (() => Date.now());
		const fastTickMs = options.fastTickMs ?? 4;
		let countdownActive = false;
		let countdownCycle = 0;
		let nextSyntheticId = 1e9;
		const trackedTimeouts = new Map();
		const trackedIntervals = new Map();
		function clearAnyTracked(id) {
			if (typeof id !== "number") return false;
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
		host.setTimeout = ((fn, delay, ...args) => {
			if (typeof fn !== "function" || !isCountdownDelay(delay) || !isAppBundleStack(getStack())) return origSetTimeout(fn, delay, ...args);
			const d = Number(delay);
			const id = nextSyntheticId++;
			const accelerated = countdownActive;
			const callback = fn;
			const realId = origSetTimeout(() => {
				trackedTimeouts.delete(id);
				callback(...args);
			}, accelerated ? fastTickMs : d);
			trackedTimeouts.set(id, {
				realId,
				fn: callback,
				args,
				createdAt: now(),
				acceleratedCycle: accelerated ? countdownCycle : 0
			});
			return id;
		});
		host.clearTimeout = ((id) => {
			if (clearAnyTracked(id)) return;
			origClearTimeout(id);
		});
		host.setInterval = ((fn, delay, ...args) => {
			if (typeof fn !== "function" || !isCountdownDelay(delay) || !isAppBundleStack(getStack())) return origSetInterval(fn, delay, ...args);
			const d = Number(delay);
			const id = nextSyntheticId++;
			const callback = fn;
			const entry = {
				realId: 0,
				scheduleNext: () => {},
				delay: d,
				createdAt: now(),
				acceleratedCycle: countdownActive ? countdownCycle : 0,
				cleared: false
			};
			const scheduleNext = (ms) => {
				if (entry.cleared) return;
				entry.realId = origSetTimeout(() => {
					if (entry.cleared) return;
					try {
						callback(...args);
					} finally {
						if (!entry.cleared) scheduleNext(countdownActive ? fastTickMs : d);
					}
				}, ms);
			};
			entry.scheduleNext = scheduleNext;
			trackedIntervals.set(id, entry);
			scheduleNext(countdownActive ? fastTickMs : d);
			return id;
		});
		host.clearInterval = ((id) => {
			if (clearAnyTracked(id)) return;
			origClearInterval(id);
		});
		function acceleratePending() {
			const ts = now();
			for (const [id, entry] of trackedTimeouts.entries()) if (entry.acceleratedCycle !== countdownCycle && ts - entry.createdAt <= 5e3) {
				entry.acceleratedCycle = countdownCycle;
				origClearTimeout(entry.realId);
				entry.realId = origSetTimeout(() => {
					trackedTimeouts.delete(id);
					entry.fn(...entry.args);
				}, fastTickMs);
			}
			for (const [, entry] of trackedIntervals.entries()) if (entry.acceleratedCycle !== countdownCycle && !entry.cleared && ts - entry.createdAt <= 5e3) {
				entry.acceleratedCycle = countdownCycle;
				origClearTimeout(entry.realId);
				entry.scheduleNext(fastTickMs);
			}
		}
		return {
			origSetTimeout,
			origClearTimeout,
			isCountdownActive: () => countdownActive,
			setCountdownActive(active) {
				if (active) {
					if (!countdownActive) {
						countdownActive = true;
						countdownCycle += 1;
					}
					acceleratePending();
				} else countdownActive = false;
			},
			acceleratePending
		};
	}
	applySuppressionFlags();
	injectHideStyle();
	setDownloadPageState();
	setNoAnchorAdState(true);
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "visible") applySuppressionFlags();
	});
	var observer = startPopupObserver(installTimerAccelerator());
	installAdBlockDetector(void 0, document, () => observer.scan());
})();
