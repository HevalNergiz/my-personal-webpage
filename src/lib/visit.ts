/**
 * Records a visit: where it came from, on what device, and what was looked at or pressed.
 * Text typed into fields is never recorded here, and nothing is recorded in development. Saved by src/app/api/visits/route.ts.
 */
type Event = { name: string; detail?: string; ago: number };

const visit = { id: "", visitor: "" };
let queue: { name: string; detail?: string; at: number }[] = [];
let info: Record<string, string | undefined> | undefined;
let seconds = 0;
let visibleSince = 0;
let started = false;

/** Undefined until the visit has started */
export const visitId = () => visit.id || undefined;

/** An id kept in `store`, or a fresh one when storage is blocked */
const keep = (store: "localStorage" | "sessionStorage", key: string) => {
  const fresh = crypto.randomUUID();
  try {
    const known = window[store].getItem(key);
    if (known) return known;
    window[store].setItem(key, fresh);
  } catch {
    // private mode
  }
  return fresh;
};

export function track(name: string, detail?: string) {
  if (!started) return;
  queue.push({ name, detail: detail?.slice(0, 120), at: Date.now() });
}

function flush() {
  if (visibleSince) {
    const now = Date.now();
    seconds += (now - visibleSince) / 1000;
    visibleSince = document.visibilityState === "visible" ? now : 0;
  }
  const now = Date.now();
  const events: Event[] = queue
    .splice(0, 50)
    .map(({ at, ...event }) => ({ ...event, ago: now - at }));
  const body = JSON.stringify({
    visit: visit.id,
    visitor: visit.visitor,
    seconds: Math.round(seconds),
    info,
    events,
  });
  seconds -= Math.round(seconds);
  info = undefined;
  navigator.sendBeacon("/api/visits", new Blob([body], { type: "application/json" }));
}

type UAData = { getHighEntropyValues?: (hints: string[]) => Promise<{ model?: string }> };

export function startVisit() {
  if (process.env.NODE_ENV !== "production") return;
  if (started || !crypto.randomUUID || !navigator.sendBeacon || navigator.webdriver) return;
  started = true;
  visit.visitor = keep("localStorage", "visitor");
  visit.id = keep("sessionStorage", "visit");
  visibleSince = document.visibilityState === "visible" ? Date.now() : 0;

  const uaData = (navigator as Navigator & { userAgentData?: UAData }).userAgentData;
  const model = Promise.resolve(uaData?.getHighEntropyValues?.(["model"])).catch(() => undefined);
  model.then((hints) => {
    info = {
      // Only Android says which phone it is; iPhones all answer "iPhone"
      model: hints?.model,
      referrer: document.referrer,
      landing: window.location.pathname + window.location.search,
      screen: `${window.screen.width}x${window.screen.height}`,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
    flush();
  });

  document.addEventListener(
    "click",
    (e) => {
      const target = (e.target as Element | null)?.closest?.("a, button, [role=button]");
      if (!target) return;
      const label =
        target.getAttribute("aria-label") || (target as HTMLElement).innerText.trim().split("\n")[0];
      const host = target instanceof HTMLAnchorElement && target.host !== location.host;
      track(
        host ? "link" : "click",
        label.replace(/\s+/g, " ").trim() || (host ? (target as HTMLAnchorElement).host : "")
      );
    },
    { capture: true }
  );

  // A section counts as seen once it reaches the middle of the screen
  const seen = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        track("section", target.id);
        seen.unobserve(target);
      }
    },
    { rootMargin: "-50% 0px -50% 0px" }
  );
  document.querySelectorAll("section[id]").forEach((section) => seen.observe(section));

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") visibleSince = Date.now();
    else flush();
  });
  window.setInterval(() => {
    if (queue.length) flush();
  }, 10_000);
}
