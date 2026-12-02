import Phaser from "phaser";
import "./style.css";

type Rarity = "Обычный" | "Необычный" | "Редкий" | "Эпический" | "Легендарный" | "Мифический";
type Page = "home" | "shop" | "pets" | "progress" | "more";

interface Pet {
  id: string;
  species: string;
  name: string;
  icon: string;
  rarity: Rarity;
  level: number;
}
interface TaskProgress {
  clicks: number;
  earned: number;
  eggs: number;
}
interface GameState {
  coins: number;
  gems: number;
  totalEarned: number;
  totalClicks: number;
  playSeconds: number;
  clickLevel: number;
  autoLevel: number;
  critLevel: number;
  luckLevel: number;
  rebirths: number;
  pets: Pet[];
  equippedPetIds: string[];
  eggOpens: number;
  claimedAchievements: string[];
  taskDay: string;
  taskProgress: TaskProgress;
  claimedTasks: string[];
  lastDailyClaim: string;
  dailyStreak: number;
  promoCodes: string[];
  ownedSkins: string[];
  activeSkin: string;
  sound: boolean;
}

const SAVE_KEY = "kolya-clicker-save-v1";
const RARITIES: Rarity[] = ["Обычный", "Необычный", "Редкий", "Эпический", "Легендарный", "Мифический"];
const RARITY_DATA: Record<Rarity, { color: string; multiplier: number; weight: number }> = {
  "Обычный": { color: "#a9b0c1", multiplier: 0.25, weight: 60 },
  "Необычный": { color: "#53d68b", multiplier: 0.65, weight: 24 },
  "Редкий": { color: "#51a8ff", multiplier: 1.5, weight: 10 },
  "Эпический": { color: "#bd72ff", multiplier: 4, weight: 4 },
  "Легендарный": { color: "#ffb84d", multiplier: 12, weight: 1.7 },
  "Мифический": { color: "#ff668e", multiplier: 35, weight: 0.3 }
};
const PET_SPECIES = [
  { species: "slime", name: "Слаймик", icon: "🟢" },
  { species: "cat", name: "Котик", icon: "🐱" },
  { species: "fox", name: "Лисёнок", icon: "🦊" },
  { species: "robot", name: "Ботик", icon: "🤖" },
  { species: "dragon", name: "Дракончик", icon: "🐉" },
  { species: "owl", name: "Совёнок", icon: "🦉" },
  { species: "unicorn", name: "Единорожка", icon: "🦄" },
  { species: "kolya", name: "Колюня", icon: "⭐" }
];
const EGGS = [
  { id: "basic", name: "Обычное яйцо", icon: "🥚", price: 250, description: "Хорошее начало коллекции" },
  { id: "gold", name: "Золотое яйцо", icon: "🌟", price: 2500, description: "Больше шансов на редких питомцев" },
  { id: "cosmic", name: "Космическое яйцо", icon: "🌌", price: 15000, description: "Для охотников за легендами" }
];
const SKINS = [
  { id: "classic", name: "Фиолетовый", icon: "🟣", cost: 0 },
  { id: "mint", name: "Мятный", icon: "🟢", cost: 5 },
  { id: "sunset", name: "Закат", icon: "🌅", cost: 10 },
  { id: "ice", name: "Лёд", icon: "🧊", cost: 15 },
  { id: "galaxy", name: "Космос", icon: "🌌", cost: 20 }
];
const ACHIEVEMENTS = [
  { id: "clicks10", name: "Разминка", description: "Сделай 10 нажатий", goal: 10, rewardCoins: 100, rewardGems: 0 },
  { id: "clicks100", name: "Уже серьёзно", description: "Сделай 100 нажатий", goal: 100, rewardCoins: 500, rewardGems: 1 },
  { id: "clicks1000", name: "Мастер кликов", description: "Сделай 1 000 нажатий", goal: 1000, rewardCoins: 2500, rewardGems: 3 },
  { id: "earn1000", name: "Первая тысяча", description: "Заработай всего 1 000 монет", goal: 1000, rewardCoins: 300, rewardGems: 0 },
  { id: "earn100k", name: "Капитал", description: "Заработай всего 100 000 монет", goal: 100000, rewardCoins: 5000, rewardGems: 5 },
  { id: "pets1", name: "Питомец!", description: "Открой первое яйцо", goal: 1, rewardCoins: 500, rewardGems: 1 },
  { id: "pets10", name: "Коллекционер", description: "Открой 10 яиц", goal: 10, rewardCoins: 2500, rewardGems: 4 },
  { id: "rebirth1", name: "Новая жизнь", description: "Сделай первое перерождение", goal: 1, rewardCoins: 2000, rewardGems: 5 }
];
const DAILY_TASKS = [
  { id: "clicks", name: "Активный палец", description: "Нажми 100 раз за день", goal: 100, reward: 350 },
  { id: "earned", name: "День заработка", description: "Заработай 2 500 монет за день", goal: 2500, reward: 500 },
  { id: "eggs", name: "Любитель питомцев", description: "Открой 2 яйца за день", goal: 2, reward: 700 }
];
const NPC_RANKS = [
  { name: "Пиксельный босс", score: 250000 },
  { name: "Лисёнок", score: 85000 },
  { name: "Супер-кликер", score: 42000 },
  { name: "Кот в короне", score: 18000 },
  { name: "Новичок Макс", score: 3500 }
];

