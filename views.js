// Clock: the time and date, five ways. Everything runs in the browser, so it follows the screen's own time zone, and
// its language and 12 or 24 hour style (except "words", which is in English).
//
// Colours and fonts all come from the frame's theme, through CSS variables:
//   --ink           the time, the hands
//   --accent        what to notice: the day, AM/PM, the second hand, the hour in words
//   --dim, --line   small marks and the empty part of the bar
//   --on-accent     text on top of --accent
//   --font-display  digits and headings       (--font reaches everything else by itself)
//   --radius        corners of the calendar page

const css = `
  .box { width: 100%; height: 100%; display: grid; place-items: center; overflow: hidden; }
  .fit { width: max-content; line-height: 1; white-space: nowrap; }
  .show { font-family: var(--font-display); font-weight: 700; }
  .accent { color: var(--accent); }

  .time { font-variant-numeric: tabular-nums; }
  .half { font-size: .34em; margin-left: .25em; color: var(--accent); }
  .row { display: flex; align-items: center; gap: .45em; }
  .stack { display: grid; justify-items: center; gap: .16em; }
  .when { display: grid; gap: .25em; font-size: .23em; }
  .row .when { justify-items: end; }
  .stack .when { justify-items: center; }
  .when .show { font-size: 1.3em; color: var(--accent); }

  svg { display: block; width: 100%; height: 100%; }

  .words { display: grid; gap: .12em; }
  .words.line { display: flex; gap: .28em; }

  .leaf { width: 100%; height: 100%; display: grid; grid-template-rows: 26% 1fr; }
  .leaf .top { background: var(--accent); color: var(--on-accent); }
  .leaf .rest { display: grid; justify-items: center; gap: .02em; }
  .leaf .month { font-size: .24em; }

  .day { width: 100%; height: 100%; padding: 0 5%; display: grid; align-content: center; gap: .5em; }
  .track { position: relative; height: 1em; border-radius: 1em; background: var(--line); }
  .gone { position: absolute; inset: 0 auto 0 0; min-width: 1em; border-radius: 1em; background: var(--accent); }
  .now { position: absolute; top: 50%; width: .5em; height: 1.7em; margin-left: -.25em; border-radius: .3em; background: var(--ink); transform: translateY(-50%); }
  .hours { position: relative; height: 1.2em; color: var(--dim); }
  .hours span { position: absolute; transform: translateX(-50%); line-height: 1.2; white-space: nowrap; }

  .page { width: 100%; height: 100%; display: grid; padding: 4%; gap: 3%; }
  .page.tall { grid-template: 5fr 4fr 1fr / 1fr; }
  .page.flat { grid-template: 5fr 1fr / 1fr 1fr; }
  .page.flat > :last-child { grid-column: 1 / -1; }
  .page > div { min-width: 0; min-height: 0; }
`;

const make = (tag, className = "", text = "") => Object.assign(document.createElement(tag), { className, textContent: text });
const put = (parent, ...children) => (parent.append(...children), parent);

/**
 * Makes `inner` as big as `box` allows. Measuring is the only way that works in every theme, since each one brings its
 * own font. Call the result after the text changes; it only measures again when something is different.
 */
function fitter(box, inner, wide = 0.88, tall = 0.78) {
  let last = "";
  return () => {
    const { clientWidth: w, clientHeight: h } = box;
    const looks = [inner.textContent, w, h, getComputedStyle(inner).fontFamily, getComputedStyle(inner.querySelector(".show") ?? inner).fontFamily, document.fonts.status].join("|");
    if (looks === last || !w || !h) return;
    last = looks;
    inner.style.fontSize = "100px";
    inner.style.fontSize = `${Math.min((w * wide) / inner.offsetWidth, (h * tall) / inner.offsetHeight) * 100}px`;
  };
}

function digital(el, { cols, rows }) {
  // Side by side only when it's wide and low; otherwise the date goes underneath and the digits get bigger.
  const row = rows > 2 && cols / rows >= 3;
  const box = make("div", "box");
  const inner = make("div", `fit ${row ? "row" : "stack"}`);
  const digits = make("span");
  const half = make("span", "half");
  const weekday = make("span", "show");
  const date = make("span");
  put(inner, put(make("div", "time show"), digits, half));
  // Two rows tall is only enough for the time.
  if (rows > 2) put(inner, put(make("div", "when"), weekday, date));
  put(el, put(box, inner));
  const fit = fitter(box, inner);
  return (now) => {
    const parts = new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" }).formatToParts(now);
    digits.textContent = parts.filter((p) => p.type !== "dayPeriod").map((p) => p.value).join("").trim();
    half.textContent = parts.find((p) => p.type === "dayPeriod")?.value ?? "";
    weekday.textContent = now.toLocaleDateString([], { weekday: "long" });
    date.textContent = now.toLocaleDateString([], { month: "long", day: "numeric" });
    fit();
  };
}

