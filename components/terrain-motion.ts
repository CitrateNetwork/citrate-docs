import {
  contour, ditherThresholds, height, landscape, pick, projectX, rise, route, topics, width, type Location,
} from "@/lib/terrain";

const period = 5700;
const dissolveMs = 650;
const mix = (from: number, to: number, t: number) => from + (to-from)*t;

// Allocate the pixel grid only on activation. Painting opaque cells in page
// color erases the real SVG and its labels together, without taking a snapshot.
function startDissolve(figure: HTMLElement, x: number, y: number) {
  const box = figure.getBoundingClientRect();
  const cell = box.width < 440 ? 3 : 4;
  const canvas = document.createElement("canvas");
  const cols = canvas.width = Math.max(1, Math.round(box.width/cell));
  const rows = canvas.height = Math.max(1, Math.round(box.height/cell));
  const ctx = canvas.getContext("2d");
  if (!ctx || !box.width || !box.height) return;
  const thresholds = ditherThresholds(cols, rows,
    Math.max(0, Math.min(1, (x-box.left)/box.width)),
    Math.max(0, Math.min(1, (y-box.top)/box.height)));
  ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
  canvas.setAttribute("aria-hidden", "true");
  figure.append(canvas);
  let previous = 0;
  return {
    paint(progress: number) {
      const level = Math.floor(progress*255);
      for (let i = 0; i < thresholds.length; i++) {
        if (thresholds[i] > previous && thresholds[i] <= level) {
          ctx.fillRect(i%cols, Math.floor(i/cols), 1, 1);
        }
      }
      previous = level;
    },
    remove() { canvas.remove(); },
  };
}

