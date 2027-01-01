"use strict";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const byId = id => document.getElementById(id);
const party = byId("party");
const card = party.querySelector(".party-card");
const sceneNames = ["welcome", "gift", "cake", "cards", "finale"];
const actionGroups = document.querySelectorAll("[data-actions]");
const progress = [...document.querySelectorAll(".progress li")];
const teddy = byId("teddy");
const note = byId("note");
const secretEnvelope = byId("secret-envelope");
const envelopes = [...document.querySelectorAll(".envelope")];
const standardEnvelopes = envelopes.filter(envelope => envelope !== secretEnvelope);
const cardsMessage = byId("cards-message");
const initialCardsMessage = cardsMessage.textContent;
const soundButton = byId("sound");
const start = byId("start");
const coverEnvelope = byId("cover-envelope");
const pictureGift = byId("picture-gift");
const unwrapButton = byId("unwrap");
const stage = byId("illustration");
const blow = byId("blow");
const seeCards = byId("see-cards");
const cakeMessage = byId("cake-message");
const initialCakeMessage = cakeMessage.textContent;

const audio = {
  gift: new Audio("audio/gift-open.wav"),
  pop: new Audio("audio/firework.wav"),
  birthday: new Audio("audio/welcome.wav"),
};
audio.gift.volume = 0.38;
audio.pop.volume = 0.25;
audio.birthday.volume = 0.6;

// Music-box rendering of The Everyday Song Book, no. 16 (1922).
// https://commons.wikimedia.org/wiki/File:The_Everyday_Song_Book_-_1922_-_Good_Morning.png
const backgroundMusic = new Audio("audio/happy-birthday.wav");
backgroundMusic.loop = true;
backgroundMusic.volume = 0.42;

const wishes = {
  joy: {
    color: "pink",
    symbol: "♥",
    title: "A little joy",
    message: "May today bring the kind of laughter that makes your cheeks hurt, and cake so good you go back for seconds.",
  },
  wish: {
    color: "lilac",
    symbol: "✦",
    title: "A big wish",
    message: "May you get a little closer to the thing you’ve been hoping for, and find plenty of reasons to celebrate along the way.",
  },
  hug: {
    color: "peach",
    symbol: "♥",
    title: "A bear hug",
    message: "Here’s a big, soft Teddy hug for today, and an extra one to save for whenever you need it.",
  },
  secret: {
    color: "golden",
    symbol: "✦",
    title: "One last note",
    message: "Sakshi, I made this little card to give you one more reason to smile today. I hope the year ahead brings you more moments that make you think, ‘I wish I could save this one.’",
  },
};

let scene = "welcome";
let soundOn = true;
let danceTimer;
let activeEnvelope;

const confetti = byId("confetti");
const context = confetti.getContext("2d");
const paperColors = ["#e05e88", "#ffabbd", "#ffd179", "#b385d5", "#fff3cf", "#a83e6c"];
let particles = [];
let frame = 0;

function playSound(clip) {
  if (!soundOn) return;
  clip.currentTime = 0;
  clip.play().catch(() => {});
}

function stopSound() {
  Object.values(audio).forEach(clip => clip.pause());
}

function startBackgroundMusic() {
  if (soundOn && backgroundMusic.paused) {
    backgroundMusic.play().catch(() => {});
  }
}

function drawParticles(time) {
  const width = confetti.clientWidth;
  const height = confetti.clientHeight;
  const scale = Math.min(window.devicePixelRatio || 1, width <= 480 ? 1.5 : 2);
  const pixelWidth = Math.round(width * scale);
  const pixelHeight = Math.round(height * scale);
  if (confetti.width !== pixelWidth || confetti.height !== pixelHeight) {
    confetti.width = pixelWidth;
    confetti.height = pixelHeight;
  }
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.clearRect(0, 0, width, height);
  particles = particles.filter(piece => time < piece.start + piece.life && !reduceMotion.matches);

  for (const piece of particles) {
    const age = (time - piece.start) / 1000;
    if (age < 0) continue;
    const fraction = age * 1000 / piece.life;
    const drift = (1 - Math.exp(-age * 1.8)) / 1.8;
    const x = piece.x + piece.vx * drift + Math.sin(age * 5 + piece.angle) * age * 7;
    const y = piece.y + piece.vy * drift + piece.gravity * age * age;

    context.save();
    context.translate(x, y);
    context.rotate(piece.angle + age * piece.spin);
    context.globalAlpha = Math.min(1, (1 - fraction) * 3);
    context.fillStyle = piece.color;
    const size = piece.size;

    if (piece.shape === "heart") {
      context.beginPath();
      context.moveTo(0, size * .57);
      context.bezierCurveTo(-size * 1.45, -size * .4, -size * .56, -size * 1.22, 0, -size * .54);
      context.bezierCurveTo(size * .56, -size * 1.22, size * 1.45, -size * .4, 0, size * .57);
      context.fill();
    } else if (piece.shape === "spark") {
      context.beginPath();
      context.moveTo(0, -size);
      context.quadraticCurveTo(size * .15, -size * .15, size, 0);
      context.quadraticCurveTo(size * .15, size * .15, 0, size);
      context.quadraticCurveTo(-size * .15, size * .15, -size, 0);
      context.quadraticCurveTo(-size * .15, -size * .15, 0, -size);
      context.fill();
    } else {
      context.fillRect(-size * .42, -size * .7, size * (.28 + Math.abs(Math.cos(age * 7)) * .6), size * 1.4);
    }
    context.restore();
  }

  frame = particles.length ? requestAnimationFrame(drawParticles) : 0;
}

