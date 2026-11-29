import {
  BOOKS,
  HEALTH_NOTE,
  INTERESTS,
  STYLE_COPY,
  chunksFor,
  excerpt,
  featuredPair,
  findIdea,
  getBook,
  nextIdeas,
  orderedBooks,
  screenBooks,
  speakMinutes,
} from "./data.js";
import { renderCover } from "./covers.js";

const KEY = "ember.v1";
const RATES = [1, 1.25, 1.5];

const app = document.querySelector("#app");

let state = load();
let ui = { filter: "all", resetArmed: false };
const player = {
  items: [],
  pos: 0,
  chunks: [],
  chunk: 0,
  playing: false,
  rate: 1,
  token: 0,
  timer: 0,
  speechOk: null,
};

function fresh() {
  return {
    style: null,
    topics: [],
    heard: {},
    stash: {},
    streak: { count: 0, last: "" },
    onboarded: false,
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    return { ...fresh(), ...JSON.parse(raw) };
  } catch {
    return fresh();
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode */
  }
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[ch]);
}

function localDay(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function styleKey() {
  return state.style === "male" || state.style === "female" ? state.style : "open";
}

function aimFor(idea) {
  return idea.aim[styleKey()] || idea.aim.open;
}

function totalIdeas() {
  return BOOKS.reduce((sum, book) => sum + book.ideas.length, 0);
}

function ideaMinutes(idea) {
  const words = `${idea.title} ${idea.body} ${idea.practice}`.trim().split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 155))} min`;
}

function currentRoute() {
  const raw = location.hash.replace(/^#/, "").replace(/^\//, "");
  const [name = "", id = ""] = raw.split("/");
  let page = name || (state.onboarded ? "home" : "welcome");
  if (!state.onboarded && ["home", "library", "stash", "you"].includes(page)) page = "welcome";
  if (page === "topics" && !state.style) page = "welcome";
  return { page, id };
}

function go(path) {
  const next = path.startsWith("#") ? path : `#/${path}`;
  if (location.hash === next) render();
  else location.hash = next;
}

function flame(size = 26) {
  return `<svg class="flame" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><path fill="#FF4B3A" d="M16.2 2.2c.4 4.6 2.2 6.8 3.6 8.2 1.6-2.2 1.7-4.6 1.5-6.6 3.6 2.6 6.7 6.6 6.7 12.2 0 6.4-4.8 11.6-11.8 11.6S4.4 22.4 4.4 16c0-3.6 1.5-6.2 3.4-8.4 1.2 2.6 2.8 3.8 4.2 4.2-.6-2.8-.2-6.2.4-9.6 1.2 2.2 2.4 3.2 3.8 3.2-.8-1.6-1.4-3.4-1.6-5.2z"/><path fill="#FFD56A" d="M16.2 16.2c1.4 1.8 3.4 2.6 3.4 5.2 0 2.4-1.8 4.2-4.2 4.2s-4.2-1.8-4.2-4.2c0-1.6.8-2.8 1.8-3.8.6 1.4 1.6 2 2.4 1.8-.4-1.6-.2-3.2.8-5.2z"/></svg>`;
}

function chevron() {
  return `<span class="chev" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></span>`;
}

function iconPlay() {
  return `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>`;
}

function iconPause() {
  return `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>`;
}

function iconBack() {
  return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`;
}

function iconBookmark(on) {
  return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3.2L6 20V5a1 1 0 0 1 1-1z"/></svg>`;
}

function iconClose() {
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
}

function navIcon(name) {
  const common = `viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
  if (name === "home") return `<svg ${common}><path d="M4 11.5 12 4l8 7.5"/><path d="M7 10.5V20h10v-9.5"/></svg>`;
  if (name === "library") return `<svg ${common}><path d="M5 5h5v14H5zM14 5h5v14h-5z"/></svg>`;
  if (name === "stash") return `<svg ${common}><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3.2L6 20V5a1 1 0 0 1 1-1z"/></svg>`;
  return `<svg ${common}><circle cx="12" cy="8" r="3.2"/><path d="M5.5 19.5c1.2-3 3.4-4.5 6.5-4.5s5.3 1.5 6.5 4.5"/></svg>`;
}

function coverButton(book) {
  return `<button class="cover" data-action="open-book" data-id="${esc(book.id)}" aria-label="${esc(book.title)}">${renderCover(book.id)}</button>`;
}

