function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[ch]);
}

function svg(body) {
  return `<svg viewBox="0 0 160 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
}

function flower(cx, cy, r, petal, center) {
  let out = "";
  for (let i = 0; i < 6; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 3;
    const px = cx + Math.cos(angle) * r * 0.72;
    const py = cy + Math.sin(angle) * r * 0.72;
    const deg = (angle * 180) / Math.PI;
    out += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 0.46).toFixed(1)}" fill="${petal}" transform="rotate(${deg.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})"/>`;
  }
  out += `<circle cx="${cx}" cy="${cy}" r="${(r * 0.38).toFixed(1)}" fill="${center}"/>`;
  return out;
}

function gear(cx, cy, r, fill, hole) {
  let teeth = "";
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const x = cx + Math.cos(angle) * (r + 2);
    const y = cy + Math.sin(angle) * (r + 2);
    const deg = (angle * 180) / Math.PI;
    teeth += `<rect x="${(x - 3.2).toFixed(1)}" y="${(y - 5).toFixed(1)}" width="6.4" height="10" rx="1" fill="${fill}" transform="rotate(${deg.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return `${teeth}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.34).toFixed(1)}" fill="${hole}"/>`;
}

function spiral(cx, cy, turns, maxR) {
  const steps = turns * 48;
  let d = "";
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const radius = 3 + t * maxR;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius * 0.92;
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

function poster(lines, y, size, fill, weight = 800) {
  const dy = Math.round(size * 1.05);
  const tspans = lines
    .map((line, index) => `<tspan x="12" dy="${index === 0 ? 0 : dy}">${esc(line)}</tspan>`)
    .join("");
  return `<text x="12" y="${y}" fill="${fill}" font-family="Outfit, Avenir Next, Segoe UI, sans-serif" font-size="${size}" font-weight="${weight}" letter-spacing="-0.4">${tspans}</text>`;
}

const ART = {
  worry(salt) {
    const blooms = [
      flower(52, 128, 13, "#FF5C8A", "#FFE28A"),
      flower(78, 112, 15, "#FFB703", "#FFF6D8"),
      flower(106, 126, 12, "#FF7A3C", "#FFE28A"),
      flower(64, 150, 10, "#E85D4C", "#FFF1C9"),
      flower(96, 148, 11, "#C44BD6", "#FFE28A"),
      flower(122, 146, 8, "#FFD15C", "#FFF6D8"),
    ].join("");
    return svg(`
      <defs>
        <linearGradient id="${salt}-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FFB15A"/>
          <stop offset="0.55" stop-color="#F26B3A"/>
          <stop offset="1" stop-color="#D9283A"/>
        </linearGradient>
      </defs>
      <rect width="160" height="240" fill="url(#${salt}-g)"/>
      <path d="M16 240c22-42 40-54 64-54h6c30 0 52 16 64 54H16z" fill="#4A2174"/>
      <path d="M74 198c0-16 2-28 6-40 10 8 20 8 30 0 2 14 2 26 0 40H74z" fill="#4A2174"/>
      <path d="M78 156c0-34 22-52 42-42 12 6 16 20 12 34-6 6-8 16-2 24-14 12-30 12-44 2-8-8-10-12-8-18z" fill="#5B2A86"/>
      ${blooms}
      ${poster(["HOW TO STOP", "WORRYING", "AND START", "LIVING"], 28, 15, "#FFF8F2")}
    `);
  },
  subtle(salt) {
    return svg(`
      <defs>
        <linearGradient id="${salt}-g" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" stop-color="#1A6FE8"/>
          <stop offset="1" stop-color="#06245F"/>
        </linearGradient>
      </defs>
      <rect width="160" height="240" fill="url(#${salt}-g)"/>
      <path d="${spiral(80, 142, 3.3, 62)}" fill="none" stroke="#8FD0FF" stroke-width="8" stroke-linecap="round"/>
      <path d="${spiral(80, 142, 3.3, 48)}" fill="none" stroke="#EAF6FF" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
      <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="80" cy="132" r="7"/>
        <path d="M80 139v28"/>
        <path d="M64 156h32"/>
        <path d="M80 167c0 0-22 2-26-16"/>
        <path d="M80 167c0 0 22 2 26-16"/>
      </g>
      ${poster(["THE SUBTLE", "ART OF NOT", "GIVING A", "F*CK"], 30, 16, "#F4FAFF")}
    `);
  },
  superlife(salt) {
    return svg(`
      <defs>
        <linearGradient id="${salt}-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#E7FBFF"/>
          <stop offset="1" stop-color="#B7EFE8"/>
        </linearGradient>
        <linearGradient id="${salt}-h" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#7DDE8A"/>
          <stop offset="1" stop-color="#1F8A4C"/>
        </linearGradient>
      </defs>
      <rect width="160" height="240" fill="url(#${salt}-g)"/>
      <path d="M80 168c-28-18-46-36-46-58 0-16 12-28 28-28 10 0 16 5 18 12 2-7 8-12 18-12 16 0 28 12 28 28 0 22-18 40-46 58z" fill="url(#${salt}-h)"/>
      <path d="M80 86c-6 10-10 18-8 30M62 96c8 8 14 10 22 8M100 98c-8 6-14 8-20 6" fill="none" stroke="#E9FFF0" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
      <ellipse cx="48" cy="78" rx="10" ry="5" fill="#2F9E57" transform="rotate(-30 48 78)"/>
      <ellipse cx="116" cy="74" rx="12" ry="5" fill="#217A45" transform="rotate(28 116 74)"/>
      ${poster(["SUPERLIFE"], 210, 20, "#0E4F45")}
    `);
  },
  thinking(salt) {
    return svg(`
      <rect width="160" height="240" fill="#102454"/>
      <path d="M80 78c-22 0-40 16-40 38 0 14 6 22 5 34-2 14 10 24 24 22 4 10 16 12 22 4 8 8 22 6 24-6 14 2 26-8 24-22-1-12 5-20 5-34 0-22-18-38-40-38z" fill="#16356F"/>
      <path d="M80 78c-22 0-40 16-40 38 0 14 6 22 5 34-2 14 10 24 24 22 4 10 8 12 11 8V78z" fill="#F0B429"/>
      <path d="M80 78c22 0 40 16 40 38 0 14-6 22-5 34 2 14-10 24-24 22-4 10-8 12-11 8V78z" fill="#2BB5A0"/>
      ${gear(62, 118, 14, "#FFE08A", "#E2A21A")}
      ${gear(58, 148, 9, "#F6C453", "#C98A12")}
      ${gear(98, 116, 14, "#8EE0D2", "#148F86")}
      ${gear(104, 148, 10, "#D9FFF8", "#1AA396")}
      ${poster(["THINKING,", "FAST AND", "SLOW"], 32, 16, "#F7FBFF")}
    `);
  },
  spark(salt) {
    let rays = "";
    for (let i = 0; i < 7; i += 1) {
      const angle = Math.PI * 0.72 + i * 0.26;
      const x1 = 46 + Math.cos(angle) * 8;
      const y1 = 148 + Math.sin(angle) * 8;
      const x2 = 46 + Math.cos(angle) * (34 + (i % 2) * 14);
      const y2 = 148 + Math.sin(angle) * (34 + (i % 2) * 14);
      rays += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#FFD56A" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    return svg(`
      <defs>
        <linearGradient id="${salt}-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1A3E86"/>
          <stop offset="1" stop-color="#071433"/>
        </linearGradient>
      </defs>
      <rect width="160" height="240" fill="url(#${salt}-g)"/>
      <circle cx="46" cy="148" r="22" fill="#FFD56A" opacity="0.28"/>
      ${rays}
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M96 132c8 14 6 26 0 38" stroke="#FF5A7A" stroke-width="12"/>
        <path d="M96 166 L70 204" stroke="#FF8AA3" stroke-width="10"/>
        <path d="M98 164 L132 198" stroke="#FF5A7A" stroke-width="10"/>
        <path d="M98 144 L74 158" stroke="#FFE7A8" stroke-width="8"/>
        <path d="M100 140 L128 124" stroke="#FF5A7A" stroke-width="8"/>
      </g>
      <circle cx="104" cy="116" r="12" fill="#FFE7A8"/>
      ${poster(["SPARK"], 44, 30, "#FFF7E8")}
    `);
  },
  hownot(salt) {
    return svg(`
      <defs>
        <linearGradient id="${salt}-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#128E86"/>
          <stop offset="1" stop-color="#B6E88A"/>
        </linearGradient>
      </defs>
      <rect width="160" height="240" fill="url(#${salt}-g)"/>
      <path d="M40 78h80L84 132l36 54H40l36-54z" fill="rgba(255,255,255,.22)" stroke="#F7FFF8" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="80" cy="104" r="12" fill="#E24B3A"/>
      <path d="M80 94c6-8 16-6 14 0" fill="none" stroke="#1F8A4C" stroke-width="2"/>
      <ellipse cx="92" cy="90" rx="7" ry="3" fill="#2F9E57" transform="rotate(30 92 90)"/>
      <path d="M70 168c6 8 8 14 6 20M80 164v26M90 168c-4 8-6 14-4 20M76 186c8 4 14 4 22-2" fill="none" stroke="#1D6B3A" stroke-width="2" stroke-linecap="round"/>
      ${poster(["HOW NOT", "TO DIE"], 36, 20, "#F4FFF6")}
    `);
  },
  daring(salt) {
    let seeds = "";
    const cx = 78;
    const cy = 118;
    for (let i = 0; i < 26; i += 1) {
      const angle = (i / 26) * Math.PI * 2 - Math.PI / 2;
      const len = 24 + (i % 4) * 5;
      const x2 = cx + Math.cos(angle) * len;
      const y2 = cy + Math.sin(angle) * len;
      const deg = (angle * 180) / Math.PI;
      seeds += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#7DA86A" stroke-width="1.3"/>`;
      seeds += `<ellipse cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" rx="3.4" ry="1.5" fill="#F8FCF6" transform="rotate(${deg.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)})"/>`;
    }
    const drifting = [
      [112, 96],
      [126, 112],
      [118, 132],
      [136, 124],
    ];
    drifting.forEach(([x, y]) => {
      seeds += `<line x1="${x - 8}" y1="${y}" x2="${x}" y2="${y}" stroke="#7DA86A" stroke-width="1"/>`;
      seeds += `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="1.4" fill="#fff"/>`;
    });
    return svg(`
      <defs>
        <linearGradient id="${salt}-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#F4FBFF"/>
          <stop offset="1" stop-color="#C5E7F8"/>
        </linearGradient>
      </defs>
      <rect width="160" height="240" fill="url(#${salt}-g)"/>
      <path d="M78 146c2 28 6 48 2 78" fill="none" stroke="#6E9A62" stroke-width="3" stroke-linecap="round"/>
      <path d="M80 190c10 4 16 2 22-4" fill="none" stroke="#6E9A62" stroke-width="2"/>
      ${seeds}
      <circle cx="78" cy="118" r="4" fill="#F4E27A"/>
      ${poster(["DARING", "GREATLY"], 36, 18, "#16324F")}
    `);
  },
  why(salt) {
    return svg(`
      <defs>
        <radialGradient id="${salt}-g" cx="50%" cy="58%" r="70%">
          <stop offset="0" stop-color="#1C6B66"/>
          <stop offset="1" stop-color="#0C2428"/>
        </radialGradient>
      </defs>
      <rect width="160" height="240" fill="url(#${salt}-g)"/>
      <circle cx="92" cy="142" r="62" fill="none" stroke="#F4F7F4" stroke-width="3"/>
      <circle cx="92" cy="142" r="44" fill="none" stroke="#F6C453" stroke-width="3"/>
      <circle cx="92" cy="142" r="26" fill="none" stroke="#F4F7F4" stroke-width="3"/>
      <circle cx="92" cy="142" r="8" fill="#F6C453"/>
      <path d="M18 150l62-6" stroke="#F7FBFF" stroke-width="4" stroke-linecap="round"/>
      <path d="M70 138l16 4-12 12" fill="#F7FBFF"/>
      <path d="M92 142l6-18 4 10 12 2z" fill="#FFF4CC"/>
      ${poster(["START", "WITH WHY"], 40, 20, "#F4FBFA")}
    `);
  },
};

export function renderCover(bookId) {
  const draw = ART[bookId] || ART.worry;
  return draw(`${bookId}-${Math.random().toString(36).slice(2, 7)}`);
}
