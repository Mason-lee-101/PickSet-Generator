const form = document.querySelector("#generatorForm");
const pinCountInput = document.querySelector("#pinCount");
const maxDepthInput = document.querySelector("#maxDepth");
const macsLimitInput = document.querySelector("#macsLimit");
const seedInput = document.querySelector("#seedInput");
const psychopathModeInput = document.querySelector("#psychopathMode");
const psychopathOptions = document.querySelector("#psychopathOptions");
const emptyChamberChanceInput = document.querySelector("#emptyChamberChance");
const emptyChamberChanceOutput = document.querySelector("#emptyChamberChanceOutput");
const advancedPinsInput = document.querySelector("#advancedPins");
const securityOptions = document.querySelector("#securityOptions");
const securityChanceInput = document.querySelector("#securityChance");
const securityChanceOutput = document.querySelector("#securityChanceOutput");
const customSecurityPinsInput = document.querySelector("#customSecurityPins");
const securityKeyPinsInput = document.querySelector("#securityKeyPins");
const keySecurityOptions = document.querySelector("#keySecurityOptions");
const keySecurityChanceInput = document.querySelector("#keySecurityChance");
const keySecurityChanceOutput = document.querySelector("#keySecurityChanceOutput");
const customKeySecurityPinsInput = document.querySelector("#customKeySecurityPins");
const pinVisual = document.querySelector("#pinVisual");
const setName = document.querySelector("#setName");
const seedLabel = document.querySelector("#seedLabel");
const themeToggle = document.querySelector("#themeToggle");

let currentSet = [];
let currentSeed = "";

const typeLabels = {
  standard: "Standard",
  spool: "Spool",
  serrated: "Serrated",
  "spool-serrated": "Spool-serrated",
  mushroom: "Mushroom",
  "double-mushroom": "Double mushroom",
  "t-pin": "T-pin",
  barrel: "Barrel",
  gin: "Gin",
  tree: "Tree",
  chess: "Chess"
};