function stashButton(id) {
  const on = Boolean(state.stash[id]);
  return `<button class="icon-btn ${on ? "is-on" : ""}" data-action="stash" data-id="${esc(id)}" aria-pressed="${on ? "true" : "false"}" aria-label="${on ? "Remove from stash" : "Stash idea"}">${iconBookmark(on)}</button>`;
}

function heardMark(id) {
  return state.heard[id] ? `<span class="heard-dot" aria-label="Heard"></span>` : "";
}

function renderWelcome() {
  const covers = screenBooks().map(coverButton).join("");
  return `
    <section class="welcome">
      <div class="brand">${flame()}<span>Ember</span></div>
      <h1>Become a better you</h1>
      <p class="lede">with 5-min bite-sized audios<br>and the key ideas of books<br>worth slowing down for</p>
      <div class="cover-grid" aria-label="Featured books">${covers}</div>
      <h2 class="gender-title">Your gender influences<br>your learning style</h2>
      <div class="choice-row">
        <button class="choice" data-action="choose-style" data-style="male"><span>Male</span>${chevron()}</button>
        <button class="choice" data-action="choose-style" data-style="female"><span>Female</span>${chevron()}</button>
      </div>
      <button class="text-link" data-action="choose-style" data-style="open">Skip — show every idea</button>
    </section>`;
}

function renderTopics() {
  const cards = INTERESTS.map((item) => {
    const on = state.topics.includes(item.id);
    return `<button class="interest ${on ? "is-on" : ""}" data-action="toggle-topic" data-topic="${esc(item.id)}" aria-pressed="${on ? "true" : "false"}">
      <span><strong>${esc(item.title)}</strong><small>${esc(item.copy)}</small></span>
      <span class="tick" aria-hidden="true">✓</span>
    </button>`;
  }).join("");
  return `
    <header class="subhead"><button class="back-btn" data-action="back" data-fallback="#/welcome" aria-label="Back">${iconBack()}</button></header>
    <p class="eyebrow">Your shelf</p>
    <h1 class="page-title">Where should we start?</h1>
    <p class="page-copy">Pick any that fit. This changes the order of the shelf and the aim line on each idea. Every book stays available.</p>
    <div class="interest-list">${cards}</div>
    <button class="choice choice-wide" data-action="finish-onboarding"><span>Continue</span>${chevron()}</button>`;
}

function renderHome() {
  const feature = featuredPair(state);
  const upcoming = nextIdeas(state, 4);
  const shelf = orderedBooks(state).map(coverButton).join("");
  const heard = Object.keys(state.heard).length;
  return `
    <div class="home-top">
      <div class="brand">${flame()}<span>Ember</span></div>
      ${state.streak.count ? `<div class="streak" title="Days in a row with an idea finished">${flame(18)}<span>${state.streak.count}</span></div>` : ""}
    </div>
    <div class="home-copy">
      <h1>${esc(greeting())}</h1>
      <p>${esc(STYLE_COPY[styleKey()])} ${heard} of ${totalIdeas()} ideas heard.</p>
    </div>
    <article class="feature">
      ${coverButton(feature.book)}
      <div>
        <p class="kicker">${esc(feature.book.title)}</p>
        <h2>${heardMark(feature.idea.id)}${esc(feature.idea.title)}</h2>
        <p class="excerpt">${esc(excerpt(feature.idea.body))}</p>
        <div class="feature-actions">
          <button class="pill" data-action="play-idea" data-id="${esc(feature.idea.id)}">${iconPlay()} Play</button>
          <button class="ghost ${state.stash[feature.idea.id] ? "is-on" : ""}" data-action="stash" data-id="${esc(feature.idea.id)}" aria-pressed="${state.stash[feature.idea.id] ? "true" : "false"}">${iconBookmark(Boolean(state.stash[feature.idea.id]))} Stash</button>
        </div>
      </div>
    </article>
    <h2 class="section-label">Up next <span>about 1 min each</span></h2>
    <div>${upcoming.map(ideaRow).join("")}</div>
    <h2 class="section-label">Your shelf</h2>
    <div class="cover-grid">${shelf}</div>`;
}

