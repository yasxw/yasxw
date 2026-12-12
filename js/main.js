const root = document.documentElement;
const themeButtons = document.querySelectorAll("[data-theme-toggle]");

const savedTheme = localStorage.getItem("portfolio-theme");
root.dataset.theme = savedTheme === "night" ? "night" : "scroll";

function updateThemeButtons() {
  const isNight = root.dataset.theme === "night";
  const themeColor = document.querySelector('meta[name="theme-color"]');

  themeButtons.forEach((button) => {
    const label = button.querySelector("[data-theme-label]");
    button.setAttribute("aria-label", isNight
      ? "Switch to Light Mode"
      : "Switch to Dark Mode");
    button.setAttribute("aria-pressed", String(isNight));
    if (label) label.textContent = isNight ? "Light Mode" : "Dark Mode";
  });

  if (themeColor) themeColor.content = isNight ? "#0d0d0f" : "#f7eed3";
}

updateThemeButtons();

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "night" ? "scroll" : "night";
    localStorage.setItem("portfolio-theme", root.dataset.theme);
    updateThemeButtons();
  });
});

const ranks = [
  { name: "Academy Student", score: 0 },
  { name: "Genin", score: 30, fact: "Speedcuber since age 7—and conquered the 12-sided Megaminx puzzle after picking it up at age 10!" },
  { name: "Chunin", score: 60, fact: "Scored a perfect 800 in SAT Math (1480 total), earned IELTS 8.0, and graduated Grades 9 & 11 with dual red honors diplomas (красный аттестат)." },
  { name: "Jonin", score: 100, fact: "Multi-disciplinary creator & athlete: practices judo, kickboxing, breakdancing at ADA University, plays piano, and crafts handmade pottery on @yasyadoesclay." },
  { name: "Hokage", score: 150, fact: "Future Goal: Pursuing a Master's degree in France or the Netherlands after completing the Mathematics program at ADA University!" }
];
const scoreStorageKey = "shinobi-jutsu-score";
const rankProgression = document.querySelector("[data-rank-progression]");
const rankDisplays = document.querySelectorAll("[data-rank-name]");
const scoreDisplays = document.querySelectorAll("[data-rank-score]");
const progressMeters = document.querySelectorAll("[data-rank-progress]");
const progressFills = document.querySelectorAll("[data-rank-fill]");
const rankStatuses = document.querySelectorAll("[data-rank-status]");
const factScrolls = document.querySelectorAll("[data-rank-scroll]");
const jutsuButtons = document.querySelectorAll("[data-jutsu-toggle]");
const resetButtons = document.querySelectorAll("[data-jutsu-reset]");
let score = readScore();
let active = false;
let spawnTimer = 0;
let rankUpQueue = [];
let rankModalOpen = false;
let targetsLayer;
let hud;
let rankModalRegion;

function readScore() {
  const saved = localStorage.getItem(scoreStorageKey);
  if (!saved) return 0;

  try {
    const parsed = JSON.parse(saved);
    if (typeof parsed === "number") return Math.max(0, Math.floor(parsed));
    if (parsed && Number.isFinite(parsed.score)) return Math.max(0, Math.floor(parsed.score));
  } catch {
    const legacyScore = Number.parseInt(saved, 10);
    if (Number.isFinite(legacyScore)) return Math.max(0, legacyScore);
  }
  return 0;
}

function rankFor(points) {
  for (let index = ranks.length - 1; index >= 0; index -= 1) {
    if (points >= ranks[index].score) return ranks[index];
  }
  return ranks[0];
}

function nextRankFor(points) {
  return ranks.find((rank) => points < rank.score) || null;
}

function progressToNextRank(points) {
  const current = rankFor(points);
  const next = nextRankFor(points);
  if (!next) return { percent: 100, next: null };
  return {
    percent: Math.min(100, ((points - current.score) / (next.score - current.score)) * 100),
    next
  };
}

function updateRankUI() {
  const current = rankFor(score);
  const overallProgress = Math.min(100, (score / ranks[ranks.length - 1].score) * 100);
  const miniProgress = progressToNextRank(score);

  rankDisplays.forEach((display) => {
    display.textContent = current.name;
  });
  scoreDisplays.forEach((display) => {
    display.textContent = String(score);
  });
  progressMeters.forEach((meter) => {
    meter.setAttribute("aria-valuemax", String(ranks[ranks.length - 1].score));
    meter.setAttribute("aria-valuenow", String(Math.min(score, ranks[ranks.length - 1].score)));
    meter.setAttribute("aria-valuetext", `${score} points; ${current.name}`);
  });
  progressFills.forEach((fill) => {
    fill.style.width = `${overallProgress}%`;
  });
  factScrolls.forEach((scroll) => {
    const unlocked = score >= Number(scroll.dataset.requiredScore);
    scroll.classList.toggle("is-locked", !unlocked);
    scroll.classList.toggle("is-unlocked", unlocked);
    scroll.querySelector(".rank-fact").setAttribute("aria-hidden", String(!unlocked));
    scroll.setAttribute("aria-label", unlocked
      ? `${scroll.querySelector(".fact-rank").textContent} fact unlocked`
      : scroll.querySelector(".fact-hint").textContent);
  });

  if (rankProgression) {
    const next = miniProgress.next;
    rankStatuses.forEach((status) => {
      status.textContent = next
        ? `${next.score - score} more points to reach ${next.name}. Catch shuriken for 10 points and clouds for 5.`
        : "Hokage rank reached. All secret dossier scrolls are unsealed.";
    });
  }

  if (hud) {
    hud.querySelector("[data-hud-rank]").textContent = current.name;
    hud.querySelector("[data-hud-score]").textContent = String(score);
    hud.querySelector("[data-hud-next]").textContent = miniProgress.next
      ? `${miniProgress.next.score - score} pts to ${miniProgress.next.name}`
      : "Maximum rank achieved";
    hud.querySelector("[data-hud-fill]").style.width = `${miniProgress.percent}%`;
    hud.querySelector("[data-hud-progress]").setAttribute("aria-valuenow", String(Math.round(miniProgress.percent)));
  }
}