function scatter(anchor, type = "paper", { x = .5, y = .5, delay = 0 } = {}) {
  if (reduceMotion.matches || !context) return;
  const area = anchor.getBoundingClientRect();
  const originX = Math.min(confetti.clientWidth - 12, Math.max(12, area.left + area.width * x));
  const originY = Math.min(confetti.clientHeight - 12, Math.max(12, area.top + area.height * y));
  const startTime = performance.now() + delay;
  const width = confetti.clientWidth;
  const count = Math.round((type === "paper" ? 46 : 19) * (width <= 480 ? .78 : 1));
  const spread = Math.min(1, width / 630);
  for (let index = 0; index < count; index++) {
    const angle = type === "spark" ? index / count * Math.PI * 2 : -Math.PI / 2 + (Math.random() - .5) * 2.7;
    const speed = (90 + Math.random() * 460) * spread;
    particles.push({
      x: originX, y: originY,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      gravity: type === "spark" ? 55 : 116,
      angle: Math.random() * Math.PI,
      spin: (Math.random() - .5) * 7,
      size: 3 + Math.random() * 7,
      shape: type === "heart" ? (index % 3 ? "heart" : "spark") : (type === "spark" || index % 5 === 0 ? "spark" : "paper"),
      color: paperColors[index % paperColors.length],
      start: startTime + Math.random() * 130,
      life: (type === "spark" ? 680 : 1300) + Math.random() * 780,
    });
  }
  if (!frame) frame = requestAnimationFrame(drawParticles);
}

function sequence(name, duration, complete) {
  if (party.dataset.sequence) return;
  if (reduceMotion.matches) {
    complete();
    return;
  }
  party.dataset.sequence = name;
  window.setTimeout(() => {
    delete party.dataset.sequence;
    complete();
  }, duration);
}

function dance() {
  if (party.dataset.sequence) return;
  clearTimeout(danceTimer);
  teddy.classList.add("is-dancing");
  byId("teddy-caption").textContent = "Happy Birthday, Sakshi! ♥";
  scatter(teddy, "heart", { y: .43 });
  danceTimer = setTimeout(() => {
    teddy.classList.remove("is-dancing");
    byId("teddy-caption").textContent = "Tap Teddy to dance";
  }, 2950);
}

function show(next) {
  clearTimeout(danceTimer);
  teddy.classList.remove("is-dancing");
  scene = next;
  party.dataset.scene = next;
  sceneNames.forEach((name, index) => {
    byId(name).hidden = name !== next;
    progress[index].classList.toggle("is-past", index < sceneNames.indexOf(next));
    if (name === next) progress[index].setAttribute("aria-current", "step");
    else progress[index].removeAttribute("aria-current");
  });
  for (const group of actionGroups) group.hidden = group.dataset.actions !== next;

  coverEnvelope.hidden = next !== "welcome";
  byId("teddy-display").hidden = next !== "gift" && next !== "finale";
  pictureGift.hidden = next !== "gift";
  byId("cake-display").hidden = next !== "cake";
  byId("envelopes").hidden = next !== "cards";
  byId("teddy-caption").textContent = "Tap Teddy to dance";
  byId(next).focus({ preventScroll: true });
  if (card.getBoundingClientRect().top < 0) {
    card.scrollIntoView({ block: "start", behavior: reduceMotion.matches ? "auto" : "smooth" });
  }
  if (next === "gift") {
    teddy.classList.add("is-dancing");
    danceTimer = setTimeout(() => teddy.classList.remove("is-dancing"), 2650);
  }
}