function freshState(): GameState {
  return {
    coins: 0, gems: 0, totalEarned: 0, totalClicks: 0, playSeconds: 0,
    clickLevel: 0, autoLevel: 0, critLevel: 0, luckLevel: 0, rebirths: 0,
    pets: [], equippedPetIds: [], eggOpens: 0, claimedAchievements: [],
    taskDay: todayKey(), taskProgress: { clicks: 0, earned: 0, eggs: 0 }, claimedTasks: [],
    lastDailyClaim: "", dailyStreak: 0, promoCodes: [], ownedSkins: ["classic"],
    activeSkin: "classic", sound: false
  };
}

function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + day;
}

function loadState(): GameState {
  const base = freshState();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<GameState>;
    const merged = { ...base, ...saved } as GameState;
    merged.pets = Array.isArray(saved.pets) ? saved.pets : [];
    merged.equippedPetIds = Array.isArray(saved.equippedPetIds) ? saved.equippedPetIds : [];
    merged.claimedAchievements = Array.isArray(saved.claimedAchievements) ? saved.claimedAchievements : [];
    merged.claimedTasks = Array.isArray(saved.claimedTasks) ? saved.claimedTasks : [];
    merged.promoCodes = Array.isArray(saved.promoCodes) ? saved.promoCodes : [];
    merged.ownedSkins = Array.isArray(saved.ownedSkins) ? saved.ownedSkins : ["classic"];
    merged.taskProgress = { clicks: 0, earned: 0, eggs: 0, ...(saved.taskProgress || {}) };
    return merged;
  } catch {
    return base;
  }
}

let state = loadState();
let currentPage: Page = "home";
let lastSaveAt = 0;
let toastTimer = 0;
const app = document.getElementById("app") as HTMLElement;
const pageContent = document.getElementById("page-content") as HTMLElement;
const clickButton = document.getElementById("big-click") as HTMLButtonElement;

function save(): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    showToast("Не удалось сохранить прогресс на устройстве");
  }
}

function fmt(value: number): string {
  return new Intl.NumberFormat("ru-RU", { notation: "compact", maximumFractionDigits: 1 }).format(Math.floor(value));
}
function fullFmt(value: number): string {
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(Math.floor(value));
}
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
function html(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char] || char);
}
function showToast(message: string): void {
  const toast = document.getElementById("toast") as HTMLElement;
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2300);
}
function button(label: string, action: string, extra = "", disabled = false): string {
  const defaultClass = extra.includes("class=") ? "" : ' class="action-button"';
  return "<button" + defaultClass + ' data-action="' + action + '" ' + extra + (disabled ? " disabled" : "") + ">" + label + "</button>";
}
function card(title: string, body: string, className = ""): string {
  return '<section class="panel ' + className + '"><div class="panel-title">' + title + '</div>' + body + "</section>";
}

function globalMultiplier(): number {
  return 1 + state.rebirths * 0.5;
}
function tapPower(): number {
  return (1 + state.clickLevel * 2) * globalMultiplier();
}
function petIncome(): number {
  let total = 0;
  for (const id of state.equippedPetIds) {
    const pet = state.pets.find((item) => item.id === id);
    if (!pet) continue;
    const rarity = RARITY_DATA[pet.rarity] || RARITY_DATA["Обычный"];
    total += rarity.multiplier * (1 + (pet.level - 1) * 0.5);
  }
  return total;
}
function autoRate(): number {
  return (state.autoLevel + petIncome()) * globalMultiplier();
}
function critChance(): number {
  return Math.min(0.5, state.critLevel * 0.025);
}
function upgradeCost(kind: string): number {
  const data: Record<string, { base: number; growth: number; level: number }> = {
    click: { base: 50, growth: 1.55, level: state.clickLevel },
    auto: { base: 100, growth: 1.62, level: state.autoLevel },
    crit: { base: 350, growth: 1.75, level: state.critLevel },
    luck: { base: 600, growth: 1.82, level: state.luckLevel }
  };
  const entry = data[kind];
  return entry ? Math.floor(entry.base * Math.pow(entry.growth, entry.level)) : Infinity;
}
function addCoins(amount: number): void {
  const gain = Math.max(0, amount);
  state.coins += gain;
  state.totalEarned += gain;
  state.taskProgress.earned += gain;
}
function updateWallet(): void {
  const balance = document.getElementById("balance");
  const gems = document.getElementById("gems");
  const rate = document.getElementById("rate");
  const tap = document.getElementById("tap-value");
  if (balance) balance.textContent = fmt(state.coins);
  if (gems) gems.textContent = fmt(state.gems);
  if (rate) rate.textContent = "+" + fmt(autoRate()) + " монет / сек";
  if (tap) tap.textContent = "+" + fmt(tapPower()) + " за нажатие" + (critChance() > 0 ? " • крит. " + Math.round(critChance() * 100) + "%" : "");
  const sound = document.getElementById("sound-toggle");
  if (sound) {
    sound.classList.toggle("sound-off", !state.sound);
    sound.textContent = state.sound ? "♫" : "♪";
  }
  document.querySelectorAll<HTMLButtonElement>('[data-action="buy-upgrade"]').forEach((item) => {
    item.disabled = state.coins < upgradeCost(item.dataset.kind || "");
  });
  document.querySelectorAll<HTMLButtonElement>('[data-action="buy-egg"]').forEach((item) => {
    const egg = EGGS.find((entry) => entry.id === item.dataset.egg);
    item.disabled = !egg || state.coins < egg.price;
  });
}
function applySkin(): void {
  document.documentElement.dataset.skin = state.activeSkin;
}