function setScore(nextScore, announce = false) {
  const previousScore = score;
  score = Math.max(0, Math.floor(nextScore));
  const unlockedRanks = ranks.filter((rank) => score >= rank.score).map((rank) => rank.name);
  localStorage.setItem(scoreStorageKey, JSON.stringify({ score, unlockedRanks }));
  updateRankUI();
  window.dispatchEvent(new CustomEvent("shinobi-score-change", { detail: { score } }));

  if (announce && score > previousScore) {
    ranks.slice(1).forEach((rank) => {
      if (previousScore < rank.score && score >= rank.score) {
        rankUpQueue.push(rank);
      }
    });
    showNextRankModal();
  }
}

function requestProgressReset() {
  if (!window.confirm("Reset your Shinobi Rank and re-seal all secret scrolls?")) return;

  localStorage.removeItem(scoreStorageKey);
  score = 0;
  rankUpQueue = [];
  updateRankUI();
  if (rankModalOpen) closeRankModal();
  window.dispatchEvent(new CustomEvent("shinobi-score-change", { detail: { score } }));
}

function createHud() {
  hud = document.createElement("aside");
  hud.className = "jutsu-hud";
  hud.hidden = true;
  hud.setAttribute("aria-label", "Jutsu Mode score");
  hud.innerHTML = '<div class="jutsu-hud-top"><span class="jutsu-hud-kicker">SHINOBI TRIAL</span><div class="jutsu-hud-actions"><button class="jutsu-reset" type="button" data-jutsu-reset aria-label="Reset Shinobi rank progress">Reset</button><button class="jutsu-exit" type="button" data-jutsu-exit>Exit</button></div></div><div class="jutsu-hud-readout"><strong data-hud-rank></strong><span><b data-hud-score>0</b> pts</span></div><div class="jutsu-mini-track" role="progressbar" aria-label="Progress to next rank" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-hud-progress><span data-hud-fill></span></div><p data-hud-next></p>';
  document.body.append(hud);
  hud.querySelector("[data-jutsu-exit]").addEventListener("click", () => setJutsuMode(false));
  hud.querySelector("[data-jutsu-reset]").addEventListener("click", requestProgressReset);
}

function createGameLayers() {
  targetsLayer = document.createElement("div");
  targetsLayer.className = "jutsu-target-layer";
  targetsLayer.setAttribute("aria-label", "Jutsu Mode targets");
  rankModalRegion = document.createElement("div");
  rankModalRegion.className = "jutsu-rank-overlay";
  rankModalRegion.hidden = true;
  rankModalRegion.addEventListener("click", (event) => {
    if (event.target === rankModalRegion) closeRankModal();
  });
  document.body.append(targetsLayer, rankModalRegion);
}

function setJutsuMode(shouldActivate) {
  active = shouldActivate;
  root.classList.toggle("jutsu-active", active);
  document.body.classList.toggle("jutsu-active", active);
  jutsuButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute("aria-label", active ? "Deactivate Jutsu Mode" : "Activate Jutsu Mode");
    button.classList.toggle("is-active", active);
    const label = button.querySelector("span");
    if (label && button.classList.contains("jutsu-toggle")) {
      label.textContent = active ? "Jutsu Active" : "Jutsu Mode";
    }
  });
  hud.hidden = !active;
  targetsLayer.hidden = !active;
  if (active) {
    spawnTarget();
    spawnTimer = window.setInterval(spawnTarget, 950);
  } else {
    window.clearInterval(spawnTimer);
    spawnTimer = 0;
    targetsLayer.replaceChildren();
    rankUpQueue = [];
    rankModalOpen = false;
    document.body.classList.remove("jutsu-modal-open");
    rankModalRegion.hidden = true;
    rankModalRegion.replaceChildren();
  }
}

