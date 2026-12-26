/* ==========================================================================
   Nordvind Travel Journal — Clean Slate, Photo Uploader & EXIF Metadata Reader
   ========================================================================== */

const STORAGE_KEY = "nordvind-custom-stories";
let STORIES = {};

// Theme Toggle
const themeToggle = document.getElementById("themeToggle");
const sunIcon = document.getElementById("themeIconSun");
const moonIcon = document.getElementById("themeIconMoon");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("nordvind-theme", theme);
  if (theme === "dark") {
    sunIcon.style.display = "block";
    moonIcon.style.display = "none";
  } else {
    sunIcon.style.display = "none";
    moonIcon.style.display = "block";
  }
}

applyTheme(localStorage.getItem("nordvind-theme") || "light");

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

// Category Filtering
const filterButtons = document.querySelectorAll(".filter-btn");
const storiesGrid = document.getElementById("storiesGrid");
const emptyStoriesState = document.getElementById("emptyStoriesState");
const footprintsList = document.getElementById("footprintsList");
const emptyFootprintsState = document.getElementById("emptyFootprintsState");
let currentFilter = "all";

function applyFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll(".story-card").forEach((card) => {
    if (filter === "all" || card.dataset.country === filter) {
      card.classList.remove("is-hidden");
    } else {
      card.classList.add("is-hidden");
    }
  });
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    applyFilter(btn.dataset.filter);
  });
});