function clickEffect(): void {
  const rect = clickButton.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent("kolya-burst", {
    detail: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  }));
  const float = document.createElement("span");
  float.className = "float-number";
  const critical = Math.random() < critChance();
  const gain = tapPower() * (critical ? 3 : 1);
  addCoins(gain);
  if (critical) float.classList.add("critical");
  float.textContent = "+" + fmt(gain) + (critical ? " КРИТ!" : "");
  float.style.left = (35 + Math.random() * 30) + "%";
  clickButton.appendChild(float);
  window.setTimeout(() => float.remove(), 850);
  state.totalClicks += 1;
  state.taskProgress.clicks += 1;
  playTone(critical ? 660 : 430);
  updateWallet();
  save();
}

function playTone(frequency: number): void {
  if (!state.sound) return;
  try {
    const AudioCtor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    const context = new AudioCtor();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.055, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.09);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.1);
    oscillator.onended = () => context.close();
  } catch {
    // Sound is optional; the game remains playable without Web Audio.
  }
}

function renderHome(): string {
  const nextRebirth = rebirthRequirement();
  const rebirthProgress = clamp(state.coins / nextRebirth * 100, 0, 100);
  return [
    '<div class="section-heading"><div><span class="eyebrow">ТВОЯ ИГРА</span><h1>Главная</h1></div><span class="level-pill">ПЕРЕРОЖДЕНИЙ: ' + state.rebirths + "</span></div>",
    '<div class="stat-grid">',
    '<div class="stat-card"><span>👆</span><small>Всего кликов</small><b>' + fmt(state.totalClicks) + "</b></div>",
    '<div class="stat-card"><span>🪙</span><small>Всего заработано</small><b>' + fmt(state.totalEarned) + "</b></div>",
    '<div class="stat-card"><span>⚡</span><small>Автодоход</small><b>' + fmt(autoRate()) + "/сек</b></div>",
    '<div class="stat-card"><span>🐾</span><small>Питомцев</small><b>' + state.pets.length + "</b></div>",
    "</div>",
    card("🚀 Следующая ступень", '<div class="progress-copy"><span>До перерождения</span><b>' + fullFmt(state.coins) + " / " + fullFmt(nextRebirth) + '</b></div><div class="progress-track"><span style="width:' + rebirthProgress + '%"></span></div><p class="muted">Перерождение сбросит монеты и уровни улучшений, но сохранит питомцев и даст постоянный бонус к заработку.</p>' + button("Открыть прогресс", "go-progress", 'class="action-button secondary"')),
    card("💡 Подсказка дня", '<p class="muted">Покупай автоклик и собирай питомцев: они приносят монеты даже тогда, когда ты не нажимаешь на Колю.</p><div class="quick-actions">' + button("Улучшения", "go-shop", 'class="action-button"') + button("Мои питомцы", "go-pets", 'class="action-button secondary"') + "</div>")
  ].join("");
}

function renderShop(): string {
  const upgrades = [
    { id: "click", icon: "👆", name: "Сильный клик", desc: "Увеличивает монеты за каждое нажатие.", level: state.clickLevel, effect: "+" + (1 + state.clickLevel * 2) + " базовой силы" },
    { id: "auto", icon: "⚙️", name: "Автокликер", desc: "Сам приносит монеты каждую секунду.", level: state.autoLevel, effect: "+" + state.autoLevel + " монет/сек" },
    { id: "crit", icon: "💥", name: "Критический клик", desc: "Шанс получить тройную награду за нажатие.", level: state.critLevel, effect: Math.round(critChance() * 100) + "% шанс" },
    { id: "luck", icon: "🍀", name: "Удача", desc: "Повышает шанс получить редкого питомца из яйца.", level: state.luckLevel, effect: "Уровень " + state.luckLevel }
  ];
  const upgradeCards = upgrades.map((item) => {
    const cost = upgradeCost(item.id);
    const canBuy = state.coins >= cost;
    return '<article class="upgrade-card"><div class="upgrade-icon">' + item.icon + '</div><div class="upgrade-info"><b>' + item.name + '</b><p>' + item.desc + '</p><small>Уровень ' + item.level + " • " + item.effect + '</small></div><button class="buy-button" data-action="buy-upgrade" data-kind="' + item.id + '" ' + (canBuy ? "" : "disabled") + '>🪙 ' + fmt(cost) + "</button></article>";
  }).join("");
  const eggs = EGGS.map((egg) => '<article class="egg-card"><div class="egg-icon">' + egg.icon + '</div><div class="egg-info"><b>' + egg.name + '</b><p>' + egg.description + '</p><small>Случайный питомец • 1 открытие</small></div><button class="buy-button egg-buy" data-action="buy-egg" data-egg="' + egg.id + '" ' + (state.coins >= egg.price ? "" : "disabled") + '>🪙 ' + fmt(egg.price) + "</button></article>").join("");
  return '<div class="section-heading"><div><span class="eyebrow">СТАНЬ СИЛЬНЕЕ</span><h1>Магазин</h1></div><span class="currency-pill">🪙 ' + fmt(state.coins) + "</span></div>" +
    card("⚡ Улучшения", '<div class="item-list">' + upgradeCards + "</div>") +
    card("🥚 Яйца с питомцами", '<p class="muted">Открывай яйца, чтобы пополнять коллекцию. Удача повышает шанс высоких редкостей.</p><div class="item-list">' + eggs + "</div>");
}

