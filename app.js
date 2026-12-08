/* ==========================================================================
   Nordvind Travel Journal — Interactive Logic & In-Browser Photo Uploader
   ========================================================================== */

const BUILTIN_STORIES = {
  lofoten: {
    id: "lofoten",
    location: "Norway · Lofoten Islands",
    title: "住在峽灣邊的木屋裡，聽潮汐替時間翻頁",
    subtitle: "2026 年 9 月 · 閱讀時間 4 分鐘 · 天氣：微陰 7°C",
    image: "assets/lofoten-cabin.jpg",
    imageAlt: "羅浮敦群島海邊的木屋",
    paragraphs: [
      "抵達 Reine 的時候已是傍晚。九月的北極圈日落得不急不徐，天空像被水洗過一樣，留下一層淡淡的鉛灰與暖白。我們租下的傳統漁夫木屋（Rorbuer）就架在花崗岩岸邊，推開木門，底下便是清澈見底的峽灣海水。",
      "在這裡待了三天，沒有安排任何必須打卡的景點。早晨七點被海鷗聲喚醒，煮一壺燕麥奶與深焙咖啡，坐在木露台上看對岸山腰的霧氣緩緩上升。潮水漲退之間，停在碼頭邊的小木船輕輕晃動，讓人忽然忘記手機裡還有未讀訊息。",
      "北歐旅行最迷人的地方，往往不是壯麗本身，而是壯麗背後那份「不被打擾的餘裕」。當世界安靜下來，連風吹過乾燥木板牆的聲音都顯得格外清晰。"
    ],
    highlights: [
      "住宿推薦：Reine 峽灣邊的木造小屋（淡季 9 月人潮少、房價平實）",
      "散步路線：沿著 E10 公路旁的小徑步行至 Hamnøy 橋頭",
      "攝影建議：陰天漫射光最適合拍攝木屋與冷色調山景"
    ],
    nextId: "copenhagen"
  },
  copenhagen: {
    id: "copenhagen",
    location: "Denmark · Copenhagen",
    title: "哥本哈根的九點鐘：白橡木桌與手沖咖啡",
    subtitle: "2026 年 6 月 · 閱讀時間 3 分鐘 · 天氣：晴朗 18°C",
    image: "assets/copenhagen-cafe.jpg",
    imageAlt: "哥本哈根極簡風格咖啡館晨光",
    paragraphs: [
      "夏天的哥本哈根總有種恰到好處的輕盈感。早上九點，我沿著 Østerbro 的住宅區散步，街上幾乎沒有汽車，只有上班族騎著單車經過的輪胎沙沙聲。",
      "推開轉角咖啡館的玻璃門，室內是溫潤的灰泥牆與未經過度染色處理的白橡木家具。點了一杯淺焙衣索比亞手沖與一份剛出爐的酸種麵包，坐在落地窗邊。亞麻窗簾將陽光濾得柔和，光影在桌面移動得很慢。",
      "丹麥人常說 Hygge，但真正置身其中時，會發現它其實不需要刻意營造——一張舒適的椅子、足夠的自然光、不過度裝飾的空間，以及一段允許自己發呆的早晨，就已經足夠。"
    ],
    highlights: [
      "散步區域：Østerbro 與 Nordhavn 港區一帶，安靜且充滿設計選品店",
      "交通方式：租借城市單車（Donkey Republic）最能感受城市節奏",
      "咖啡筆記：北歐烘焙偏愛極淺焙，果酸明亮乾淨"
    ],
    nextId: "iceland"
  },
  iceland: {
    id: "iceland",
    location: "Iceland · Vík í Mýrdal",
    title: "黑沙灘上的白浪：在極簡地景中學會安靜",
    subtitle: "2025 年 11 月 · 閱讀時間 4 分鐘 · 天氣：強風霧氣 1°C",
    image: "assets/iceland-coast.jpg",
    imageAlt: "冰島黑沙灘與霧中海崖",
    paragraphs: [
      "十一月的冰島南岸，日照時間只剩不到六小時。車子開過無邊際的苔原後，眼前突然出現一片徹底的黑——那是火山玄武岩經年累月被海浪磨碎而成的黑沙灘。",
      "那天海霧很濃，遠方的海蝕崖幾乎隱沒在灰白色的天際線裡。只有北大西洋的海浪一波接一波湧上岸，在黑沙上留下一道轉瞬即逝的白邊。站在那裡，會覺得整個世界只剩下最基礎的幾種顏色與幾何線條。",
      "在極簡的環境裡待久了，心裡的雜訊也會跟著變少。回程時天色已暗，車窗外飄起細雪，我在筆記本上寫下：原來所謂的留白，是大自然早就教過我們的事。"
    ],
    highlights: [
      "安全提醒：Reynisfjara 黑沙灘瘋狗浪危險，務必與海水保持安全距離",
      "穿著建議：防風防水外殼（Shell）比厚重羽絨更實用",
      "最佳時段：日出前後一小時，光線最柔和且遊客最少"
    ],
    nextId: "lofoten"
  }
};

const STORAGE_KEY = "nordvind-custom-stories";
let STORIES = { ...BUILTIN_STORIES };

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

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderCustomStories() {
  // Remove previously rendered custom cards
  storiesGrid.querySelectorAll(".custom-story-card").forEach((el) => el.remove());

  STORIES = { ...BUILTIN_STORIES };
  const customList = loadCustomStories();

  customList.forEach((item) => {
    STORIES[item.id] = {
      id: item.id,
      location: item.locationLabel,
      title: item.title,
      subtitle: `${item.date} · 個人上傳旅記`,
      image: item.image,
      imageAlt: item.title,
      paragraphs: item.content.split(/\n+/).filter(Boolean),
      highlights: [
        `地點：${item.locationLabel}`,
        `紀錄日期：${item.date}`,
        "儲存位置：目前瀏覽器 Local Storage"
      ],
      nextId: "lofoten"
    };
    const cardEl = createCustomCardElement(item);
    storiesGrid.prepend(cardEl);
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
  if (activeStoryId && STORIES[activeStoryId]) {
    openStory(STORIES[activeStoryId].nextId);
  }
});

// Add Photo / Story Modal
const addModal = document.getElementById("addStoryModal");
const openAddModalBtn = document.getElementById("openAddModalBtn");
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
    alert("瀏覽器儲存空間已滿，建議刪除部分舊的自訂旅記後再新增。");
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
