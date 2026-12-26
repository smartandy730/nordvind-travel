/* ==========================================================================
   Nordvind Travel Journal — Clean Slate & In-Browser Photo Uploader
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

  row.innerHTML = `
    <span class="log-date">${escapeHtml(item.date)}</span>
    <span class="log-place">${escapeHtml(item.locationLabel)}</span>
    <span class="log-coords">${escapeHtml(item.country.toUpperCase())}</span>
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

  // Display newest first
  const ordered = [...customList].reverse();
  ordered.forEach((item, index) => {
    const nextItem = ordered[(index + 1) % ordered.length];
    STORIES[item.id] = {
      id: item.id,
      location: item.locationLabel,
      title: item.title,
      subtitle: `${item.date} · 個人旅途紀錄`,
      image: item.image,
      imageAlt: item.title,
      paragraphs: item.content.split(/\n+/).filter(Boolean),
      highlights: [
        `地點：${item.locationLabel}`,
        `紀錄日期：${item.date}`,
        "儲存位置：目前瀏覽器 Local Storage"
      ],
      nextId: ordered.length > 1 ? nextItem.id : null
    };

    storiesGrid.appendChild(createCustomCardElement(item));
    footprintsList.appendChild(createFootprintRow(item));
  });

  applyFilter(currentFilter);
}

renderCustomStories();

// Story Reader Modal (Event Delegation)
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
  if (!file || !file.type.startsWith("image/")) return;
  try {
    compressedImageDataUrl = await compressImageFile(file);
    photoPreview.src = compressedImageDataUrl;
    photoPreview.classList.add("is-visible");
  } catch {
    alert("無法讀取這張圖片，請改用 JPG 或 PNG 格式再試一次。");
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
    date: document.getElementById("storyDate").value.trim() || "2026.12",
    locationLabel: document.getElementById("storyLocationLabel").value.trim(),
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