function renderPets(): string {
  const equipped = new Set(state.equippedPetIds);
  const groups = new Map<string, { pet: Pet; count: number; equippedCount: number }>();
  for (const pet of state.pets) {
    const key = pet.species + "|" + pet.rarity + "|" + pet.level;
    const item = groups.get(key) || { pet, count: 0, equippedCount: 0 };
    item.count += 1;
    if (equipped.has(pet.id)) item.equippedCount += 1;
    groups.set(key, item);
  }
  const cards = Array.from(groups.values()).map((group) => {
    const pet = group.pet;
    const color = RARITY_DATA[pet.rarity].color;
    const isEquipped = group.equippedCount > 0;
    const key = encodeURIComponent(pet.species + "|" + pet.rarity + "|" + pet.level);
    const equipLabel = isEquipped ? "Снять" : "Надеть";
    const canEquip = isEquipped || state.equippedPetIds.length < 3;
    return '<article class="pet-card" style="--rarity:' + color + '"><div class="pet-avatar">' + pet.icon + '</div><div class="pet-info"><b>' + pet.name + '</b><span class="rarity-label">' + pet.rarity + ' • ур. ' + pet.level + '</span><small>Количество: ' + group.count + " • Доход: +" + fmt(RARITY_DATA[pet.rarity].multiplier * (1 + (pet.level - 1) * 0.5)) + "/сек</small></div><div class="pet-actions"><button class="mini-button" data-action="toggle-equip" data-id="' + (isEquipped ? state.equippedPetIds.find((id) => state.pets.find((p) => p.id === id && p.species === pet.species && p.rarity === pet.rarity && p.level === pet.level)) || pet.id : pet.id) + '" ' + (canEquip ? "" : "disabled") + ">" + equipLabel + '</button><button class="mini-button merge-button" data-action="merge-pet" data-key="' + key + '" ' + (group.count >= 3 ? "" : "disabled") + ">Объединить ×3</button></div></article>";
  }).join("");
  return '<div class="section-heading"><div><span class="eyebrow">ТВОЯ КОМАНДА</span><h1>Питомцы</h1></div><span class="level-pill">' + state.equippedPetIds.length + "/3 В КОМАНДЕ</span></div>" +
    card("🐾 Активные питомцы", '<p class="muted">Можно одновременно экипировать до трёх питомцев. Они увеличивают доход каждую секунду.</p><div class="pet-team">' + (state.equippedPetIds.length ? state.equippedPetIds.map((id) => { const p = state.pets.find((pet) => pet.id === id); return p ? '<span class="team-chip">' + p.icon + " " + p.name + "</span>" : ""; }).join("") : '<span class="empty-team">Пока никого нет — открой первое яйцо!</span>') + "</div>") +
    card("📖 Коллекция (" + state.pets.length + ")", cards ? '<div class="pet-list">' + cards + "</div>" : '<div class="empty-state"><span>🥚</span><b>Коллекция пока пуста</b><p>Загляни в магазин и открой своё первое яйцо.</p>' + button("Перейти к яйцам", "go-shop") + "</div>");
}

