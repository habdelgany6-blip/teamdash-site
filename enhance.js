/* TeamDash motion layer.
 *
 * Two vendored libraries, loaded as an optional module by app.js:
 *   vendor/motion.js       Motion (motiondivision/motion) - the vanilla build, a global.
 *   vendor/number-flow.js  NumberFlow (barvian/number-flow) - the <number-flow> element.
 *
 * app.js rebuilds the page with innerHTML on every render, so everything here is a
 * post-render pass: it looks at what the render produced and animates only what is
 * new or changed, keyed by a stable id. If either file is missing, nothing throws:
 * numbers stay as the plain text the render wrote, and nothing animates.
 *
 * Everything respects prefers-reduced-motion.
 */
const NF_TAG = "number-flow";
const EASE = [0.22, 1, 0.36, 1];
const lastNum = new Map();
const lastBar = new Map();
const seen = new Set();
let nfReady = false;
let lastScreen = "";
let lastToast = "";

function reduced() {
  return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}
function motionLib() {
  const m = window.Motion;
  return m && typeof m.animate === "function" ? m : null;
}

export async function init() {
  try {
    const mod = await import("./vendor/number-flow.js");
    if (mod && typeof mod.define === "function" && mod.NumberFlow) mod.define(NF_TAG, mod.NumberFlow);
    nfReady = !!(window.customElements && window.customElements.get(NF_TAG));
  } catch (err) {
    nfReady = false;
  }
  return nfReady;
}

/* A render replaces every element, and a refresh renders more than once in a row. If the
   state were just "last value seen", the second render would find prev === next, print the
   new figure at once, and throw away the tick that had barely started. So the state is the
   move in flight: from, to, and when it began. A fresh element for the same key replays the
   same move from its start, and stops doing that once the move is old. */
const MOVE_MS = 1500;
function mountNumbers(root, calm) {
  const nodes = root.querySelectorAll("[data-nf]");
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const key = el.getAttribute("data-nf");
    const next = Number(el.getAttribute("data-nf-value"));
    if (!key || !Number.isFinite(next)) continue;
    if (!nfReady || typeof el.update !== "function") continue;
    try {
      const digits = Number(el.getAttribute("data-nf-digits") || 0);
      const minDigits = Number(el.getAttribute("data-nf-mindigits") || 0);
      el.locales = el.getAttribute("data-nf-locale") || "en-US";
      el.format = { maximumFractionDigits: digits, minimumFractionDigits: minDigits };
    } catch (err) {
      continue;
    }
    if (lastNum.size > 600) lastNum.clear();
    const now = Date.now();
    const rec = lastNum.get(key);
    if (calm) {
      lastNum.set(key, { prev: null, target: next, t: now });
      el.update(next);
      continue;
    }
    if (!rec) {
      lastNum.set(key, { prev: null, target: next, t: now });
      el.update(next);
      continue;
    }
    if (rec.target === next) {
      if (rec.prev != null && rec.prev !== next && now - rec.t < MOVE_MS) {
        el.update(rec.prev);
        requestAnimationFrame(() => { if (el.isConnected) el.update(next); });
      } else {
        el.update(next);
      }
      continue;
    }
    lastNum.set(key, { prev: rec.target, target: next, t: now });
    el.update(rec.target);
    requestAnimationFrame(() => { if (el.isConnected) el.update(next); });
  }
}

function glideBars(root, calm) {
  const M = motionLib();
  const nodes = root.querySelectorAll("[data-bar]");
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const key = el.getAttribute("data-bar-key");
    const next = Number(el.getAttribute("data-bar-value"));
    if (!key || !Number.isFinite(next)) continue;
    if (lastBar.size > 600) lastBar.clear();
    const now = Date.now();
    const rec = lastBar.get(key);
    if (!rec) { lastBar.set(key, { prev: null, target: next, t: now }); continue; }
    if (calm || !M) { lastBar.set(key, { prev: null, target: next, t: now }); continue; }
    let from = null;
    if (rec.target === next) {
      if (rec.prev != null && Math.abs(rec.prev - next) >= 0.05 && now - rec.t < MOVE_MS) from = rec.prev;
    } else {
      from = rec.target;
      lastBar.set(key, { prev: from, target: next, t: now });
    }
    if (from == null) continue;
    el.style.width = from + "%";
    M.animate(el, { width: next + "%" }, { duration: 0.5, easing: EASE });
  }
}

function enterScreen(root, ctx, calm) {
  if (!ctx || ctx.screenKey === lastScreen) return;
  lastScreen = ctx.screenKey;
  const M = motionLib();
  if (calm || !M) return;
  const main = root.querySelector("main.main") || root.querySelector(".main");
  if (!main) return;
  const kids = Array.prototype.slice.call(main.children).filter((el) => el.offsetHeight > 0);
  if (!kids.length) return;
  M.animate(kids, { opacity: [0, 1], y: [10, 0] }, { duration: 0.34, delay: M.stagger(0.035), easing: EASE });
}

function enterNew(root, calm) {
  const M = motionLib();
  const nodes = root.querySelectorAll("[data-anim]");
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const key = el.getAttribute("data-anim");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    if (calm || !M) continue;
    M.animate(el, { opacity: [0, 1], y: [8, 0] }, { duration: 0.3, easing: EASE });
  }
}

function sweepRings(root, calm) {
  const M = motionLib();
  const nodes = root.querySelectorAll("[data-ring]");
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const key = el.getAttribute("data-ring-key") || "ring";
    if (seen.has(key)) continue;
    seen.add(key);
    if (calm || !M) continue;
    const target = Number(el.getAttribute("data-ring"));
    const gap = Number(el.getAttribute("data-ring-gap"));
    if (!Number.isFinite(target) || !Number.isFinite(gap) || target <= 0) continue;
    el.setAttribute("stroke-dasharray", "0 " + gap);
    M.animate(el, { strokeDasharray: target + " " + gap }, { duration: 0.8, easing: EASE });
  }
}

function drawCharts(root, calm) {
  const M = motionLib();
  const nodes = root.querySelectorAll("[data-draw]");
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const key = el.getAttribute("data-draw") || "draw";
    if (seen.has(key)) continue;
    seen.add(key);
    if (calm || !M) continue;
    M.animate(el, { pathLength: [0, 1], opacity: [0.35, 1] }, { duration: 0.9, easing: EASE });
  }
}

function enterToast(root, calm) {
  const el = root.querySelector(".toast");
  if (!el) { lastToast = ""; return; }
  const text = el.textContent || "";
  if (text === lastToast) return;
  lastToast = text;
  const M = motionLib();
  if (calm || !M) return;
  M.animate(el, { opacity: [0, 1], y: [12, 0], scale: [0.98, 1] }, { type: "spring", stiffness: 420, damping: 32 });
}

export function afterRender(root, ctx) {
  if (!root) return;
  const calm = reduced();
  mountNumbers(root, calm);
  glideBars(root, calm);
  enterScreen(root, ctx, calm);
  enterNew(root, calm);
  sweepRings(root, calm);
  drawCharts(root, calm);
  enterToast(root, calm);
}