function spawnTarget() {
  if (!active || targetsLayer.childElementCount >= 6) return;

  const isShuriken = Math.random() < 0.58;
  const compact = window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 560;
  const size = isShuriken ? (compact ? 46 : 56) : 75;
  const target = document.createElement("button");
  target.type = "button";
  target.className = `jutsu-target ${isShuriken ? "jutsu-target--shuriken" : "jutsu-target--cloud"}`;
  target.setAttribute("aria-label", isShuriken ? "Catch shuriken for 10 points" : "Catch cloud for 5 points");
  target.title = isShuriken ? "+10 points" : "+5 points";

  if (isShuriken) {
    const image = document.createElement("img");
    image.src = "images/shuriken.png";
    image.alt = "";
    image.className = "jutsu-shuriken-image";
    image.setAttribute("aria-hidden", "true");
    image.draggable = false;
    target.append(image);
  } else {
    const image = document.createElement("img");
    image.src = "images/akatsuki.png";
    image.alt = "";
    image.className = "jutsu-cloud-image";
    image.setAttribute("aria-hidden", "true");
    image.draggable = false;
    target.append(image);
  }

  const maxX = Math.max(8, window.innerWidth - size - 12);
  const maxY = Math.max(90, window.innerHeight - size - 105);
  const hudBounds = hud.getBoundingClientRect();
  let left = 8;
  let top = 82;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    left = Math.floor(8 + Math.random() * Math.max(0, maxX - 8));
    top = Math.floor(82 + Math.random() * Math.max(0, maxY - 82));
    const overlapsHud = left < hudBounds.right && left + size > hudBounds.left
      && top < hudBounds.bottom && top + size > hudBounds.top;
    if (!overlapsHud) break;
  }
  target.style.left = `${left}px`;
  target.style.top = `${top}px`;
  target.addEventListener("click", () => {
    target.remove();
    setScore(score + (isShuriken ? 10 : 5), true);
  }, { once: true });
  targetsLayer.append(target);
  window.setTimeout(() => target.remove(), 6500);
}

function showNextRankModal() {
  if (!active || rankUpQueue.length === 0 || !rankModalRegion) return;

  window.clearInterval(spawnTimer);
  spawnTimer = 0;
  rankModalOpen = true;
  document.body.classList.add("jutsu-modal-open");
  rankModalRegion.hidden = false;

  const rank = rankUpQueue.shift();
  const modal = document.createElement("section");
  modal.className = "jutsu-rank-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "jutsu-rank-title");
  modal.setAttribute("aria-describedby", "jutsu-rank-fact");
  const label = document.createElement("p");
  label.className = "jutsu-modal-label";
  label.textContent = "SHINOBI SCROLL · RANK UNLOCKED";
  const heading = document.createElement("h2");
  heading.id = "jutsu-rank-title";
  heading.className = "jutsu-modal-title";
  heading.textContent = `RANK UP: ${rank.name.toUpperCase()}!`;
  const fact = document.createElement("p");
  fact.id = "jutsu-rank-fact";
  fact.className = "jutsu-modal-fact";
  fact.textContent = rank.fact;
  const link = document.createElement("a");
  link.href = "about.html#rank-progression";
  link.textContent = "View unlocked dossier scrolls";
  link.className = "jutsu-modal-link";
  const continueButton = document.createElement("button");
  continueButton.type = "button";
  continueButton.className = "jutsu-modal-continue";
  continueButton.textContent = "Continue Training";
  continueButton.addEventListener("click", closeRankModal);
  modal.append(label, heading, fact, link, continueButton);
  rankModalRegion.replaceChildren(modal);
  continueButton.focus();
}

function closeRankModal() {
  if (!rankModalOpen) return;

  rankModalOpen = false;
  rankModalRegion.hidden = true;
  rankModalRegion.replaceChildren();
  if (rankUpQueue.length > 0) {
    showNextRankModal();
    return;
  }

  document.body.classList.remove("jutsu-modal-open");
  if (active) {
    spawnTarget();
    spawnTimer = window.setInterval(spawnTarget, 950);
    jutsuButtons[0].focus();
  }
}

if (jutsuButtons.length > 0) {
  createHud();
  createGameLayers();
  updateRankUI();

  resetButtons.forEach((button) => {
    button.addEventListener("click", requestProgressReset);
  });
  jutsuButtons.forEach((button) => {
    button.addEventListener("click", () => setJutsuMode(!active));
  });

  window.addEventListener("storage", (event) => {
    if (event.key === scoreStorageKey) {
      score = readScore();
      if (event.newValue === null) {
        rankUpQueue = [];
        if (rankModalOpen) closeRankModal();
      }
      updateRankUI();
    }
  });
  window.addEventListener("shinobi-score-change", (event) => {
    if (event.detail.score !== score) {
      score = event.detail.score;
      updateRankUI();
    }
  });
  window.addEventListener("keydown", (event) => {
    if (rankModalOpen) {
      if (event.key === "Escape") {
        closeRankModal();
      } else if (event.key === "Tab") {
        const focusable = rankModalRegion.querySelectorAll("a[href], button:not([disabled])");
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    } else if (event.key === "Escape" && active) {
      setJutsuMode(false);
    }
  });
}