function taskValue(id: string): number {
  if (id === "clicks") return state.taskProgress.clicks;
  if (id === "earned") return state.taskProgress.earned;
  return state.taskProgress.eggs;
}
function achievementValue(id: string): number {
  switch (id) {
    case "clicks10":
    case "clicks100":
    case "clicks1000": return state.totalClicks;
    case "earn1000":
    case "earn100k": return state.totalEarned;
    case "pets1":
    case "pets10": return state.eggOpens;
    case "rebirth1": return state.rebirths;
    default: return 0;
  }
}
function rebirthRequirement(): number {
  return Math.floor(25000 * Math.pow(3.2, state.rebirths));
}
function dailyReward(): number {
  return 300 + Math.min(state.dailyStreak, 7) * 250;
}
function renderProgress(): string {
  const claimedToday = state.lastDailyClaim === todayKey();
  const streak = claimedToday ? state.dailyStreak : (state.dailyStreak % 7) + 1;
  const dailyBody = '<div class="daily-row"><div class="daily-icon">🎁</div><div class="daily-info"><b>' + (claimedToday ? "Награда получена" : "Ежедневный подарок") + '</b><p>Серия входов: ' + streak + " дн. • " + (streak % 7 === 0 ? "+1 💎 за 7 дней" : "монеты за вход") + '</p></div><button class="buy-button" data-action="claim-daily" ' + (claimedToday ? "disabled" : "") + ">" + (claimedToday ? "Получено" : "Забрать") + "</button></div>";
  const tasksBody = DAILY_TASKS.map((task) => {
    const value = taskValue(task.id);
    const done = value >= task.goal;
    const claimed = state.claimedTasks.includes(task.id);
    const progress = clamp(value / task.goal * 100, 0, 100);
    return '<div class="task-card"><div class="task-top"><div><b>' + task.name + '</b><p>' + task.description + '</p></div><strong>🪙 ' + task.reward + '</strong></div><div class="progress-track"><span style="width:' + progress + '%"></span></div><div class="task-bottom"><small>' + fmt(value) + " / " + fmt(task.goal) + '</small><button class="mini-button" data-action="claim-task" data-id="' + task.id + '" ' + (!done || claimed ? "disabled" : "") + ">" + (claimed ? "Получено" : "Забрать") + "</button></div></div>";
  }).join("");
  const achievements = ACHIEVEMENTS.map((item) => {
    const value = achievementValue(item.id);
    const progress = clamp(value / item.goal * 100, 0, 100);
    const claimed = state.claimedAchievements.includes(item.id);
    const done = value >= item.goal;
    return '<div class="achievement-card"><div class="achievement-medal">🏅</div><div class="achievement-info"><b>' + item.name + '</b><p>' + item.description + '</p><div class="progress-track"><span style="width:' + progress + '%"></span></div><small>' + fmt(value) + " / " + fmt(item.goal) + " • награда: " + item.rewardCoins + " 🪙" + (item.rewardGems ? " + " + item.rewardGems + " 💎" : "") + '</small></div><button class="mini-button" data-action="claim-achievement" data-id="' + item.id + '" ' + (!done || claimed ? "disabled" : "") + ">" + (claimed ? "✓" : "Забрать") + "</button></div>";
  }).join("");
  const ranking = NPC_RANKS.concat([{ name: "ТЫ", score: Math.floor(state.totalEarned + state.rebirths * 50000), you: true } as { name: string; score: number; you?: boolean }])
    .sort((a, b) => b.score - a.score)
    .map((item, index) => '<div class="rank-row ' + (item.name === "ТЫ" ? "you" : "") + '"><span class="rank-number">' + (index + 1) + '</span><b>' + item.name + '</b><span>' + fmt(item.score) + " 🪙</span></div>").join("");
  return '<div class="section-heading"><div><span class="eyebrow">ЦЕЛИ И НАГРАДЫ</span><h1>Прогресс</h1></div><span class="level-pill">💎 ' + state.gems + "</span></div>" +
    card("🎁 Ежедневная награда", dailyBody) +
    card("📋 Задания на сегодня", '<div class="task-list">' + tasksBody + "</div>") +
    card("🏆 Достижения", '<div class="achievement-list">' + achievements + "</div>") +
    card("♻️ Перерождение", '<div class="rebirth-box"><div class="rebirth-symbol">♻️</div><div><b>Начать заново — стать сильнее</b><p>Сброс монет и уровней улучшений. Питомцы останутся, постоянный бонус к доходу станет больше.</p><small>Текущий множитель: ×' + globalMultiplier().toFixed(1) + " • Награда: +" + (1 + Math.floor(state.rebirths / 2)) + " 💎</small></div></div><div class="progress-copy"><span>Нужно монет</span><b>' + fullFmt(state.coins) + " / " + fullFmt(rebirthRequirement()) + '</b></div><div class="progress-track"><span style="width:' + clamp(state.coins / rebirthRequirement() * 100, 0, 100) + '%"></span></div>' + button("Переродиться", "rebirth", "", state.coins < rebirthRequirement())) +
    card("📊 Локальный рейтинг", '<div class="local-note">Рейтинг этого устройства. Онлайн-таблица появится после подключения сервера.</div><div class="rank-list">' + ranking + "</div>");
}

function renderMore(): string {
  const skins = SKINS.map((skin) => {
    const owned = state.ownedSkins.includes(skin.id);
    const active = state.activeSkin === skin.id;
    const label = active ? "Выбрана" : owned ? "Выбрать" : "💎 " + skin.cost;
    return '<button class="skin-card ' + (active ? "selected" : "") + '" data-action="skin" data-id="' + skin.id + '"><span>' + skin.icon + '</span><b>' + skin.name + '</b><small>' + label + "</small></button>";
  }).join("");
  const minutes = Math.floor(state.playSeconds / 60);
  const hours = Math.floor(minutes / 60);
  return '<div class="section-heading"><div><span class="eyebrow">НАСТРОЙКИ И БОНУСЫ</span><h1>Ещё</h1></div><span class="level-pill">v1.0.0</span></div>' +
    card("🎟️ Промокод", '<p class="muted">Введи действующий код. Каждый промокод можно использовать один раз на этом устройстве.</p><form class="promo-form" id="promo-form"><input id="promo-input" type="text" maxlength="24" placeholder="ВВЕДИ ПРОМОКОД" autocomplete="off" /><button class="action-button" type="submit">Активировать</button></form><small class="muted">Попробуй: START, KOLYA2026 или FRIEND</small>') +
    card("🎨 Темы оформления", '<p class="muted">Покупай темы за кристаллы и меняй внешний вид игры.</p><div class="skin-grid">' + skins + "</div>") +
    card("📈 Статистика", '<div class="settings-grid"><div><small>Время в игре</small><b>' + hours + " ч " + (minutes % 60) + " мин</b></div><div><small>Яиц открыто</small><b>" + state.eggOpens + "</b></div><div><small>Перерождений</small><b>" + state.rebirths + "</b></div><div><small>Питомцев</small><b>" + state.pets.length + "</b></div></div>") +
    card("🔊 Звук", '<div class="daily-row"><div class="daily-icon">♫</div><div class="daily-info"><b>Звуковые эффекты</b><p>Короткий звук при нажатии и критическом клике.</p></div><button class="mini-button" data-action="toggle-sound">' + (state.sound ? "Включён" : "Выключен") + "</button></div>") +
    card("💾 Сохранение", '<p class="muted">Прогресс автоматически хранится в памяти браузера на этом устройстве.</p><div class="quick-actions">' + button("Скачать копию", "export-save", 'class="action-button secondary"') + button("Сбросить игру", "reset-save", 'class="action-button danger"') + "</div>");
}

function render(): void {
  const renderers: Record<Page, () => string> = {
    home: renderHome, shop: renderShop, pets: renderPets, progress: renderProgress, more: renderMore
  };
  pageContent.innerHTML = renderers[currentPage]();
  document.querySelectorAll<HTMLButtonElement>(".tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.page === currentPage);
  });
  updateWallet();
  applySkin();
}

