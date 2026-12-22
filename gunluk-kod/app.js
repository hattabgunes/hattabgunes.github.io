const grid = document.getElementById("componentsGrid");
const searchInput = document.getElementById("searchInput");
const filterChips = document.getElementById("filterChips");

const modal = document.getElementById("codeModal");
const modalDay = document.getElementById("modalDay");
const modalTitle = document.getElementById("modalTitle");
const modalCodeContent = document.getElementById("modalCodeContent");
const modalClose = document.getElementById("modalClose");
const modalCopyBtn = document.getElementById("modalCopyBtn");
const tabButtons = document.querySelectorAll(".tab-btn");

const toast = document.getElementById("toast");
const toastText = document.getElementById("toastText");

let activeCategory = "all";
let searchQuery = "";
let currentItem = null;
let currentTab = "full";
let toastTimer = null;

function buildFullDocument(item) {
  const hasJs = item.js && !item.js.trim().startsWith("// Saf HTML + CSS");
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${item.title} - suncode.dev</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #090d16;
      font-family: Inter, system-ui, sans-serif;
    }
${indentBlock(item.css, 4)}
  </style>
</head>
<body>
${indentBlock(item.html, 2)}
${hasJs ? `  <script>\n${indentBlock(item.js, 4)}\n  </script>` : ""}
</body>
</html>`;
}

function indentBlock(text, spaces) {
  const pad = " ".repeat(spaces);
  return text
    .trim()
    .split("\n")
    .map((line) => (line ? pad + line : ""))
    .join("\n");
}

function buildPreviewSrcdoc(item) {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      display: grid;
      place-items: center;
      background: transparent;
      overflow: hidden;
    }
    ${item.css}
  </style>
</head>
<body>
  ${item.html}
  <script>${item.js || ""}<\/script>
</body>
</html>`;
}

function showToast(message) {
  toastText.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

async function copyText(text, label = "Kod panoya kopyalandı!") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    showToast(label);
  }
}

function getTabCode(item, tab) {
  if (tab === "html") return item.html.trim();
  if (tab === "css") return item.css.trim();
  if (tab === "js") return (item.js || "// JS kodu yok").trim();
  return buildFullDocument(item);
}

function openModal(item) {
  currentItem = item;
  currentTab = "full";
  modalDay.textContent = item.day;
  modalTitle.textContent = item.title;

  tabButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === "full");
  });

  modalCodeContent.textContent = getTabCode(item, "full");
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
}

function renderGrid() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = DAILY_COMPONENTS.filter((item) => {
    const matchCategory = activeCategory === "all" || item.category === activeCategory;
    const matchQuery =
      !q ||
      item.day.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });

  grid.innerHTML = "";

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <p>Aradığınız kritere uygun kod henüz eklenmedi. Yeni bileşenler için <strong>@suncode.dev</strong> hesabını takipte kalın!</p>
      </div>
    `;
    return;
  }

  filtered.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card";

    card.innerHTML = `
      <div class="card-preview">
        <iframe title="${item.title} önizleme" sandbox="allow-scripts" loading="lazy"></iframe>
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span class="day-badge">${item.day}</span>
          <span class="cat-tag">${item.categoryLabel}</span>
        </div>
        <h2 class="card-title">${item.title}</h2>
        <p class="card-desc">${item.description}</p>
        <div class="card-actions">
          <button type="button" class="action-btn action-copy">
            <i class="fa-regular fa-copy"></i>
            <span>Kodu Kopyala</span>
          </button>
          <button type="button" class="action-btn action-view">
            <i class="fa-solid fa-code"></i>
            <span>Kodu İncele</span>
          </button>
        </div>
      </div>
    `;

    const iframe = card.querySelector("iframe");
    iframe.srcdoc = buildPreviewSrcdoc(item);

    card.querySelector(".action-copy").addEventListener("click", () => {
      copyText(buildFullDocument(item), `${item.day} tam kodu kopyalandı!`);
    });

    card.querySelector(".action-view").addEventListener("click", () => {
      openModal(item);
    });

    grid.appendChild(card);
  });

  // Gösterilen liste tümü ise sıradaki gün için teaser kartı ekle
  if (activeCategory === "all" && !q && typeof UPCOMING_TEASER !== "undefined") {
    const teaser = document.createElement("article");
    teaser.className = "card card-teaser";
    teaser.innerHTML = `
      <div class="teaser-stage">
        <div class="teaser-icon"><i class="fa-solid fa-lock"></i></div>
        <strong>${UPCOMING_TEASER.day} &mdash; Yarın 20:00'de</strong>
        <span>Instagram Reels ile eş zamanlı açılacak</span>
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span class="day-badge">${UPCOMING_TEASER.day}</span>
          <span class="cat-tag">Yakında</span>
        </div>
        <h2 class="card-title">${UPCOMING_TEASER.title}</h2>
        <p class="card-desc">${UPCOMING_TEASER.description}</p>
        <div class="card-actions">
          <a href="https://www.instagram.com/suncode.dev/" target="_blank" rel="noopener noreferrer" class="action-btn btn-teaser">
            <i class="fa-brands fa-instagram"></i>
            <span>Yayınlanınca Gör &bull; Takip Et</span>
          </a>
        </div>
      </div>
    `;
    grid.appendChild(teaser);
  }
}

filterChips.addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  activeCategory = chip.dataset.category;
  filterChips.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  chip.classList.add("active");
  renderGrid();
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderGrid();
});

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!currentItem) return;
    currentTab = btn.dataset.tab;
    tabButtons.forEach((b) => b.classList.toggle("active", b === btn));
    modalCodeContent.textContent = getTabCode(currentItem, currentTab);
  });
});

modalCopyBtn.addEventListener("click", () => {
  if (!currentItem) return;
  copyText(getTabCode(currentItem, currentTab), `${currentItem.day} (${currentTab.toUpperCase()}) kopyalandı!`);
});

modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.hidden) closeModal();
});

renderGrid();
