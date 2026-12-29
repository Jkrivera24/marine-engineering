(function () {
  const DATA = window.PSC_DATA;
  const STORE = "psc-round-v1";
  const CODE_MAP = Object.fromEntries(DATA.codes.map((row) => [row.code, row.name]));
  const ALL_ITEMS = DATA.sections.flatMap((section) =>
    section.items.map((item) => ({ ...item, sectionId: section.id, sectionTitle: section.title }))
  );

  const app = document.getElementById("app");

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORE)) || emptyState();
    } catch {
      return emptyState();
    }
  }

  function emptyState() {
    return { ships: [], checks: [], activeShipId: null, activeCheckId: null, view: "home" };
  }

  function save(state) {
    localStorage.setItem(STORE, JSON.stringify(state));
  }

  let state = load();
  let ui = {
    query: "",
    section: "all",
    riskOnly: false,
    codeQuery: "",
    codeGroup: "all",
    draft: { name: "", imo: "", port: "", type: "arrival" },
    formError: "",
  };

  function shipById(id) {
    return state.ships.find((ship) => ship.id === id);
  }

  function checkById(id) {
    return state.checks.find((check) => check.id === id);
  }

  function activeShip() {
    return shipById(state.activeShipId);
  }

  function activeCheck() {
    return checkById(state.activeCheckId);
  }

  function itemsFor(check) {
    if (!check) return [];
    if (check.type !== "round") return ALL_ITEMS;
    const openIds = new Set(openDefects(check.shipId).map((row) => row.item.id));
    return ALL_ITEMS.filter((item) => item.detain || openIds.has(item.id) || (check.answers && check.answers[item.id]));
  }

  function previousDefect(shipId, itemId, checkId) {
    return openDefects(shipId).find((row) => row.item.id === itemId && row.answer.checkId !== checkId);
  }

  function progress(check) {
    const items = itemsFor(check);
    const answers = check.answers || {};
    const done = items.filter((item) => answers[item.id] && answers[item.id].status).length;
    const defects = items.filter((item) => answers[item.id] && answers[item.id].status === "defect").length;
    return { total: items.length, done, defects, open: items.length - done };
  }

  function openDefects(shipId) {
    const checks = state.checks.filter((check) => check.shipId === shipId);
    const latest = {};
    checks
      .slice()
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .forEach((check) => {
        Object.entries(check.answers || {}).forEach(([itemId, answer]) => {
          latest[itemId] = { ...answer, checkId: check.id, date: check.date };
        });
      });
    return ALL_ITEMS.filter((item) => latest[item.id] && latest[item.id].status === "defect").map((item) => ({
      item,
      answer: latest[item.id],
    }));
  }

  function setView(view) {
    state.view = view;
    save(state);
    render();
  }

  function findExistingShip(name, imo) {
    if (imo) {
      const byImo = state.ships.find((ship) => ship.imo && ship.imo === imo);
      if (byImo) return byImo;
    }
    return state.ships.find((ship) => ship.name.toLowerCase() === name.toLowerCase());
  }

  function startShip(event) {
    event.preventDefault();
    const name = ui.draft.name.trim();
    const imo = ui.draft.imo.trim();
    const port = ui.draft.port.trim();
    if (!name) {
      ui.formError = "Enter the ship name to start the check.";
      render();
      const nameField = document.querySelector('#ship-form input[name="name"]');
      if (nameField) {
        nameField.focus();
        nameField.setSelectionRange(nameField.value.length, nameField.value.length);
      }
      return;
    }
    const existing = findExistingShip(name, imo);
    const ship = existing || {
      id: uid(),
      name,
      imo,
      port,
      joined: today(),
    };
    if (existing) {
      existing.name = name;
      existing.imo = imo || existing.imo;
      existing.port = port || existing.port;
      existing.joined = today();
    } else {
      state.ships.unshift(ship);
    }
    const check = {
      id: uid(),
      shipId: ship.id,
      type: ui.draft.type,
      date: today(),
      createdAt: new Date().toISOString(),
      answers: {},
    };
    state.checks.unshift(check);
    state.activeShipId = ship.id;
    state.activeCheckId = check.id;
    state.view = "check";
    ui.draft = { name: "", imo: "", port: "", type: "arrival" };
    ui.formError = "";
    save(state);
    render();
  }

  function startCheck(type) {
    const ship = activeShip();
    if (!ship) {
      setView("ships");
      return;
    }
    const check = {
      id: uid(),
      shipId: ship.id,
      type,
      date: today(),
      createdAt: new Date().toISOString(),
      answers: {},
    };
    state.checks.unshift(check);
    state.activeCheckId = check.id;
    state.view = "check";
    save(state);
    render();
  }

  function setAnswer(itemId, status) {
    const check = activeCheck();
    if (!check) return;
    const current = check.answers[itemId] || { status: "", note: "" };
    check.answers[itemId] = { ...current, status: current.status === status ? "" : status };
    save(state);
    render();
  }

  function setNote(itemId, note) {
    const check = activeCheck();
    if (!check) return;
    const current = check.answers[itemId] || { status: "defect", note: "" };
    check.answers[itemId] = { ...current, note };
    save(state);
  }

  function typeLabel(type) {
    if (type === "round") return "Regular round";
    if (type === "psc") return "Before PSC";
    return "Onboard arrival";
  }

  function header() {
    const ship = activeShip();
    return `
      <header class="top">
        <div>
          <p class="brand">PSC Round</p>
          <p class="tag">${ship ? `${escapeHtml(ship.name)}${ship.port ? " · " + escapeHtml(ship.port) : ""}` : "Onboard check for every ship visit"}</p>
        </div>
      </header>
    `;
  }

  function nav() {
    const tabs = [
      ["home", "Home"],
      ["check", "Check"],
      ["codes", "Codes"],
      ["ships", "Ships"],
    ];
    return `<nav class="nav">${tabs
      .map(([id, label]) => `<button type="button" class="${state.view === id ? "active" : ""}" data-view="${id}">${label}</button>`)
      .join("")}</nav>`;
  }

  function homeView() {
    const ship = activeShip();
    const check = activeCheck();
    const stats = check ? progress(check) : null;
    const defects = ship ? openDefects(ship.id) : [];
    return `
      ${header()}
      ${
        ship
          ? `<section class="card">
              <h2>${escapeHtml(ship.name)}</h2>
              <p class="muted">${ship.imo ? "IMO " + escapeHtml(ship.imo) + " · " : ""}${ship.port ? escapeHtml(ship.port) + " · " : ""}Joined ${escapeHtml(ship.joined)}</p>
              ${
                stats
                  ? `<div class="stats">
                      <div class="stat"><strong>${stats.done}/${stats.total}</strong><span class="small">Checked</span></div>
                      <div class="stat"><strong>${stats.defects}</strong><span class="small">Defects this check</span></div>
                      <div class="stat"><strong>${defects.length}</strong><span class="small">Still open</span></div>
                    </div>
                    <p class="muted small">${typeLabel(check.type)} · ${escapeHtml(check.date)}</p>`
                  : `<p class="empty">No check started on this ship yet.</p>`
              }
              <div class="row" style="margin-top:12px">
                <button class="btn" data-view="check">Continue check</button>
                <button class="btn ghost" data-start="round">Regular round</button>
                <button class="btn ghost" data-start="psc">Before PSC</button>
              </div>
            </section>`
          : `<section class="card">
              <h2>Start this ship</h2>
              <p class="muted">Use this every time you join. If the ship is already saved, a new check starts on that ship. Checks stay on this phone.</p>
              ${shipForm()}
            </section>`
      }
      ${
        defects.length
          ? `<section class="card">
              <h3>Open defects</h3>
              ${defects
                .map(
                  ({ item, answer }) => `<div class="item">
                    <div class="codes">${item.codes.join(" / ")}</div>
                    <div>${escapeHtml(item.text)}</div>
                    <p class="muted small">${escapeHtml(answer.note || "No note")} · last seen ${escapeHtml(answer.date)}</p>
                  </div>`
                )
                .join("")}
            </section>`
          : ""
      }
      <section class="card">
        <h3>How to use it onboard</h3>
        <p class="muted">On joining, run the arrival check. While onboard, run a regular round of the high-detention items. Before a PSC visit, run the full list again. Mark OK, Defect, or Skip. Defects stay open until a later check marks them OK.</p>
      </section>
    `;
  }

  function shipForm() {
    return `
      <form class="stack" id="ship-form">
        <label class="field">Ship name<input name="name" value="${escapeAttr(ui.draft.name)}" placeholder="MV Example" /></label>
        <label class="field">IMO number<input name="imo" value="${escapeAttr(ui.draft.imo)}" inputmode="numeric" placeholder="Optional" /></label>
        <label class="field">Port<input name="port" value="${escapeAttr(ui.draft.port)}" placeholder="Optional" /></label>
        <label class="field">First check
          <select name="type">
            <option value="arrival" ${ui.draft.type === "arrival" ? "selected" : ""}>Onboard arrival</option>
            <option value="round" ${ui.draft.type === "round" ? "selected" : ""}>Regular round</option>
            <option value="psc" ${ui.draft.type === "psc" ? "selected" : ""}>Before PSC</option>
          </select>
        </label>
        ${ui.formError ? `<p class="banner">${escapeHtml(ui.formError)}</p>` : ""}
        <button class="btn" type="submit">Start onboard check</button>
      </form>
    `;
  }

  function checkView() {
    const check = activeCheck();
    const ship = activeShip();
    if (!ship || !check) {
      return `${header()}<section class="card"><h2>No active check</h2><p class="muted">Start a ship first, then run a round.</p>${shipForm()}</section>`;
    }
    const stats = progress(check);
    const q = ui.query.trim().toLowerCase();
    const sections = DATA.sections
      .map((section) => {
        const items = itemsFor(check).filter((item) => item.sectionId === section.id).filter((item) => {
          if (ui.section !== "all" && section.id !== ui.section) return false;
          if (ui.riskOnly && !item.detain) return false;
          if (!q) return true;
          const hay = [item.text, section.title, ...item.codes, ...item.codes.map((code) => CODE_MAP[code] || "")].join(" ").toLowerCase();
          return hay.includes(q);
        });
        return { ...section, items };
      })
      .filter((section) => section.items.length);

    return `
      ${header()}
      <section class="card">
        <h2>${typeLabel(check.type)}</h2>
        <p class="muted">${escapeHtml(ship.name)} · ${escapeHtml(check.date)}</p>
        <div class="stats">
          <div class="stat"><strong>${stats.done}/${stats.total}</strong><span class="small">Checked</span></div>
          <div class="stat"><strong>${stats.defects}</strong><span class="small">Defects</span></div>
          <div class="stat"><strong>${stats.open}</strong><span class="small">Left</span></div>
        </div>
        <div class="stack">
          <input id="check-query" value="${escapeAttr(ui.query)}" placeholder="Search item or code" />
          <select id="check-section">
            <option value="all">All areas</option>
            ${DATA.sections.map((section) => `<option value="${section.id}" ${ui.section === section.id ? "selected" : ""}>${escapeHtml(section.title)}</option>`).join("")}
          </select>
          ${
            check.type === "round"
              ? `<p class="muted small">Regular round covers high-detention items and any defects still open.</p>`
              : `<div class="chips"><button class="chip ${ui.riskOnly ? "active" : ""}" data-risk="1">High-detention only</button></div>`
          }
        </div>
      </section>
      ${
        sections.length
          ? sections
              .map((section) => {
                const done = section.items.filter((item) => check.answers[item.id] && check.answers[item.id].status).length;
                return `<section class="card">
                  <h3>${escapeHtml(section.title)}</h3>
                  <p class="muted small">${done}/${section.items.length} checked</p>
                  ${section.items.map((item) => itemRow(item, check.answers[item.id] || {}, check)).join("")}
                </section>`;
              })
              .join("")
          : `<p class="empty">No items match that search.</p>`
      }
    `;
  }

  function itemRow(item, answer, check) {
    const status = answer.status || "";
    const carried = check ? previousDefect(check.shipId, item.id, check.id) : null;
    return `
      <div class="item">
        <div class="item-head">
          <div>
            <div class="codes">${item.codes.join(" / ")}</div>
            <div>${escapeHtml(item.text)}</div>
            ${carried ? `<p class="muted small">Still open from ${escapeHtml(carried.answer.date)}: ${escapeHtml(carried.answer.note || "No note")}</p>` : ""}
          </div>
          ${carried ? `<span class="risk">Open defect</span>` : item.detain ? `<span class="risk">Detention risk</span>` : ""}
        </div>
        <div class="status-row">
          <button type="button" class="${status === "ok" ? "on-ok" : ""}" data-item="${item.id}" data-status="ok">OK</button>
          <button type="button" class="${status === "defect" ? "on-bad" : ""}" data-item="${item.id}" data-status="defect">Defect</button>
          <button type="button" class="${status === "skip" ? "on-skip" : ""}" data-item="${item.id}" data-status="skip">Skip</button>
        </div>
        ${
          status === "defect"
            ? `<label class="field note">What is wrong<textarea data-note="${item.id}" placeholder="Note for the next round">${escapeHtml(answer.note || (carried && carried.answer.note) || "")}</textarea></label>`
            : ""
        }
      </div>
    `;
  }

  function codesView() {
    const q = ui.codeQuery.trim().toLowerCase();
    const rows = DATA.codes.filter((row) => {
      if (ui.codeGroup !== "all" && row.code.slice(0, 2) !== ui.codeGroup) return false;
      if (!q) return true;
      return row.code.includes(q) || row.name.toLowerCase().includes(q);
    });
    return `
      ${header()}
      <section class="card">
        <h2>Inspection codes</h2>
        <p class="muted">5-digit PSC deficiency codes. First two digits are the inspection area.</p>
        <div class="stack" style="margin-top:12px">
          <input id="code-query" value="${escapeAttr(ui.codeQuery)}" placeholder="Search 07105 or lifeboat" />
          <select id="code-group">
            <option value="all">All groups</option>
            ${DATA.categories.map((cat) => `<option value="${cat.id}" ${ui.codeGroup === cat.id ? "selected" : ""}>${cat.id} ${escapeHtml(cat.name)}</option>`).join("")}
          </select>
          <p class="muted small">${rows.length} codes</p>
        </div>
      </section>
      <section class="card">
        <table class="table">
          <thead><tr><th>Code</th><th>Item</th></tr></thead>
          <tbody>
            ${rows.map((row) => `<tr><td>${row.code}</td><td>${escapeHtml(row.name)}</td></tr>`).join("")}
          </tbody>
        </table>
      </section>
      <section class="card">
        <h3>Action codes</h3>
        <table class="table">
          <thead><tr><th>Code</th><th>Action</th></tr></thead>
          <tbody>
            ${DATA.actions.map((row) => `<tr><td>${row.code}</td><td>${escapeHtml(row.name)}</td></tr>`).join("")}
          </tbody>
        </table>
      </section>
    `;
  }

  function shipsView() {
    return `
      ${header()}
      <section class="card">
        <h2>Ships and checks</h2>
        <p class="muted">Joining a saved ship starts a new check on that ship. Old checks stay here.</p>
        ${shipForm()}
      </section>
      <section class="card">
        <h3>Saved ships</h3>
        ${
          state.ships.length
            ? state.ships
                .map((ship) => {
                  const checks = state.checks.filter((check) => check.shipId === ship.id);
                  const defects = openDefects(ship.id).length;
                  return `<button class="list-btn" data-open-ship="${ship.id}">
                    <strong>${escapeHtml(ship.name)}</strong>
                    <div class="muted small">${checks.length} checks · ${defects} open ${defects === 1 ? "defect" : "defects"}${ship.id === state.activeShipId ? " · current" : ""}</div>
                  </button>`;
                })
                .join("")
            : `<p class="empty">No ships saved yet.</p>`
        }
      </section>
      ${
        activeShip()
          ? `<section class="card">
              <h3>Checks on ${escapeHtml(activeShip().name)}</h3>
              ${state.checks
                .filter((check) => check.shipId === state.activeShipId)
                .map((check) => {
                  const stats = progress(check);
                  return `<button class="list-btn" data-open-check="${check.id}">
                    <strong>${typeLabel(check.type)}</strong>
                    <div class="muted small">${escapeHtml(check.date)} · ${stats.done}/${stats.total} · ${stats.defects} ${stats.defects === 1 ? "defect" : "defects"} on this check</div>
                  </button>`;
                })
                .join("")}
            </section>`
          : ""
      }
      <section class="card">
        <h3>PSC regimes</h3>
        ${DATA.regimes.map((regime) => `<div class="item"><strong>${escapeHtml(regime.name)}</strong><div class="muted small">${escapeHtml(regime.region)}</div><div class="small">${escapeHtml(regime.members)}</div></div>`).join("")}
      </section>
    `;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function escapeAttr(value) {
    return escapeHtml(value).replaceAll("'", "&#39;");
  }

  function render() {
    const view = state.view || "home";
    const body = view === "check" ? checkView() : view === "codes" ? codesView() : view === "ships" ? shipsView() : homeView();
    app.innerHTML = body + nav();
    bind();
  }

  function bind() {
    app.querySelectorAll("[data-view]").forEach((button) => {
      button.addEventListener("click", () => setView(button.dataset.view));
    });
    const form = document.getElementById("ship-form");
    if (form) {
      form.addEventListener("submit", startShip);
      form.addEventListener("input", (event) => {
        ui.draft[event.target.name] = event.target.value;
        if (event.target.name === "name" && ui.formError && event.target.value.trim()) {
          ui.formError = "";
          const banner = form.querySelector(".banner");
          if (banner) banner.remove();
        }
      });
    }
    app.querySelectorAll("[data-start]").forEach((button) => {
      button.addEventListener("click", () => startCheck(button.dataset.start));
    });
    const checkQuery = document.getElementById("check-query");
    if (checkQuery) {
      checkQuery.addEventListener("input", (event) => {
        ui.query = event.target.value;
        render();
        const again = document.getElementById("check-query");
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      });
    }
    const sectionSelect = document.getElementById("check-section");
    if (sectionSelect) {
      sectionSelect.addEventListener("change", (event) => {
        ui.section = event.target.value;
        render();
      });
    }
    const risk = app.querySelector("[data-risk]");
    if (risk) {
      risk.addEventListener("click", () => {
        ui.riskOnly = !ui.riskOnly;
        render();
      });
    }
    app.querySelectorAll("[data-status]").forEach((button) => {
      button.addEventListener("click", () => setAnswer(button.dataset.item, button.dataset.status));
    });
    app.querySelectorAll("[data-note]").forEach((field) => {
      field.addEventListener("input", (event) => setNote(field.dataset.note, event.target.value));
    });
    const codeQuery = document.getElementById("code-query");
    if (codeQuery) {
      codeQuery.addEventListener("input", (event) => {
        ui.codeQuery = event.target.value;
        render();
        const again = document.getElementById("code-query");
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      });
    }
    const codeGroup = document.getElementById("code-group");
    if (codeGroup) {
      codeGroup.addEventListener("change", (event) => {
        ui.codeGroup = event.target.value;
        render();
      });
    }
    app.querySelectorAll("[data-open-ship]").forEach((button) => {
      button.addEventListener("click", () => {
        state.activeShipId = button.dataset.openShip;
        const latest = state.checks.find((check) => check.shipId === state.activeShipId);
        state.activeCheckId = latest ? latest.id : null;
        state.view = "home";
        save(state);
        render();
      });
    });
    app.querySelectorAll("[data-open-check]").forEach((button) => {
      button.addEventListener("click", () => {
        state.activeCheckId = button.dataset.openCheck;
        state.view = "check";
        save(state);
        render();
      });
    });
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  render();
})();