function ideaRow(pair) {
  return `<div class="idea-row">
    <button class="idea-open" data-action="open-idea" data-id="${esc(pair.idea.id)}">
      <p class="kicker">${esc(pair.book.title)} · ${ideaMinutes(pair.idea)}</p>
      <strong>${heardMark(pair.idea.id)}${esc(pair.idea.title)}</strong>
      <small>${esc(excerpt(pair.idea.body, 90))}</small>
    </button>
    ${stashButton(pair.idea.id)}
  </div>`;
}

function renderLibrary() {
  const chips = [{ id: "all", title: "All" }, ...INTERESTS]
    .map((item) => `<button class="chip ${ui.filter === item.id ? "is-on" : ""}" data-action="filter" data-topic="${esc(item.id)}">${esc(item.title)}</button>`)
    .join("");
  let books = orderedBooks(state);
  if (ui.filter !== "all") books = books.filter((book) => book.topics.includes(ui.filter));
  const grid = books.length
    ? `<div class="cover-grid">${books.map(coverButton).join("")}</div>`
    : `<div class="empty"><h2>Nothing in this lane</h2><p>Try another interest, or clear the filter.</p></div>`;
  return `
    <p class="eyebrow">Library</p>
    <h1 class="page-title">Eight briefings</h1>
    <p class="page-copy">Original key ideas, ordered for the style you picked. Open a cover, or listen from the top.</p>
    <div class="filters" role="tablist">${chips}</div>
    ${grid}`;
}

function renderBook(id) {
  const book = getBook(id);
  if (!book) return missing("That briefing is not on the shelf.");
  const minutes = speakMinutes(book);
  const ideas = book.ideas
    .map((idea, index) => `<div class="idea-row">
      <button class="idea-open" data-action="open-idea" data-id="${esc(idea.id)}">
        <p class="kicker">${index + 1} · ${ideaMinutes(idea)}</p>
        <strong>${heardMark(idea.id)}${esc(idea.title)}</strong>
        <small>${esc(excerpt(idea.body, 96))}</small>
      </button>
      <button class="icon-btn" data-action="play-idea" data-id="${esc(idea.id)}" aria-label="Play ${esc(idea.title)}">${iconPlay()}</button>
    </div>`)
    .join("");
  return `
    <header class="subhead">
      <button class="back-btn" data-action="back" data-fallback="${state.onboarded ? "#/library" : "#/welcome"}" aria-label="Back">${iconBack()}</button>
    </header>
    <div class="hero-cover">${renderCover(book.id)}</div>
    <h1 class="book-title">${esc(book.title)}</h1>
    <p class="byline">Themes associated with ${esc(book.author)}</p>
    <p class="note">Original briefing · about ${minutes} min. Not an excerpt or a recording of the book.</p>
    <div class="book-actions">
      <button class="choice" data-action="play-book" data-id="${esc(book.id)}"><span>Listen</span>${chevron()}</button>
    </div>
    ${book.health ? `<p class="health-note">${esc(HEALTH_NOTE)}</p>` : ""}
    <h2 class="section-label">Key ideas <span>${book.ideas.length}</span></h2>
    <div>${ideas}</div>`;
}

function renderIdea(id) {
  const found = findIdea(id);
  if (!found) return missing("That idea is not on the shelf.");
  const { book, idea } = found;
  const chunks = chunksFor(idea);
  const body = chunks
    .map((chunk, index) => (chunk.target === "body" ? `<span data-chunk="${index}">${esc(chunk.text)} </span>` : ""))
    .join("");
  const index = book.ideas.findIndex((item) => item.id === idea.id);
  const next = book.ideas[index + 1];
  const practiceIndex = chunks.findIndex((chunk) => chunk.target === "practice");
  return `
    <article class="idea-page" data-reading="${esc(idea.id)}">
      <header class="subhead">
        <button class="back-btn" data-action="back" data-fallback="#/book/${esc(book.id)}" aria-label="Back to book">${iconBack()}</button>
        ${stashButton(idea.id)}
      </header>
      <p class="kicker">${esc(book.title)} · ${ideaMinutes(idea)}</p>
      <h1 data-chunk="0">${esc(idea.title)}</h1>
      <p class="body-copy">${body}</p>
      <div class="aim"><span>Aim</span><p>${esc(aimFor(idea))}</p></div>
      <div class="practice" data-chunk="${practiceIndex}"><span>Try this</span><p>${esc(idea.practice)}</p></div>
      ${book.health ? `<p class="health-note">${esc(HEALTH_NOTE)}</p>` : ""}
      <div class="book-actions">
        <button class="choice" data-action="play-idea" data-id="${esc(idea.id)}"><span>Play</span>${chevron()}</button>
        ${next ? `<button class="choice" data-action="open-idea" data-id="${esc(next.id)}" style="background:#efeae2;color:#1c1c1c"><span>Next</span>${chevron()}</button>` : ""}
      </div>
    </article>`;
}