const keyPinTypeLabels = {
  standard: "Standard",
  serrated: "Serrated",
  spool: "Spool",
  mushroom: "Mushroom"
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getTypeLabel(type) {
  return typeLabels[type] || type;
}

function getDriverClass(type) {
  return Object.prototype.hasOwnProperty.call(typeLabels, type) ? type : "custom";
}

function getKeyPinTypeLabel(type) {
  return keyPinTypeLabels[type] || type;
}

function getKeyPinClass(type) {
  return Object.prototype.hasOwnProperty.call(keyPinTypeLabels, type) ? type : "custom";
}

function hashSeed(seed) {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createSeededRandom(seed) {
  let state = hashSeed(seed) || 1;
  return function seededRandom() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function randomInteger(random, min, max) {
  return Math.floor(random() * (max - min + 1)) + min;
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}

function getSelectedSecurityTypes() {
  const selected = [...document.querySelectorAll("input[name='securityType']:checked")].map((input) => input.value);
  const custom = customSecurityPinsInput.value
    .split(",")
    .map((type) => type.trim())
    .filter(Boolean);
  const types = [...selected, ...custom];

  return types.length ? types : ["spool"];
}

function getSelectedKeySecurityTypes() {
  const selected = [...document.querySelectorAll("input[name='keySecurityType']:checked")].map((input) => input.value);
  const custom = customKeySecurityPinsInput.value
    .split(",")
    .map((type) => type.trim())
    .filter(Boolean);
  const types = [...selected, ...custom];

  return types.length ? types : ["serrated"];
}

function nextDepth(random, previousDepth, maxDepth, macsLimit) {
  const highestDepth = maxDepth - 1;
  if (previousDepth === null) return randomInteger(random, 0, highestDepth);

  const min = Math.max(0, previousDepth - macsLimit);
  const max = Math.min(highestDepth, previousDepth + macsLimit);
  return randomInteger(random, min, max);
}

function createLargeSeed() {
  const segments = [];

  for (let index = 0; index < 3; index += 1) {
    const buffer = new Uint32Array(1);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(buffer);
      segments.push(String(buffer[0] % 10000).padStart(4, "0"));
    } else {
      segments.push(String(Math.floor(Math.random() * 10000)).padStart(4, "0"));
    }
  }

  return segments.join("-");
}

function generateSet() {
  const pinCount = clampNumber(pinCountInput.value, 1, 8, 5);
  const maxDepth = clampNumber(maxDepthInput.value, 2, 10, 10);
  const macsLimit = clampNumber(macsLimitInput.value, 1, maxDepth - 1, 4);
  const psychopathMode = psychopathModeInput.checked;
  const emptyChamberChance = clampNumber(emptyChamberChanceInput.value, 0, 100, 20);
  const advancedPins = advancedPinsInput.checked;
  const securityChance = clampNumber(securityChanceInput.value, 0, 100, 45);
  const securityTypes = getSelectedSecurityTypes();
  const securityKeyPins = securityKeyPinsInput.checked;
  const keySecurityChance = clampNumber(keySecurityChanceInput.value, 0, 100, 35);
  const keySecurityTypes = getSelectedKeySecurityTypes();
  const typedSeed = seedInput.value.trim();
  const seed = typedSeed || createLargeSeed();
  const activeSecurityChance = advancedPins ? securityChance : 0;
  const activeSecurityTypes = advancedPins ? securityTypes : ["standard-only"];
  const activeKeySecurityChance = securityKeyPins ? keySecurityChance : 0;
  const activeKeySecurityTypes = securityKeyPins ? keySecurityTypes : ["standard-only"];
  const activeEmptyChamberChance = psychopathMode ? emptyChamberChance : 0;
  const random = createSeededRandom([
    seed,
    pinCount,
    maxDepth,
    macsLimit,
    psychopathMode,
    activeEmptyChamberChance,
    advancedPins,
    activeSecurityChance,
    activeSecurityTypes.join(","),
    securityKeyPins,
    activeKeySecurityChance,
    activeKeySecurityTypes.join(",")
  ].join("|"));

  pinCountInput.value = pinCount;
  maxDepthInput.value = maxDepth;
  macsLimitInput.value = macsLimit;
  seedInput.value = typedSeed;

  let previousDepth = null;
  currentSet = Array.from({ length: pinCount }, (_, index) => {
    const isEmpty = psychopathMode && random() * 100 < emptyChamberChance;
    if (isEmpty) {
      return {
        chamber: index + 1,
        empty: true,
        depth: null,
        keyPin: null,
        driver: "empty",
        keyPinType: "empty"
      };
    }

    const depth = nextDepth(random, previousDepth, maxDepth, macsLimit);
    previousDepth = depth;

    const isSecurity = advancedPins && random() * 100 < securityChance;
    const driver = isSecurity
      ? securityTypes[randomInteger(random, 0, securityTypes.length - 1)]
      : "standard";
    const isSecurityKey = securityKeyPins && random() * 100 < keySecurityChance;
    const keyPinType = isSecurityKey
      ? keySecurityTypes[randomInteger(random, 0, keySecurityTypes.length - 1)]
      : "standard";

    return {
      chamber: index + 1,
      depth,
      keyPin: maxDepth - 1 - depth,
      driver,
      keyPinType
    };
  });

  currentSeed = seed;
  renderSet(maxDepth);
}

function renderSet(maxDepth) {
  pinVisual.style.setProperty("--pin-count", currentSet.length);
  pinVisual.innerHTML = "";

  currentSet.forEach((pin) => {
    if (pin.empty) {
      const chamber = document.createElement("div");
      chamber.className = "chamber";
      chamber.innerHTML = `
        <div class="chamber-body">
          <span class="chamber-number">${pin.chamber}</span>
          <div class="empty-marker">Empty</div>
        </div>
        <div class="chamber-data">
          <div class="data-row">
            <span class="data-label">Chamber</span>
            <span class="data-value">${pin.chamber}</span>
          </div>
          <div class="data-row">
            <span class="data-label">Driver pin</span>
            <span class="type-badge">Empty</span>
          </div>
          <div class="data-row">
            <span class="data-label">Key pin</span>
            <span class="data-value">Empty</span>
          </div>
          <div class="data-row">
            <span class="data-label">Security key pin</span>
            <span class="type-badge">Empty</span>
          </div>
        </div>
      `;
      pinVisual.appendChild(chamber);
      return;
    }

    const keyHeight = 34 + pin.keyPin * 10;
    const driverHeight = 96;
    const driverLabel = getTypeLabel(pin.driver);
    const driverClass = getDriverClass(pin.driver);
    const keyPinTypeLabel = getKeyPinTypeLabel(pin.keyPinType);
    const keyPinClass = getKeyPinClass(pin.keyPinType);

    const chamber = document.createElement("div");
    chamber.className = "chamber";
    chamber.innerHTML = `
      <div class="chamber-body">
        <span class="chamber-number">${pin.chamber}</span>
        <div class="pin-stack" style="--key-height: ${keyHeight}px; --driver-height: ${driverHeight}px">
          <div class="driver-pin ${driverClass}" title="${escapeHtml(driverLabel)} driver"></div>
          <div class="key-pin ${keyPinClass}" title="Key pin ${pin.keyPin} - ${escapeHtml(keyPinTypeLabel)}"></div>
        </div>
      </div>
      <div class="chamber-data">
        <div class="data-row">
          <span class="data-label">Chamber</span>
          <span class="data-value">${pin.chamber}</span>
        </div>
        <div class="data-row">
          <span class="data-label">Driver pin</span>
          <span class="type-badge">${escapeHtml(driverLabel)}</span>
        </div>
        <div class="data-row">
          <span class="data-label">Key pin</span>
          <span class="data-value">${pin.keyPin}</span>
        </div>
        <div class="data-row">
          <span class="data-label">Security key pin</span>
          <span class="type-badge">${escapeHtml(keyPinTypeLabel)}</span>
        </div>
      </div>
    `;
    pinVisual.appendChild(chamber);
  });

  const bitting = currentSet.map((pin) => pin.empty ? "X" : pin.keyPin).join("-");
  setName.textContent = `Bitting ${bitting}`;
  seedLabel.textContent = `Seed ${currentSeed}`;
}

function updateAdvancedState() {
  psychopathOptions.classList.toggle("is-active", psychopathModeInput.checked);
  psychopathOptions.setAttribute("aria-disabled", String(!psychopathModeInput.checked));
  securityOptions.classList.toggle("is-active", advancedPinsInput.checked);
  securityOptions.setAttribute("aria-disabled", String(!advancedPinsInput.checked));
  keySecurityOptions.classList.toggle("is-active", securityKeyPinsInput.checked);
  keySecurityOptions.setAttribute("aria-disabled", String(!securityKeyPinsInput.checked));
}

function updateChanceOutput() {
  emptyChamberChanceOutput.textContent = `${emptyChamberChanceInput.value}%`;
  securityChanceOutput.textContent = `${securityChanceInput.value}%`;
  keySecurityChanceOutput.textContent = `${keySecurityChanceInput.value}%`;
}

function setTheme(isDark) {
  document.documentElement.classList.toggle("dark", isDark);
  localStorage.setItem("pickset-theme", isDark ? "dark" : "light");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  generateSet();
});

psychopathModeInput.addEventListener("change", () => {
  updateAdvancedState();
  generateSet();
});
emptyChamberChanceInput.addEventListener("input", updateChanceOutput);
emptyChamberChanceInput.addEventListener("change", generateSet);

advancedPinsInput.addEventListener("change", () => {
  updateAdvancedState();
  generateSet();
});

securityChanceInput.addEventListener("input", updateChanceOutput);
securityChanceInput.addEventListener("change", generateSet);
securityKeyPinsInput.addEventListener("change", () => {
  updateAdvancedState();
  generateSet();
});
keySecurityChanceInput.addEventListener("input", updateChanceOutput);
keySecurityChanceInput.addEventListener("change", generateSet);
customSecurityPinsInput.addEventListener("change", generateSet);
customKeySecurityPinsInput.addEventListener("change", generateSet);

document.querySelectorAll("input[name='securityType']").forEach((input) => {
  input.addEventListener("change", generateSet);
});

document.querySelectorAll("input[name='keySecurityType']").forEach((input) => {
  input.addEventListener("change", generateSet);
});

themeToggle.addEventListener("click", () => {
  setTheme(!document.documentElement.classList.contains("dark"));
});

const storedTheme = localStorage.getItem("pickset-theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
setTheme(storedTheme ? storedTheme === "dark" : prefersDark);
updateAdvancedState();
updateChanceOutput();
generateSet();