function face(el, { cols, rows }) {
  // Small faces keep only the quarter marks, so they still read from across the room.
  const small = Math.min(cols, rows) <= 3;
  const marks = Array.from({ length: 12 }, (_, i) => {
    const quarter = i % 3 === 0;
    if (small && !quarter) return "";
    return `<line x1="50" y1="${quarter ? 7 : 8}" x2="50" y2="${quarter ? 16 : 12}" stroke="var(${quarter ? "--ink" : "--dim"})" stroke-width="${small ? 5 : quarter ? 2.8 : 1.5}" transform="rotate(${i * 30} 50 50)"/>`;
  }).join("");
  const hand = (name, from, to, width, color) =>
    `<line data-hand="${name}" x1="50" y1="${from}" x2="50" y2="${to}" stroke="var(${color})" stroke-width="${width}"/>`;
  const box = make("div", "box");
  box.innerHTML = `<svg viewBox="0 0 100 100" role="img" stroke-linecap="round">${marks}
    ${hand("hour", 50, 29, small ? 8 : 5.2, "--ink")}${hand("minute", 50, 17, small ? 6 : 3.6, "--ink")}
    ${small ? "" : hand("second", 59, 14, 1.3, "--accent")}<circle cx="50" cy="50" r="${small ? 5.5 : 3.4}" fill="var(--accent)"/></svg>`;
  put(el, box);
  const svg = box.firstElementChild;
  const turn = (name, degrees) => svg.querySelector(`[data-hand=${name}]`)?.setAttribute("transform", `rotate(${degrees} 50 50)`);
  return (now) => {
    const [h, m, s] = [now.getHours(), now.getMinutes(), now.getSeconds()];
    turn("hour", h * 30 + m / 2);
    turn("minute", m * 6 + s / 10);
    turn("second", s * 6);
    svg.setAttribute("aria-label", now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
  };
}

const HOURS = ["twelve", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"];
const PAST = ["", "five", "ten", "quarter", "twenty", "twenty-five", "half"];

/** To the nearest five minutes, as two lines: what comes before the hour, and the hour itself. */
export function inWords(now) {
  const near = new Date(now);
  near.setMinutes(Math.round(now.getMinutes() / 5) * 5, 0, 0);
  const step = near.getMinutes() / 5;
  const hour = near.getHours();
  if (step === 0) return hour === 0 ? ["It's", "midnight"] : hour === 12 ? ["It's", "noon"] : ["It's", `${HOURS[hour % 12]} o'clock`];
  return step <= 6 ? [`It's ${PAST[step]} past`, HOURS[hour % 12]] : [`It's ${PAST[12 - step]} to`, HOURS[(hour + 1) % 12]];
}

function words(el, { cols, rows }) {
  const box = make("div", "box");
  const inner = make("div", `fit show words${cols / rows >= 5 ? " line" : ""}`);
  const lead = make("span");
  const hour = make("span", "accent");
  put(el, put(box, put(inner, lead, hour)));
  const fit = fitter(box, inner);
  return (now) => {
    [lead.textContent, hour.textContent] = inWords(now);
    fit();
  };
}

function date(el) {
  const leaf = make("div", "leaf");
  const [top, rest] = [make("div", "box top"), make("div", "box")];
  const weekday = make("div", "fit show");
  const inner = make("div", "fit show rest");
  const [number, month] = [make("span"), make("span", "month")];
  put(el, put(leaf, put(top, weekday), put(rest, put(inner, number, month))));
  const fits = [fitter(top, weekday, 0.84, 0.6), fitter(rest, inner, 0.84, 0.84)];
  return (now) => {
    weekday.textContent = now.toLocaleDateString([], { weekday: "long" });
    number.textContent = now.getDate();
    month.textContent = now.toLocaleDateString([], { month: "long" });
    for (const fit of fits) fit();
  };
}

function day(el, { cols, rows, cell }) {
  const box = make("div", "day");
  const tall = rows >= 2;
  box.style.fontSize = `${cell * (tall ? 0.34 : 0.3)}px`;
  const [gone, mark] = [make("div", "gone"), make("div", "now")];
  put(box, put(make("div", "track"), gone, mark));
  box.setAttribute("role", "img");
  if (tall) {
    const hours = make("div", "hours");
    const every = cols >= 10 ? 3 : 6;
    for (let h = every; h < 24; h += every) {
      const label = make("span", "", new Date(2000, 0, 1, h).toLocaleTimeString([], { hour: "numeric" }));
      label.style.left = `${(h / 24) * 100}%`;
      hours.append(label);
    }
    box.append(hours);
  }
  put(el, box);
  return (now) => {
    const part = ((now.getHours() * 60 + now.getMinutes()) / 1440) * 100;
    gone.style.width = mark.style.left = `${part}%`;
    box.setAttribute("aria-label", `${Math.round(part)}% of today has gone`);
  };
}

/** The full page: a face, the time and date, and the day so far. */
function page(el, { cols, rows, cell }) {
  const tall = rows >= cols;
  const box = make("div", `page ${tall ? "tall" : "flat"}`);
  const [a, b, c] = [make("div"), make("div"), make("div")];
  put(el, put(box, a, b, c));
  const draws = [face(a, { cols: 8, rows: 8 }), digital(b, { cols: 6, rows: 4 }), day(c, { cols, rows: 2, cell })];
  return (now) => draws.forEach((draw) => draw(now));
}

const VIEWS = { digital, face, words, date, day, page };

export function mount(el, frame) {
  put(el, make("style", "", css));
  // The style tag must not count towards the height of what's drawn.
  const area = make("div");
  area.style.height = "100%";
  put(el, area);
  const draw = VIEWS[frame.view](area, frame);
  draw(new Date());
  const timer = setInterval(() => draw(new Date()), 1000);
  return () => clearInterval(timer);
}