function renderStash() {
  const pairs = Object.keys(state.stash)
    .map((id) => findIdea(id))
    .filter(Boolean)
    .sort((a, b) => state.stash[b.idea.id] - state.stash[a.idea.id]);
  if (!pairs.length) {
    return `
      <p class="eyebrow">Stash</p>
      <div class="empty">
        <div class="brand">${flame(32)}<span>Ember</span></div>
        <h2>Nothing saved yet</h2>
        <p>Stash an idea when you want it waiting for later.</p>
        <button class="choice choice-wide" data-action="go" data-fallback="#/library"><span>Browse the shelf</span>${chevron()}</button>
      </div>`;
  }
  return `
    <p class="eyebrow">Stash</p>
    <h1 class="page-title">Saved ideas</h1>
    <p class="page-copy">${pairs.length} waiting. They stay on this device.</p>
    <div>${pairs.map(ideaRow).join("")}</div>`;
}

function renderYou() {
  const styles = [
    ["female", "Female"],
    ["male", "Male"],
    ["open", "Open"],
  ]
    .map(([id, label]) => `<button class="chip ${styleKey() === id ? "is-on" : ""}" data-action="set-style" data-style="${id}">${label}</button>`)
    .join("");
  const topics = INTERESTS.map((item) => {
    const on = state.topics.includes(item.id);
    return `<button class="chip ${on ? "is-on" : ""}" data-action="toggle-topic" data-topic="${esc(item.id)}" aria-pressed="${on}">${esc(item.title)}</button>`;
  }).join("");
  return `
    <p class="eyebrow">You</p>
    <h1 class="page-title">Your style</h1>
    <p class="page-copy">The intro line is a starting preference. It changes which books come first and which aim line you see. The ideas themselves stay the same.</p>
    <div class="stat-row">
      <div class="stat"><b>${Object.keys(state.heard).length}</b><span>Ideas heard</span></div>
      <div class="stat"><b>${state.streak.count}</b><span>Day streak</span></div>
    </div>
    <div class="you-block">
      <h2>Shelf order</h2>
      <div class="style-pills">${styles}</div>
    </div>
    <div class="you-block">
      <h2>Interests</h2>
      <div class="filters">${topics}</div>
    </div>
    <div class="you-block">
      <h2>About Ember</h2>
      <p class="fine">These are original five-minute briefings inspired by the themes of well-known books. They are not excerpts, audiobook readings, or the authors’ words. Playback uses your device’s voice when it has one, and a paced read-along either way. Saved ideas stay in this browser.</p>
    </div>
    <button class="danger" data-action="reset">${ui.resetArmed ? "Tap again to erase this device" : "Start over on this device"}</button>`;
}

function missing(message) {
  return `<div class="empty"><h2>${esc(message)}</h2><button class="choice choice-wide" data-action="go" data-fallback="${state.onboarded ? "#/home" : "#/welcome"}"><span>Back</span>${chevron()}</button></div>`;
}

function renderPlayer() {
  const item = player.items[player.pos];
  if (!item) return `<div class="player" hidden></div>`;
  const pct = player.chunks.length ? (player.chunk / player.chunks.length) * 100 : 0;
  return `
    <div class="player">
      <div class="player-cover" data-book="${esc(item.book.id)}">${renderCover(item.book.id)}</div>
      <button class="player-meta" data-action="open-idea" data-id="${esc(item.idea.id)}">
        <span class="kicker player-kicker">${esc(item.book.title)}</span>
        <span class="player-title">${esc(item.idea.title)}</span>
        <span class="player-track"><span class="player-fill" style="width:${pct}%"></span></span>
      </button>
      <button class="icon-btn" data-action="player-rate" aria-label="Playback speed">${player.rate}×</button>
      <button class="icon-btn" data-action="player-toggle" aria-label="${player.playing ? "Pause" : "Play"}">${player.playing ? iconPause() : iconPlay()}</button>
    </div>`;
}

