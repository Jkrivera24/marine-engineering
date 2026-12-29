const PHOTO_KEY = "safety-device-photos-v1";

export function loadUserPhotos() {
  try {
    return JSON.parse(localStorage.getItem(PHOTO_KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveUserPhotos(map) {
  localStorage.setItem(PHOTO_KEY, JSON.stringify(map));
}

export function deviceKey(machineryId, deviceName) {
  return `${machineryId}::${deviceName}`;
}

export function getPhotosFor(machineryId, deviceName) {
  const map = loadUserPhotos();
  return map[deviceKey(machineryId, deviceName)] || [];
}

export function setPhotosFor(machineryId, deviceName, photos) {
  const map = loadUserPhotos();
  const key = deviceKey(machineryId, deviceName);
  if (!photos.length) delete map[key];
  else map[key] = photos;
  saveUserPhotos(map);
}

/** Compress an image File to a JPEG data URL for localStorage. */
export function compressImageFile(file, maxWidth = 1280, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image"));
    };
    img.src = url;
  });
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Mount the Safety Devices browser into `root`.
 * @param {HTMLElement} root
 * @param {object} catalog
 * @param {{ onBack?: () => void }} [opts]
 */
export function mountSafetyDevices(root, catalog, opts = {}) {
  let machineryId = null;
  let deviceIndex = null;

  function render() {
    if (!machineryId) {
      root.innerHTML = `
        <p class="step-meta">${escapeHtml(catalog.disclaimer)}</p>
        <ul class="photo-guide">${(catalog.photoGuide || [])
          .map((t) => `<li>${escapeHtml(t)}</li>`)
          .join("")}</ul>
        <div class="choice-grid">
          ${catalog.machinery
            .map(
              (m) => `
            <button type="button" class="choice" data-mach="${escapeHtml(m.id)}">
              <h3>${escapeHtml(m.name)}</h3>
              <p>${escapeHtml(m.summary)} · ${m.devices.length} devices</p>
            </button>`
            )
            .join("")}
        </div>`;
      return;
    }

    const mach = catalog.machinery.find((m) => m.id === machineryId);
    if (!mach) {
      machineryId = null;
      render();
      return;
    }

    if (deviceIndex == null) {
      root.innerHTML = `
        <p class="step-meta">${escapeHtml(mach.name)}</p>
        <div class="choice-grid">
          ${mach.devices
            .map(
              (d, i) => `
            <button type="button" class="choice" data-dev="${i}">
              <h3>${escapeHtml(d.name)}</h3>
              <p>${escapeHtml(d.function)} · ${escapeHtml(d.interval)}</p>
            </button>`
            )
            .join("")}
        </div>
        <div class="wizard-nav">
          <button type="button" class="btn ghost" data-sd="back-mach">All machinery</button>
        </div>`;
      return;
    }

    const device = mach.devices[deviceIndex];
    const userPhotos = getPhotosFor(mach.id, device.name);
    const refPhotos = device.photos || [];

    root.innerHTML = `
      <div class="step-block device-detail">
        <p class="step-meta">${escapeHtml(mach.name)}</p>
        <h3>${escapeHtml(device.name)}</h3>
        <p class="device-function"><strong>Function:</strong> ${escapeHtml(device.function)}</p>

        <h4>Sensor</h4>
        <p>${escapeHtml(device.sensor)}</p>

        <h4>Method</h4>
        <p>${escapeHtml(device.method)} · Interval: ${escapeHtml(device.interval)} · ${escapeHtml(device.responsibility)}</p>

        <h4>How to do it</h4>
        <ol class="how-list">${device.how.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol>

        <h4>Settings</h4>
        <p class="settings-box">${escapeHtml(device.settings)}</p>

        <h4>Reference photos</h4>
        ${
          refPhotos.length
            ? `<div class="photo-row">${refPhotos
                .map(
                  (p) => `
              <figure class="photo-card">
                <img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.caption || device.name)}" loading="lazy" data-lightbox />
                <figcaption>${escapeHtml(p.caption || "")}</figcaption>
              </figure>`
                )
                .join("")}</div>`
            : `<p class="step-meta">No reference photos yet — attach your own below.</p>`
        }

        <h4>Your test photos</h4>
        <p class="step-meta">Tips: ${(device.photoTips || []).map(escapeHtml).join(" · ")}</p>
        <div class="photo-row" id="user-photo-row">
          ${
            userPhotos.length
              ? userPhotos
                  .map(
                    (src, i) => `
            <figure class="photo-card user">
              <img src="${src}" alt="Your photo ${i + 1}" data-lightbox />
              <button type="button" class="photo-del" data-del-photo="${i}" aria-label="Remove photo">Remove</button>
            </figure>`
                  )
                  .join("")
              : `<p class="step-meta">No photos attached yet.</p>`
          }
        </div>
        <div class="photo-actions">
          <label class="btn primary file-btn">
            Take / add photo
            <input type="file" accept="image/*" capture="environment" id="photo-input" hidden />
          </label>
          <button type="button" class="btn ghost" data-sd="clear-photos" ${userPhotos.length ? "" : "disabled"}>Clear my photos</button>
        </div>

        <div class="wizard-nav">
          <button type="button" class="btn ghost" data-sd="back-dev">Back to ${escapeHtml(mach.name)}</button>
        </div>
      </div>
      <div class="lightbox hidden" id="lightbox" role="dialog" aria-modal="true">
        <button type="button" class="lightbox-close" data-sd="close-lb" aria-label="Close">×</button>
        <img id="lightbox-img" alt="" />
      </div>`;
  }

  root.onclick = async (e) => {
    const machBtn = e.target.closest("[data-mach]");
    if (machBtn) {
      machineryId = machBtn.getAttribute("data-mach");
      deviceIndex = null;
      render();
      return;
    }
    const devBtn = e.target.closest("[data-dev]");
    if (devBtn) {
      deviceIndex = Number(devBtn.getAttribute("data-dev"));
      render();
      return;
    }
    const sd = e.target.closest("[data-sd]");
    if (sd) {
      const action = sd.getAttribute("data-sd");
      if (action === "back-mach") {
        machineryId = null;
        deviceIndex = null;
        render();
      } else if (action === "back-dev") {
        deviceIndex = null;
        render();
      } else if (action === "clear-photos") {
        const mach = catalog.machinery.find((m) => m.id === machineryId);
        const device = mach.devices[deviceIndex];
        setPhotosFor(mach.id, device.name, []);
        render();
      } else if (action === "close-lb") {
        root.querySelector("#lightbox")?.classList.add("hidden");
      }
      return;
    }
    const del = e.target.closest("[data-del-photo]");
    if (del) {
      const mach = catalog.machinery.find((m) => m.id === machineryId);
      const device = mach.devices[deviceIndex];
      const photos = getPhotosFor(mach.id, device.name);
      photos.splice(Number(del.getAttribute("data-del-photo")), 1);
      setPhotosFor(mach.id, device.name, photos);
      render();
      return;
    }
    const img = e.target.closest("img[data-lightbox]");
    if (img) {
      const lb = root.querySelector("#lightbox");
      const lbImg = root.querySelector("#lightbox-img");
      if (lb && lbImg) {
        lbImg.src = img.src;
        lb.classList.remove("hidden");
      }
    }
  };

  root.onchange = async (e) => {
    const input = e.target.closest("#photo-input");
    if (!input?.files?.[0]) return;
    const mach = catalog.machinery.find((m) => m.id === machineryId);
    const device = mach.devices[deviceIndex];
    try {
      const dataUrl = await compressImageFile(input.files[0]);
      const photos = getPhotosFor(mach.id, device.name);
      if (photos.length >= 6) {
        alert("Maximum 6 photos per device on this phone. Remove one first.");
        return;
      }
      photos.push(dataUrl);
      setPhotosFor(mach.id, device.name, photos);
      render();
    } catch {
      alert("Could not add that photo.");
    }
  };

  render();
  return {
    reset() {
      machineryId = null;
      deviceIndex = null;
      render();
    },
  };
}