function buyUpgrade(kind: string): void {
  const cost = upgradeCost(kind);
  if (state.coins < cost) return showToast("Не хватает монет");
  state.coins -= cost;
  if (kind === "click") state.clickLevel += 1;
  if (kind === "auto") state.autoLevel += 1;
  if (kind === "crit") state.critLevel += 1;
  if (kind === "luck") state.luckLevel += 1;
  save();
  render();
  showToast("Улучшение куплено!");
  playTone(570);
}

function rollRarity(eggId: string): Rarity {
  const weights = eggId === "basic"
    ? [60, 24, 10, 4, 1.7, 0.3]
    : eggId === "gold"
      ? [34, 30, 21, 10, 4, 1]
      : [12, 21, 27, 23, 13, 4];
  const luck = state.luckLevel * 0.7;
  weights[0] = Math.max(2, weights[0] - luck * 2.5);
  weights[1] = Math.max(4, weights[1] - luck * 0.7);
  weights[2] += luck * 1.4;
  weights[3] += luck * 0.9;
  weights[4] += luck * 0.6;
  weights[5] += luck * 0.3;
  const total = weights.reduce((sum, value) => sum + value, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < weights.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return RARITIES[i];
  }
  return "Мифический";
}

function buyEgg(eggId: string): void {
  const egg = EGGS.find((item) => item.id === eggId);
  if (!egg) return;
  if (state.coins < egg.price) return showToast("Не хватает монет на яйцо");
  state.coins -= egg.price;
  const rarity = rollRarity(eggId);
  const species = PET_SPECIES[Math.floor(Math.random() * PET_SPECIES.length)];
  const pet: Pet = {
    id: "pet-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
    species: species.species, name: species.name, icon: species.icon, rarity, level: 1
  };
  state.pets.push(pet);
  state.eggOpens += 1;
  state.taskProgress.eggs += 1;
  if (state.equippedPetIds.length < 3) state.equippedPetIds.push(pet.id);
  save();
  render();
  showToast("Выпал питомец: " + pet.name + " • " + pet.rarity + "!");
  playTone(760);
}

function toggleEquip(id: string): void {
  if (state.equippedPetIds.includes(id)) {
    state.equippedPetIds = state.equippedPetIds.filter((item) => item !== id);
  } else {
    if (state.equippedPetIds.length >= 3) return showToast("В команде уже 3 питомца");
    if (!state.pets.some((pet) => pet.id === id)) return;
    state.equippedPetIds.push(id);
  }
  save();
  render();
}