// Custom Stories Persistence
function loadCustomStories() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCustomStories(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function createCustomCardElement(item) {
  const article = document.createElement("article");
  article.className = "story-card custom-story-card";
  article.dataset.country = item.country;
  article.dataset.storyId = item.id;
  article.tabIndex = 0;

  const excerpt =
    item.content.length > 68 ? item.content.slice(0, 68) + "…" : item.content;

  article.innerHTML = `
    <div class="story-media">
      <img src="${item.image}" alt="${escapeHtml(item.title)}" loading="lazy" />
    </div>
    <div class="story-meta">
      <span>${escapeHtml(item.locationLabel)}</span>
      <span class="story-dot"></span>
      <span>${escapeHtml(item.date)}</span>
    </div>
    <h3 class="story-title">${escapeHtml(item.title)}</h3>
    <p class="story-excerpt">${escapeHtml(excerpt)}</p>
    <div class="story-card-actions">
      <span class="story-read-more">閱讀全文 →</span>
      <button type="button" class="story-delete-btn" data-delete-id="${item.id}" aria-label="刪除此旅記">刪除</button>
    </div>
  `;
  return article;
}

function createFootprintRow(item) {
  const row = document.createElement("div");
  row.className = "log-row custom-footprint-row";
  const note =
    item.content.length > 36 ? item.content.slice(0, 36) + "…" : item.content;
  const coordsDisplay = item.coords
    ? item.coords
    : item.country.toUpperCase();

  row.innerHTML = `
    <span class="log-date">${escapeHtml(item.date)}</span>
    <span class="log-place">${escapeHtml(item.locationLabel)}</span>
    <span class="log-coords">${escapeHtml(coordsDisplay)}</span>
    <span class="log-note">${escapeHtml(note)}</span>
  `;
  return row;
}

function renderCustomStories() {
  storiesGrid.querySelectorAll(".custom-story-card").forEach((el) => el.remove());
  footprintsList.querySelectorAll(".custom-footprint-row").forEach((el) => el.remove());

  STORIES = {};
  const customList = loadCustomStories();

  if (customList.length === 0) {
    emptyStoriesState.style.display = "block";
    emptyFootprintsState.style.display = "block";
    return;
  }

  emptyStoriesState.style.display = "none";
  emptyFootprintsState.style.display = "none";

  const ordered = [...customList].reverse();
  ordered.forEach((item, index) => {
    const nextItem = ordered[(index + 1) % ordered.length];
    const highlights = [
      `地點：${item.locationLabel}`,
      `拍攝時間：${item.date}`
    ];
    if (item.coords) {
      highlights.push(`GPS 座標：${item.coords}`);
    }

    STORIES[item.id] = {
      id: item.id,
      location: item.locationLabel,
      title: item.title,
      subtitle: item.coords
        ? `${item.date} · ${item.coords}`
        : `${item.date} · 個人旅途紀錄`,
      image: item.image,
      imageAlt: item.title,
      paragraphs: item.content.split(/\n+/).filter(Boolean),
      highlights,
      nextId: ordered.length > 1 ? nextItem.id : null
    };

    storiesGrid.appendChild(createCustomCardElement(item));
    footprintsList.appendChild(createFootprintRow(item));
  });

  applyFilter(currentFilter);
}

renderCustomStories();

// Story Reader Modal
const modal = document.getElementById("storyModal");
const modalLocation = document.getElementById("modalLocation");
const modalImage = document.getElementById("modalImage");
const modalTitle = document.getElementById("modalTitle");
const modalSubtitle = document.getElementById("modalSubtitle");
const modalProse = document.getElementById("modalProse");
const modalHighlights = document.getElementById("modalHighlights");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const modalCloseTextBtn = document.getElementById("modalCloseTextBtn");
const modalNextBtn = document.getElementById("modalNextBtn");

let activeStoryId = null;

function openStory(storyId) {
  const story = STORIES[storyId];
  if (!story) return;

  activeStoryId = storyId;
  modalLocation.textContent = story.location;
  modalImage.src = story.image;
  modalImage.alt = story.imageAlt;
  modalTitle.textContent = story.title;
  modalSubtitle.textContent = story.subtitle;

  modalProse.innerHTML = story.paragraphs
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("");
  modalHighlights.innerHTML = story.highlights
    .map((h) => `<li>${escapeHtml(h)}</li>`)
    .join("");

  modalNextBtn.style.display = story.nextId ? "inline-block" : "none";

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  modal.scrollTop = 0;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

storiesGrid.addEventListener("click", (e) => {
  const deleteBtn = e.target.closest("[data-delete-id]");
  if (deleteBtn) {
    e.stopPropagation();
    const deleteId = deleteBtn.dataset.deleteId;
    const updated = loadCustomStories().filter((item) => item.id !== deleteId);
    saveCustomStories(updated);
    renderCustomStories();
    return;
  }

  const card = e.target.closest(".story-card");
  if (card) {
    openStory(card.dataset.storyId);
  }
});

storiesGrid.addEventListener("keydown", (e) => {
  const card = e.target.closest(".story-card");
  if (card && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    openStory(card.dataset.storyId);
  }
});

modalCloseBtn.addEventListener("click", closeModal);
modalCloseTextBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

modalNextBtn.addEventListener("click", () => {
  if (activeStoryId && STORIES[activeStoryId] && STORIES[activeStoryId].nextId) {
    openStory(STORIES[activeStoryId].nextId);
  }
});

// ==========================================================================
// Lightweight Self-Contained JPEG EXIF Parser (DateTime & GPS)
// ==========================================================================
function readAscii(view, start, length) {
  let out = "";
  for (let i = 0; i < length; i++) {
    const code = view.getUint8(start + i);
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out.trim();
}

function readRational(view, offset, littleEndian) {
  const num = view.getUint32(offset, littleEndian);
  const den = view.getUint32(offset + 4, littleEndian);
  return den ? num / den : 0;
}

function parseIFD(view, tiffStart, ifdOffset, littleEndian) {
  const result = {};
  if (tiffStart + ifdOffset + 2 > view.byteLength) return result;
  const entries = view.getUint16(tiffStart + ifdOffset, littleEndian);

  for (let i = 0; i < entries; i++) {
    const entryOffset = tiffStart + ifdOffset + 2 + i * 12;
    if (entryOffset + 12 > view.byteLength) break;

    const tag = view.getUint16(entryOffset, littleEndian);
    const type = view.getUint16(entryOffset + 2, littleEndian);
    const count = view.getUint32(entryOffset + 4, littleEndian);

    const typeSizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
    const totalBytes = (typeSizes[type] || 1) * count;
    const valueOffset =
      totalBytes <= 4
        ? entryOffset + 8
        : tiffStart + view.getUint32(entryOffset + 8, littleEndian);

    if (valueOffset + totalBytes > view.byteLength) continue;

    if (type === 2) {
      result[tag] = readAscii(view, valueOffset, count);
    } else if (type === 3 && count === 1) {
      result[tag] = view.getUint16(valueOffset, littleEndian);
    } else if (type === 4 && count === 1) {
      result[tag] = view.getUint32(valueOffset, littleEndian);
    } else if (type === 5) {
      const vals = [];
      for (let j = 0; j < count; j++) {
        vals.push(readRational(view, valueOffset + j * 8, littleEndian));
      }
      result[tag] = count === 1 ? vals[0] : vals;
    }
  }
  return result;
}

function formatExifDate(raw) {
  // Expected format: "YYYY:MM:DD HH:MM:SS"
  const match = /^(\d{4}):(\d{2}):(\d{2})\s+(\d{2}):(\d{2})/.exec(raw || "");
  if (!match) return "";
  return `${match[1]}.${match[2]}.${match[3]} ${match[4]}:${match[5]}`;
}

function formatGpsCoord(dms, ref) {
  if (!Array.isArray(dms) || dms.length < 3 || !ref) return "";
  const decimal = dms[0] + dms[1] / 60 + dms[2] / 3600;
  if (Number.isNaN(decimal)) return "";
  return `${decimal.toFixed(4)}° ${ref.toUpperCase()}`;
}

function formatDateObj(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDecimalCoords(lat, lon) {
  if (
    typeof lat !== "number" ||
    typeof lon !== "number" ||
    Number.isNaN(lat) ||
    Number.isNaN(lon)
  ) {
    return "";
  }
  const latRef = lat >= 0 ? "N" : "S";
  const lonRef = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}° ${latRef}, ${Math.abs(lon).toFixed(4)}° ${lonRef}`;
}

async function extractExifData(file) {
  const output = { dateTime: "", coords: "", dateSource: "" };

  // 1. Primary: exifr (supports JPEG, HEIC, PNG, WebP, TIFF, XMP)
  if (window.exifr) {
    try {
      const tags = await window.exifr.parse(file, {
        tiff: true,
        exif: true,
        gps: true,
        xmp: true
      });

      if (tags) {
        const rawDate =
          tags.DateTimeOriginal ||
          tags.CreateDate ||
          tags.DateTimeDigitized ||
          tags.ModifyDate ||
          tags.DateTime;

        if (rawDate instanceof Date) {
          output.dateTime = formatDateObj(rawDate);
          output.dateSource = "exif";
        } else if (typeof rawDate === "string") {
          output.dateTime =
            formatExifDate(rawDate) || formatDateObj(new Date(rawDate));
          if (output.dateTime) output.dateSource = "exif";
        }

        if (typeof tags.latitude === "number" && typeof tags.longitude === "number") {
          output.coords = formatDecimalCoords(tags.latitude, tags.longitude);
        }
      }

      if (!output.coords && typeof window.exifr.gps === "function") {
        const gps = await window.exifr.gps(file);
        if (gps && typeof gps.latitude === "number" && typeof gps.longitude === "number") {
          output.coords = formatDecimalCoords(gps.latitude, gps.longitude);
        }
      }
    } catch {
      // Fall through to binary JPEG fallback
    }
  }

  // 2. Fallback: Built-in binary JPEG EXIF parser
  if (!output.dateTime || !output.coords) {
    try {
      const buffer = await file.arrayBuffer();
      const view = new DataView(buffer);
      if (view.byteLength >= 12 && view.getUint16(0, false) === 0xffd8) {
        let offset = 2;
        while (offset + 4 < view.byteLength) {
          const marker = view.getUint16(offset, false);
          if (marker === 0xffda || marker === 0xffd9) break;

          const segmentLength = view.getUint16(offset + 2, false);
          if (marker === 0xffe1 && offset + 10 < view.byteLength) {
            const header = readAscii(view, offset + 4, 4);
            if (header === "Exif") {
              const tiffStart = offset + 10;
              const endianTag = view.getUint16(tiffStart, false);
              const littleEndian = endianTag === 0x4949;
              const firstIFDOffset = view.getUint32(tiffStart + 4, littleEndian);
              const ifd0 = parseIFD(view, tiffStart, firstIFDOffset, littleEndian);

              if (!output.dateTime) {
                let rawDate = ifd0[0x0132] || "";
                if (ifd0[0x8769]) {
                  const exifIfd = parseIFD(view, tiffStart, ifd0[0x8769], littleEndian);
                  rawDate = exifIfd[0x9003] || exifIfd[0x9004] || rawDate;
                }
                const formatted = formatExifDate(rawDate);
                if (formatted) {
                  output.dateTime = formatted;
                  output.dateSource = "exif";
                }
              }

              if (!output.coords && ifd0[0x8825]) {
                const gpsIfd = parseIFD(view, tiffStart, ifd0[0x8825], littleEndian);
                const lat = formatGpsCoord(gpsIfd[0x0002], gpsIfd[0x0001]);
                const lon = formatGpsCoord(gpsIfd[0x0004], gpsIfd[0x0003]);
                if (lat && lon) {
                  output.coords = `${lat}, ${lon}`;
                }
              }
              break;
            }
          }
          offset += 2 + segmentLength;
        }
      }
    } catch {
      // Ignore malformed EXIF
    }
  }

  // 3. Fallback for date: file.lastModified
  if (!output.dateTime && file.lastModified) {
    output.dateTime = formatDateObj(new Date(file.lastModified));
    if (output.dateTime) output.dateSource = "file";
  }

  return output;
}

// Add Photo / Story Modal
const addModal = document.getElementById("addStoryModal");
const openAddModalBtn = document.getElementById("openAddModalBtn");
const emptyUploadBtn = document.getElementById("emptyUploadBtn");
const addModalCloseBtn = document.getElementById("addModalCloseBtn");
const addModalCancelBtn = document.getElementById("addModalCancelBtn");
const addStoryForm = document.getElementById("addStoryForm");
const photoDropzone = document.getElementById("photoDropzone");
const photoInput = document.getElementById("photoInput");
const photoPreview = document.getElementById("photoPreview");
const exifStatus = document.getElementById("exifStatus");
const storyDateInput = document.getElementById("storyDate");
const storyCoordsInput = document.getElementById("storyCoords");

let compressedImageDataUrl = "";

function openAddModal() {
  addModal.classList.add("is-open");
  addModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeAddModal() {
  addModal.classList.remove("is-open");
  addModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

openAddModalBtn.addEventListener("click", openAddModal);
if (emptyUploadBtn) {
  emptyUploadBtn.addEventListener("click", openAddModal);
}
addModalCloseBtn.addEventListener("click", closeAddModal);
addModalCancelBtn.addEventListener("click", closeAddModal);
addModal.addEventListener("click", (e) => {
  if (e.target === addModal) closeAddModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (modal.classList.contains("is-open")) closeModal();
    if (addModal.classList.contains("is-open")) closeAddModal();
  }
});

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1200;
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function handleSelectedFile(file) {
  if (!file) return;
  const isImage =
    (file.type && file.type.startsWith("image/")) ||
    /\.(jpe?g|png|webp|heic|heif|avif)$/i.test(file.name || "");
  if (!isImage) return;

  try {
    const exif = await extractExifData(file);

    const foundParts = [];
    if (exif.dateTime) {
      storyDateInput.value = exif.dateTime;
      if (exif.dateSource === "exif") {
        foundParts.push(`拍攝時間 ${exif.dateTime}`);
      } else {
        foundParts.push(`檔案日期 ${exif.dateTime}`);
      }
    }
    if (exif.coords) {
      storyCoordsInput.value = exif.coords;
      foundParts.push(`GPS ${exif.coords}`);
    } else {
      storyCoordsInput.value = "";
    }

    exifStatus.classList.add("is-visible");
    if (exif.dateSource === "exif" || exif.coords) {
      exifStatus.classList.remove("is-muted");
      exifStatus.textContent = `✓ 已自動讀取並填入：${foundParts.join(" · ")}`;
    } else if (exif.dateSource === "file") {
      exifStatus.classList.add("is-muted");
      exifStatus.textContent = `未偵測到 EXIF 拍攝資訊（或瀏覽器已移除隱私定位），已改用檔案日期 ${exif.dateTime}。`;
    } else {
      exifStatus.classList.add("is-muted");
      exifStatus.textContent =
        "未在相片中偵測到 EXIF 時間或 GPS 資料，可手動填寫。";
    }

    compressedImageDataUrl = await compressImageFile(file);
    photoPreview.src = compressedImageDataUrl;
    photoPreview.classList.add("is-visible");
  } catch {
    alert("無法預覽這張圖片（若為 iPhone HEIC 格式，請先轉為 JPG 或在手機相簿選擇「最相容格式」）。");
  }
}

photoInput.addEventListener("change", (e) => {
  if (e.target.files && e.target.files[0]) {
    handleSelectedFile(e.target.files[0]);
  }
});

photoDropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  photoDropzone.classList.add("is-dragover");
});

photoDropzone.addEventListener("dragleave", () => {
  photoDropzone.classList.remove("is-dragover");
});

photoDropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  photoDropzone.classList.remove("is-dragover");
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    handleSelectedFile(e.dataTransfer.files[0]);
  }
});

addStoryForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!compressedImageDataUrl) {
    alert("請先選擇一張照片。");
    return;
  }

  const newEntry = {
    id: "custom-" + Date.now(),
    country: document.getElementById("storyCountry").value,
    date: storyDateInput.value.trim() || "2026.12",
    locationLabel: document.getElementById("storyLocationLabel").value.trim(),
    coords: storyCoordsInput.value.trim(),
    title: document.getElementById("storyTitleInput").value.trim(),
    content: document.getElementById("storyContentInput").value.trim(),
    image: compressedImageDataUrl
  };

  try {
    const existing = loadCustomStories();
    existing.push(newEntry);
    saveCustomStories(existing);
    renderCustomStories();

    addStoryForm.reset();
    compressedImageDataUrl = "";
    photoPreview.src = "";
    photoPreview.classList.remove("is-visible");
    exifStatus.classList.remove("is-visible", "is-muted");
    exifStatus.textContent = "";
    closeAddModal();
  } catch {
    alert("瀏覽器儲存空間已滿，建議刪除部分舊的旅記後再新增。");
  }
});

// Copy Email
const copyEmailBtn = document.getElementById("copyEmailBtn");
const copyFeedback = document.getElementById("copyFeedback");

copyEmailBtn.addEventListener("click", async () => {
  const email = "hello@nordvind.example";
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    // Fallback if clipboard API is unavailable
  }
  copyFeedback.classList.add("is-visible");
  setTimeout(() => {
    copyFeedback.classList.remove("is-visible");
  }, 2200);
});