export function animateTerrain(figure: HTMLElement, navigate: (href: string) => void) {
  const svg = figure.querySelector("svg")!;
  const lines = Array.from(svg.querySelectorAll<SVGPathElement>("[data-surface] path"));
  const trail = svg.querySelector("[data-route]")!;
  const labels = figure.querySelectorAll<HTMLAnchorElement>(":scope > a");
  const button = figure.querySelector("button")!;
  const first = landscape();
  const pins = topics.map(({u,v,dx,dy}, i) => {
    const el = svg.querySelector<SVGGElement>(`[data-pin="${i}"] g`)!;
    const [leader, hit] = el.querySelectorAll("path");
    const x = Math.round(projectX(u,v));
    const y = Math.round(first.pins[i]);
    return { el, leader, hit, x, y, dx, dy, label: labels[i] };
  });
  let a = first, b = landscape(Math.random);
  let tone = 82, nextTone = 134 + Math.random()*76;
  let elapsed = 0, blend = 0, frame = 0, last = 0;
  let visible = false, paused = false;
  let aim: Location | undefined, cursor: Location | undefined, lift = 0;
  let heldY: number | undefined;
  let exit: { href: string; start: number } | undefined;
  let dissolve: ReturnType<typeof startDissolve>;
  let fallback: number | undefined;
  const events = new AbortController();

  function render() {
    figure.style.setProperty("--tone", mix(tone, nextTone, blend).toFixed(1));
    figure.style.setProperty("--far", mix(tone+38, nextTone+38, blend).toFixed(1));
    lines.forEach((line, i) => {
      line.setAttribute("d", contour(i, a.grid, b.grid, blend, cursor, lift));
    });
    const points = pins.map(({el, leader, hit, label, x, y, dx, dy}, i) => {
      const {u,v} = topics[i];
      const up = rise(u,v,cursor,lift);
      const current = mix(a.pins[i],b.pins[i],blend) - up;
      el.setAttribute("transform", `translate(${x} ${current})`);
      leader.setAttribute("d", `M0 0V${y+dy-current}h${dx}`);
      // Keep the initial hit inside this link even across multiple keyframes.
      const end = aim === topics[i] && heldY !== undefined ? heldY-current : 0;
      hit.setAttribute("d", `M0 ${Math.min(0,end)}V${Math.max(1+up,end)}`);
      el.classList.toggle("raised", aim === topics[i]);
      label.classList.toggle("raised", aim === topics[i]);
      return x + "," + current;
    });
    trail.setAttribute("d",route(points));
  }

  function tick(now: number) {
    if (exit) {
      const t = Math.max(0, Math.min(1, (now-exit.start)/dissolveMs));
      dissolve?.paint(t);
      if (t >= 1) {
        // Give the fully dissolved frame a paint before changing the route.
        frame = requestAnimationFrame(finish);
        return;
      }
    } else {
      const dt = last ? now-last : 34;
      // Ambient motion is capped. Respond at display rate during interaction.
      const settling = aim ? !cursor || lift < 34.9 ||
        Math.abs(cursor.u-aim.u) + Math.abs(cursor.v-aim.v) > .001 : lift > .1;
      if (dt >= 32 || settling) {
        last = now;
        elapsed += Math.min(60, dt);
        if (elapsed >= period) {
          elapsed -= period;
          a = b;
          b = landscape(Math.random);
          tone = nextTone;
          nextTone = tone > 122 ? 43 + Math.random()*57 : 136 + Math.random()*80;
        }
        blend = .5 - .5*Math.cos(Math.PI*elapsed/period);
        const ease = 1 - Math.exp(-dt/54);
        if (aim) {
          cursor = !cursor || lift < 1 ? aim : { u: mix(cursor.u,aim.u,ease), v: mix(cursor.v,aim.v,ease) };
        }
        lift = mix(lift, aim ? 35 : 0, ease);
        render();
      }
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (events.signal.aborted) return;
    cancelAnimationFrame(frame);
    last = 0;
    if (exit || (visible && !document.hidden && !paused)) frame = requestAnimationFrame(tick);
  }

  function pointAt(event: PointerEvent | FocusEvent) {
    if (paused || exit) return;
    const target = event.target as Element;
    const pin = target.closest("[data-pin]");
    heldY = undefined;
    if (pin) {
      aim = topics[Number(pin.getAttribute("data-pin"))];
      if (pin instanceof SVGElement && "clientY" in event) {
        const box = svg.getBoundingClientRect();
        heldY = (event.clientY-box.top)*height/box.height;
      }
    } else if ("clientX" in event && target.closest("[data-surface]")) {
      const box = svg.getBoundingClientRect();
      aim = pick((event.clientX-box.left)*width/box.width,
        (event.clientY-box.top)*height/box.height, a,b,blend);
    } else {
      aim = undefined;
    }
  }

  function release() {
    aim = undefined;
    heldY = undefined;
  }

  function toggle() {
    if (exit) return;
    paused = !paused;
    button.classList.toggle("paused", paused);
    button.setAttribute("aria-label", paused ? "Play terrain animation" : "Pause terrain animation");
    release();
    lift = 0;
    render();
    sync();
  }

  function reset() {
    clearTimeout(fallback);
    dissolve?.remove();
    dissolve = undefined;
    exit = undefined;
    release();
  }

  function openRoute(href: string) {
    try {
      navigate(href);
    } catch {
      // Release the overlay before native navigation, even if the page stays open.
      restore();
      window.location.assign(href);
    }
  }

  function finish() {
    if (!exit) return;
    const {href} = exit;
    clearTimeout(fallback);
    cancelAnimationFrame(frame);
    exit = undefined;
    // Arm recovery first so a synchronous unmount can cancel it.
    fallback = window.setTimeout(restore, 1200);
    openRoute(href);
  }

  function restore() {
    reset();
    sync();
  }

  function open(event: MouseEvent) {
    const link = (event.target as Element).closest("a");
    if (!link || paused || event.defaultPrevented || event.button !== 0 ||
        event.altKey || event.shiftKey || event.ctrlKey || event.metaKey ||
        link.hasAttribute("target") || link.hasAttribute("download")) return;
    const href = link.getAttribute("href");
    if (!href || !href.startsWith("/ecosystem")) return;
    if (dissolve) {
      event.preventDefault();
      return;
    }
    const anchor = link.getBoundingClientRect();
    const x = event.detail ? event.clientX : anchor.left + anchor.width/2;
    const y = event.detail ? event.clientY : anchor.top + anchor.height/2;
    dissolve = startDissolve(figure,x,y);
    if (!dissolve) return;
    event.preventDefault();
    exit = { href, start: performance.now() };
    // The timeout also covers background tabs where animation frames stop.
    fallback = window.setTimeout(finish, dissolveMs+80);
    sync();
  }

  const options = { signal: events.signal };
  const observer = new IntersectionObserver(entries => {
    visible = entries[entries.length-1].isIntersecting;
    sync();
  });
  observer.observe(figure);
  document.addEventListener("visibilitychange", sync, options);
  window.addEventListener("pageshow", event => { if (event.persisted) restore(); }, options);
  figure.addEventListener("pointermove", pointAt, options);
  figure.addEventListener("pointerleave", release, options);
  figure.addEventListener("focusin", pointAt, options);
  figure.addEventListener("focusout", release, options);
  figure.addEventListener("click", open, { ...options, capture: true });
  button.addEventListener("click", toggle, options);
  button.hidden = false;
  figure.style.setProperty("--tone", String(tone));
  figure.style.setProperty("--far", String(tone+38));
  figure.classList.add("moving");
  return () => {
    const pending = exit?.href;
    events.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    reset();
    if (figure.isConnected) {
      a = b = first;
      lift = 0;
      render();
    }
    button.hidden = true;
    button.classList.remove("paused");
    button.setAttribute("aria-label", "Pause terrain animation");
    figure.classList.remove("moving");
    // A preference change during a dissolve should complete the requested jump.
    if (pending && figure.isConnected && matchMedia("(prefers-reduced-motion: reduce)").matches) openRoute(pending);
  };
}