function mergePets(encodedKey: string): void {
  let decoded = "";
  try { decoded = decodeURIComponent(encodedKey); } catch { return; }
  const parts = decoded.split("|");
  const [species, rarityRaw, levelRaw] = parts;
  const rarity = rarityRaw as Rarity;
  const level = Number(levelRaw);
  const matches = state.pets.filter((pet) => pet.species === species && pet.rarity === rarity && pet.level === level);
  if (matches.length < 3) return showToast("Нужно три одинаковых питомца");
  const consume = matches.slice(0, 3);
  const consumedIds = consume.map((pet) => pet.id);
  state.pets = state.pets.filter((pet) => !consumedIds.includes(pet.id));
  const equippedWasConsumed = consumedIds.some((id) => state.equippedPetIds.includes(id));
  state.equippedPetIds = state.equippedPetIds.filter((id) => !consumedIds.includes(id));
  let nextRarity = rarity;
  let nextLevel = level + 1;
  if (level >= 5 && rarity !== "Мифический") {
    nextRarity = RARITIES[RARITIES.indexOf(rarity) + 1];
    nextLevel = 1;
  }
  const original = consume[0];
  const result: Pet = {
    id: "pet-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
    species: original.species, name: original.name, icon: original.icon, rarity: nextRarity, level: nextLevel
  };
  state.pets.push(result);
  if (equippedWasConsumed && state.equippedPetIds.length < 3) state.equippedPetIds.push(result.id);
  save();
  render();
  showToast("Объединение успешно: " + result.name + " • " + result.rarity + " ур. " + result.level);
  playTone(880);
}

function claimDaily(): void {
  const today = todayKey();
  if (state.lastDailyClaim === today) return showToast("Ты уже забрал награду сегодня");
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = yesterdayDate.getFullYear() + "-" + String(yesterdayDate.getMonth() + 1).padStart(2, "0") + "-" + String(yesterdayDate.getDate()).padStart(2, "0");
  state.dailyStreak = state.lastDailyClaim === yesterday ? (state.dailyStreak % 7) + 1 : 1;
  const reward = dailyReward();
  addCoins(reward);
  if (state.dailyStreak === 7) state.gems += 1;
  state.lastDailyClaim = today;
  save();
  render();
  showToast("Ежедневная награда: +" + reward + " монет" + (state.dailyStreak === 7 ? " и +1 💎" : ""));
}
function claimTask(id: string): void {
  const task = DAILY_TASKS.find((item) => item.id === id);
  if (!task || state.claimedTasks.includes(id) || taskValue(id) < task.goal) return;
  state.claimedTasks.push(id);
  addCoins(task.reward);
  save();
  render();
  showToast("Задание выполнено: +" + task.reward + " монет");
}
function claimAchievement(id: string): void {
  const item = ACHIEVEMENTS.find((entry) => entry.id === id);
  if (!item || state.claimedAchievements.includes(id) || achievementValue(id) < item.goal) return;
  state.claimedAchievements.push(id);
  addCoins(item.rewardCoins);
  state.gems += item.rewardGems;
  save();
  render();
  showToast("Достижение получено!");
}

function rebirth(): void {
  const requirement = rebirthRequirement();
  if (state.coins < requirement) return showToast("Пока не хватает монет");
  const reward = 1 + Math.floor(state.rebirths / 2);
  const accepted = window.confirm("Переродиться? Монеты и уровни улучшений сбросятся. Питомцы сохранятся. Ты получишь +" + reward + " кристаллов.");
  if (!accepted) return;
  state.coins = 0;
  state.clickLevel = 0;
  state.autoLevel = 0;
  state.critLevel = 0;
  state.luckLevel = 0;
  state.rebirths += 1;
  state.gems += reward;
  save();
  render();
  showToast("Новое начало! Множитель дохода увеличен.");
}

function redeemPromo(): void {
  const input = document.getElementById("promo-input") as HTMLInputElement | null;
  const code = (input?.value || "").trim().toUpperCase();
  const rewards: Record<string, { coins: number; gems: number }> = {
    START: { coins: 1000, gems: 0 },
    KOLYA2026: { coins: 5000, gems: 0 },
    FRIEND: { coins: 0, gems: 5 }
  };
  if (!code) return showToast("Сначала введи промокод");
  if (state.promoCodes.includes(code)) return showToast("Этот промокод уже использован");
  const reward = rewards[code];
  if (!reward) return showToast("Такого промокода нет");
  state.promoCodes.push(code);
  addCoins(reward.coins);
  state.gems += reward.gems;
  save();
  render();
  showToast("Промокод активирован! Награда получена.");
}

function selectSkin(id: string): void {
  const skin = SKINS.find((item) => item.id === id);
  if (!skin) return;
  if (!state.ownedSkins.includes(id)) {
    if (state.gems < skin.cost) return showToast("Не хватает кристаллов");
    state.gems -= skin.cost;
    state.ownedSkins.push(id);
  }
  state.activeSkin = id;
  save();
  render();
  showToast("Тема оформления изменена");
}

function exportSave(): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "kolya-clicker-save.json";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Копия сохранения подготовлена");
}
function resetSave(): void {
  const accepted = window.confirm("Точно начать заново? Текущий прогресс будет удалён. Сначала скачай копию сохранения, если она нужна.");
  if (!accepted) return;
  state = freshState();
  save();
  currentPage = "home";
  render();
  showToast("Игра началась заново");
}