function unwrap() {
  if (scene !== "gift" || party.dataset.sequence) return;
  playSound(audio.gift);
  scatter(pictureGift, "paper", { y: .38, delay: 230 });
  sequence("unwrap", 840, () => {
    show("cake");
    scatter(stage, "spark", { y: .44, delay: 230 });
  });
}

function finaleBursts() {
  scatter(stage, "paper", { y: .8 });
  scatter(stage, "spark", { x: .19, y: .25, delay: 150 });
  scatter(stage, "spark", { x: .81, y: .22, delay: 340 });
  scatter(stage, "heart", { y: .51, delay: 460 });
}

function finish() {
  show("finale");
  playSound(audio.birthday);
  finaleBursts();
}

function reset() {
  stopSound();
  particles = [];
  byId("cake-display").classList.remove("candles-out");
  byId("cake-display").setAttribute("aria-label", "Pink birthday cake with three lit candles");
  cakeMessage.textContent = initialCakeMessage;
  blow.hidden = false;
  seeCards.hidden = true;
  envelopes.forEach(envelope => envelope.classList.remove("is-opened"));
  secretEnvelope.hidden = true;
  cardsMessage.textContent = initialCardsMessage;
  show("welcome");
}

function openCard() {
  if (scene !== "welcome" || party.dataset.sequence) return;
  playSound(audio.birthday);
  scatter(coverEnvelope, "spark", { y: .58, delay: 160 });
  sequence("open", 1050, () => show("gift"));
}

start.addEventListener("click", openCard);
coverEnvelope.addEventListener("click", openCard);
unwrapButton.addEventListener("click", unwrap);
pictureGift.addEventListener("click", unwrap);
teddy.addEventListener("click", dance);

blow.addEventListener("click", () => {
  byId("cake-display").classList.add("candles-out");
  byId("cake-display").setAttribute("aria-label", "Pink birthday cake with the candles blown out");
  cakeMessage.textContent = "Wish made, Sakshi! Your birthday notes are waiting.";
  blow.hidden = true;
  seeCards.hidden = false;
  seeCards.focus({ preventScroll: true });
  playSound(audio.pop);
  scatter(byId("cake-display"), "spark", { y: .23 });
});
seeCards.addEventListener("click", () => show("cards"));

envelopes.forEach(envelope => {
  envelope.addEventListener("click", () => {
    if (envelope.hidden || party.dataset.sequence || activeEnvelope) return;
    const wish = wishes[envelope.dataset.card];
    envelope.classList.add("is-lifting");
    activeEnvelope = envelope;
    note.className = "note-dialog " + wish.color;
    byId("note-symbol").textContent = wish.symbol;
    byId("note-title").textContent = wish.title;
    byId("note-message").textContent = wish.message;
    sequence("note", 410, () => {
      envelope.classList.remove("is-lifting");
      note.showModal();
    });
  });
});
note.addEventListener("close", () => {
  const closedEnvelope = activeEnvelope;
  activeEnvelope = undefined;
  if (!closedEnvelope) return;

  closedEnvelope.classList.add("is-opened");
  if (secretEnvelope.hidden && standardEnvelopes.every(envelope => envelope.classList.contains("is-opened"))) {
    secretEnvelope.hidden = false;
    cardsMessage.textContent = "One last envelope, just for you, Sakshi.";
    secretEnvelope.focus({ preventScroll: true });
    scatter(secretEnvelope, "spark", { delay: 180 });
  } else {
    closedEnvelope.focus({ preventScroll: true });
  }
});

byId("finish").addEventListener("click", finish);
byId("celebrate").addEventListener("click", () => {
  playSound(audio.birthday);
  finaleBursts();
});
byId("replay").addEventListener("click", reset);

function updateSoundButton() {
  soundButton.setAttribute("aria-pressed", String(soundOn));
  byId("sound-label").textContent = soundOn ? "Sound on" : "Sound off";
}

soundButton.addEventListener("click", () => {
  soundOn = !soundOn;
  updateSoundButton();
  if (soundOn) {
    startBackgroundMusic();
    if (scene === "finale") playSound(audio.birthday);
  } else {
    backgroundMusic.pause();
    stopSound();
  }
});

// If autoplay is blocked, the first tap can start the same player.
document.addEventListener("click", startBackgroundMusic);
startBackgroundMusic();