function renderNav(page) {
  if (!state.onboarded) return "";
  const items = [
    ["home", "Home"],
    ["library", "Library"],
    ["stash", "Stash"],
    ["you", "You"],
  ];
  return `<nav class="nav" aria-label="Primary">${items
    .map(([id, label]) => `<button data-action="go" data-fallback="#/${id}" class="${page === id ? "is-on" : ""}" aria-current="${page === id ? "page" : "false"}">${navIcon(id)}<span>${label}</span></button>`)
    .join("")}</nav>`;
}

function viewFor(route) {
  if (route.page === "welcome") return renderWelcome();
  if (route.page === "topics") return renderTopics();
  if (route.page === "home") return renderHome();
  if (route.page === "library") return renderLibrary();
  if (route.page === "book") return renderBook(route.id);
  if (route.page === "idea") return renderIdea(route.id);
  if (route.page === "stash") return renderStash();
  if (route.page === "you") return renderYou();
  return missing("That page is not on the shelf.");
}

function render({ keepScroll = false } = {}) {
  const scroller = app.querySelector(".view");
  const top = keepScroll && scroller ? scroller.scrollTop : 0;
  const route = currentRoute();
  const empty = !player.items.length && !state.onboarded;
  app.innerHTML = `
    <div class="view">${viewFor(route)}</div>
    <div class="dock" data-empty="${empty ? "true" : "false"}">
      ${renderPlayer()}
      ${renderNav(route.page)}
    </div>`;
  const next = app.querySelector(".view");
  if (next) next.scrollTop = top;
  syncReading();
  const heading = next?.querySelector("h1");
  if (heading && !keepScroll) heading.setAttribute("tabindex", "-1");
}

function syncPlayer() {
  const dock = app.querySelector(".dock");
  const current = app.querySelector(".player");
  if (!dock || !current) return;
  const empty = !player.items.length && !state.onboarded;
  dock.dataset.empty = empty ? "true" : "false";
  const wrap = document.createElement("div");
  wrap.innerHTML = renderPlayer();
  current.replaceWith(wrap.firstElementChild);
  syncReading();
}

function syncReading() {
  document.querySelectorAll(".is-reading").forEach((node) => node.classList.remove("is-reading"));
  const item = player.items[player.pos];
  if (!item || !player.chunks.length) return;
  const root = document.querySelector(`[data-reading="${CSS.escape(item.idea.id)}"]`);
  if (!root) return;
  const node = root.querySelector(`[data-chunk="${player.chunk}"]`);
  if (node) node.classList.add("is-reading");
}

function markHeard(id) {
  if (state.heard[id]) return;
  state.heard[id] = Date.now();
  const today = localDay();
  if (state.streak.last !== today) {
    state.streak.count = state.streak.last === localDay(-1) ? state.streak.count + 1 : 1;
    state.streak.last = today;
  }
  save();
}

function stopSpeech() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

function stopPlayer() {
  player.playing = false;
  player.token += 1;
  clearTimeout(player.timer);
  stopSpeech();
  player.items = [];
  player.chunks = [];
  player.chunk = 0;
  syncPlayer();
}

function playFromIdea(ideaId, restOfBook) {
  const found = findIdea(ideaId);
  if (!found) return;
  const start = found.book.ideas.findIndex((item) => item.id === ideaId);
  const ideas = restOfBook ? found.book.ideas.slice(start) : [found.idea];
  player.items = ideas.map((idea) => ({ book: found.book, idea }));
  player.pos = 0;
  startItem();
}

function startItem() {
  const item = player.items[player.pos];
  if (!item) {
    stopPlayer();
    return;
  }
  player.chunks = chunksFor(item.idea);
  player.chunk = 0;
  player.playing = true;
  speakChunk();
}

