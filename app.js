/* ==========================================================================
   Nordvind Travel Journal — Interactive Logic
   ========================================================================== */

const STORIES = {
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

const savedTheme = localStorage.getItem("nordvind-theme") || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

// Category Filtering
const filterButtons = document.querySelectorAll(".filter-btn");
const storyCards = document.querySelectorAll(".story-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");

    const filter = btn.dataset.filter;
    storyCards.forEach((card) => {
      if (filter === "all" || card.dataset.country === filter) {
        card.classList.remove("is-hidden");
      } else {
        card.classList.add("is-hidden");
      }
    });
  });
});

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

  modalProse.innerHTML = story.paragraphs.map((p) => `<p>${p}</p>`).join("");
  modalHighlights.innerHTML = story.highlights.map((h) => `<li>${h}</li>`).join("");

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

storyCards.forEach((card) => {
  card.addEventListener("click", () => openStory(card.dataset.storyId));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openStory(card.dataset.storyId);
    }
  });
});

modalCloseBtn.addEventListener("click", closeModal);
modalCloseTextBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("is-open")) {
    closeModal();
  }
});

modalNextBtn.addEventListener("click", () => {
  if (activeStoryId && STORIES[activeStoryId]) {
    openStory(STORIES[activeStoryId].nextId);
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