function handleAction(target: HTMLElement): void {
  const action = target.dataset.action;
  if (!action) return;
  switch (action) {
    case "buy-upgrade": buyUpgrade(target.dataset.kind || ""); break;
    case "buy-egg": buyEgg(target.dataset.egg || ""); break;
    case "toggle-equip": toggleEquip(target.dataset.id || ""); break;
    case "merge-pet": mergePets(target.dataset.key || ""); break;
    case "claim-daily": claimDaily(); break;
    case "claim-task": claimTask(target.dataset.id || ""); break;
    case "claim-achievement": claimAchievement(target.dataset.id || ""); break;
    case "rebirth": rebirth(); break;
    case "skin": selectSkin(target.dataset.id || ""); break;
    case "toggle-sound":
      state.sound = !state.sound;
      save(); render(); showToast(state.sound ? "Звук включён" : "Звук выключен"); break;
    case "export-save": exportSave(); break;
    case "reset-save": resetSave(); break;
    case "go-shop": currentPage = "shop"; render(); break;
    case "go-pets": currentPage = "pets"; render(); break;
    case "go-progress": currentPage = "progress"; render(); break;
  }
}

function resetDailyTasksIfNeeded(): void {
  const today = todayKey();
  if (state.taskDay !== today) {
    state.taskDay = today;
    state.taskProgress = { clicks: 0, earned: 0, eggs: 0 };
    state.claimedTasks = [];
    save();
  }
}

let previousTick = performance.now();
let lastPeriodicSave = previousTick;
let lastProgressRender = previousTick;
function gameTick(now: number): void {
  const delta = Math.min(0.5, Math.max(0, (now - previousTick) / 1000));
  previousTick = now;
  resetDailyTasksIfNeeded();
  const income = autoRate() * delta;
  if (income > 0) {
    addCoins(income);
    updateWallet();
  }
  if (currentPage === "progress" && now - lastProgressRender > 1000) {
    render();
    lastProgressRender = now;
  }
  state.playSeconds += delta;
  if (now - lastPeriodicSave > 5000) {
    save();
    lastPeriodicSave = now;
  }
  window.requestAnimationFrame(gameTick);
}

app.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  if (target.closest("#big-click")) {
    clickEffect();
    return;
  }
  const tab = target.closest<HTMLButtonElement>(".tab");
  if (tab?.dataset.page) {
    currentPage = tab.dataset.page as Page;
    render();
    return;
  }
  if (target.closest("#sound-toggle")) {
    state.sound = !state.sound;
    save();
    updateWallet();
    showToast(state.sound ? "Звук включён" : "Звук выключен");
    return;
  }
  const actionButton = target.closest<HTMLElement>("[data-action]");
  if (actionButton && !((actionButton as HTMLButtonElement).disabled)) handleAction(actionButton);
});

app.addEventListener("submit", (event) => {
  const form = event.target as HTMLElement;
  if (form.id === "promo-form") {
    event.preventDefault();
    redeemPromo();
  }
});

window.addEventListener("beforeunload", save);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") save();
});

class AmbientScene extends Phaser.Scene {
  create(): void {
    this.cameras.main.setBackgroundColor("rgba(0,0,0,0)");
    const addStar = (): void => {
      const x = Phaser.Math.Between(8, Math.max(10, this.scale.width - 8));
      const y = Phaser.Math.Between(this.scale.height * 0.15, this.scale.height * 0.9);
      const star = this.add.circle(x, y, Phaser.Math.Between(1, 2), 0xcdaaff, 0.38);
      this.tweens.add({
        targets: star, y: y - 28, alpha: 0, scale: 0.2,
        duration: Phaser.Math.Between(1300, 2300),
        onComplete: () => star.destroy()
      });
    };
    this.time.addEvent({ delay: 650, loop: true, callback: addStar });
    window.addEventListener("kolya-burst", (raw) => {
      const event = raw as CustomEvent<{ x: number; y: number }>;
      const x = event.detail?.x || this.scale.width / 2;
      const y = event.detail?.y || this.scale.height / 2;
      for (let i = 0; i < 9; i += 1) {
        const angle = Math.PI * 2 * i / 9;
        const dot = this.add.circle(x, y, Phaser.Math.Between(2, 4), i % 2 ? 0xf7c75d : 0xc78cff, 0.95);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(angle) * Phaser.Math.Between(35, 85),
          y: y + Math.sin(angle) * Phaser.Math.Between(35, 85),
          alpha: 0, scale: 0.1, duration: 420,
          onComplete: () => dot.destroy()
        });
      }
    });
  }
}

function startEffects(): void {
  try {
    new Phaser.Game({
      type: Phaser.CANVAS,
      parent: "fx-layer",
      width: window.innerWidth,
      height: window.innerHeight,
      transparent: true,
      backgroundColor: "rgba(0,0,0,0)",
      scene: [AmbientScene],
      scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
      render: { antialias: false, pixelArt: true, transparent: true, clearBeforeRender: true },
      banner: false
    });
  } catch {
    // Cosmetic effects may be unavailable on older devices; core gameplay does not depend on them.
  }
}

function startGame(): void {
  resetDailyTasksIfNeeded();
  render();
  startEffects();
  window.requestAnimationFrame(gameTick);
  if ("serviceWorker" in navigator && import.meta.env.PROD) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => undefined);
    });
  }
}

startGame();