function speakChunk() {
  const item = player.items[player.pos];
  const chunk = player.chunks[player.chunk];
  if (!item || !chunk) {
    finishItem();
    return;
  }
  const my = ++player.token;
  clearTimeout(player.timer);
  const words = chunk.text.split(/\s+/).length;
  const ms = Math.max(1100, (words / (2.7 * player.rate)) * 1000);
  const finish = () => {
    if (my !== player.token) return;
    player.token += 1;
    clearTimeout(player.timer);
    stopSpeech();
    if (!player.playing) return;
    player.chunk += 1;
    if (player.chunk >= player.chunks.length) finishItem();
    else speakChunk();
  };
  if (player.speechOk !== false && "speechSynthesis" in window) {
    try {
      const utterance = new SpeechSynthesisUtterance(chunk.text);
      utterance.rate = player.rate;
      const started = performance.now();
      utterance.onend = () => {
        if (performance.now() - started < 280) {
          player.speechOk = false;
          clearTimeout(player.timer);
          player.timer = setTimeout(finish, ms);
          return;
        }
        finish();
      };
      utterance.onerror = () => {
        player.speechOk = false;
      };
      stopSpeech();
      window.speechSynthesis.speak(utterance);
      const voices = window.speechSynthesis.getVoices().length > 0;
      player.timer = setTimeout(finish, voices ? ms * 1.8 + 1200 : ms);
    } catch {
      player.speechOk = false;
      player.timer = setTimeout(finish, ms);
    }
  } else {
    player.timer = setTimeout(finish, ms);
  }
  syncPlayer();
}

function finishItem() {
  const item = player.items[player.pos];
  if (item) markHeard(item.idea.id);
  player.pos += 1;
  if (player.pos >= player.items.length) {
    player.playing = false;
    player.token += 1;
    clearTimeout(player.timer);
    stopSpeech();
    player.items = [];
    player.chunks = [];
    render({ keepScroll: true });
    return;
  }
  startItem();
}

function togglePlayer() {
  if (!player.items.length) return;
  if (player.playing) {
    player.playing = false;
    player.token += 1;
    clearTimeout(player.timer);
    stopSpeech();
    syncPlayer();
    return;
  }
  player.playing = true;
  speakChunk();
}

function onClick(event) {
  const target = event.target.closest("[data-action]");
  if (!target || !app.contains(target)) return;
  const { action, id, style, topic, fallback } = target.dataset;

  if (action === "choose-style") {
    state.style = style;
    ui.resetArmed = false;
    save();
    go("#/topics");
    return;
  }
  if (action === "toggle-topic") {
    const picked = new Set(state.topics);
    if (picked.has(topic)) picked.delete(topic);
    else picked.add(topic);
    state.topics = INTERESTS.map((item) => item.id).filter((item) => picked.has(item));
    save();
    render({ keepScroll: true });
    return;
  }
  if (action === "finish-onboarding") {
    state.onboarded = true;
    save();
    go("#/home");
    return;
  }
  if (action === "open-book") {
    go(`#/book/${id}`);
    return;
  }
  if (action === "open-idea") {
    go(`#/idea/${id}`);
    return;
  }
  if (action === "play-idea") {
    playFromIdea(id, false);
    return;
  }
  if (action === "play-book") {
    const book = getBook(id);
    if (book) playFromIdea(book.ideas[0].id, true);
    return;
  }
  if (action === "stash") {
    if (state.stash[id]) delete state.stash[id];
    else state.stash[id] = Date.now();
    save();
    if (currentRoute().page === "stash") render({ keepScroll: true });
    else render({ keepScroll: true });
    return;
  }
  if (action === "player-toggle") {
    togglePlayer();
    return;
  }
  if (action === "player-rate") {
    const index = RATES.indexOf(player.rate);
    player.rate = RATES[(index + 1) % RATES.length];
    syncPlayer();
    return;
  }
  if (action === "back" || action === "go") {
    go(fallback || (state.onboarded ? "#/home" : "#/welcome"));
    return;
  }
  if (action === "filter") {
    ui.filter = topic;
    render({ keepScroll: true });
    return;
  }
  if (action === "set-style") {
    state.style = style;
    state.onboarded = true;
    save();
    render({ keepScroll: true });
    return;
  }
  if (action === "reset") {
    if (!ui.resetArmed) {
      ui.resetArmed = true;
      render({ keepScroll: true });
      return;
    }
    stopPlayer();
    state = fresh();
    ui = { filter: "all", resetArmed: false };
    save();
    go("#/welcome");
  }
}

app.addEventListener("click", onClick);
window.addEventListener("hashchange", () => {
  ui.resetArmed = false;
  render();
});
render();
