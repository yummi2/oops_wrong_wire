"use strict";

const frames = [...document.querySelectorAll("#intro .cover img")];
const backgroundMusic = document.querySelector("#background-music");
const buttonSound = document.querySelector("#button-sound");
const cableSound = document.querySelector("#cable-sound");
const footstepSound = document.querySelector("#footstep-sound");
const roomSounds = {
  3: document.querySelector("#living-music-sound"),
  4: document.querySelector("#coffee-machine-sound"),
  5: document.querySelector("#washing-machine-sound"),
  6: document.querySelector("#tv-sound"),
};
const roomReactions = {
  3: document.querySelector("#music-reaction-sound"),
  4: document.querySelector("#coffee-reaction-sound"),
  5: document.querySelector("#washer-reaction-sound"),
  6: document.querySelector("#tv-reaction-sound"),
};
const lightSwitchSound = document.querySelector("#light-switch-sound");
const screamSound = document.querySelector("#scream-sound");
const endingSound = document.querySelector("#ending-sound");
const laughSound = document.querySelector("#laugh-sound");
const soundEffects = [
  buttonSound, cableSound, footstepSound,
  lightSwitchSound, screamSound, endingSound, laughSound, ...Object.values(roomSounds),
  ...Object.values(roomReactions),
];
for (const sound of soundEffects) sound.muted = backgroundMusic.muted;
const normalMusicVolume = 0.30;
backgroundMusic.volume = normalMusicVolume;
buttonSound.volume = 0.5;
endingSound.volume = 0.55;
roomSounds[4].volume = 0.45;
roomSounds[5].volume = 0.5;
const soundToggle = document.querySelector("#sound-toggle");
const intro = document.querySelector("#intro");
const menu = document.querySelector("#menu");
const start = document.querySelector("#start");
const bedroomIntro = document.querySelector("#bedroom-intro");
const bedroomInstructions = document.querySelector("#bedroom-instructions");
const play = document.querySelector("#play");
const room = document.querySelector("#room");
const cellarBackground = document.querySelector("#cellar-background");
const cellarResting = document.querySelector("#cellar-resting");
const cellarCharacter = document.querySelector("#cellar-character");
const walkFrames = [1, 3].map((frameNumber) => {
  const image = new Image();
  image.src = `assets/figur_bewegt_${frameNumber}.png`;
  return image;
});
const wiring = document.querySelector("#wiring");
const wireBoard = document.querySelector("#wire-board");
const wireConfirm = document.querySelector("#wire-confirm");
const startingCombination = document.querySelector("#starting-combination");
const startingArt = document.querySelector("#starting-art");
const shock = document.querySelector("#shock");
const shockArt = document.querySelector("#shock-art");
const wireResult = document.querySelector("#wire-result");
const wireOk = document.querySelector("#wire-ok");
const resultArt = {
  3: document.querySelector("#result-art-3"),
  4: document.querySelector("#result-art-4"),
  5: document.querySelector("#result-art-5"),
  6: document.querySelector("#result-art-6"),
};
const lightOnArt = document.querySelector("#light-on-art");
const ending = document.querySelector("#ending");
const endArt = document.querySelector("#end-art");
const replay = document.querySelector("#replay");
const livingStage = document.querySelector("#living-stage");
const livingBackground = document.querySelector("#living-background");
const livingResting = document.querySelector("#living-resting");
const livingCharacter = document.querySelector("#living-character");
const layeredRooms = {
  3: {
    name: "Büro",
    preview: "assets/Bürozimmer/Bürozimmer_mit_figur.png",
    background: "assets/Bürozimmer/Bürozimmer_ohne.png",
    resting: "assets/Bürozimmer/Bürozimmer_mit_figur.png",
    origin: { x: 730, y: 467 },
    facing: -1,
    boxX: 207,
    shock: "assets/Bürozimmer/stromschlag_Bürozimmer.png",
  },
  4: {
    name: "Küche",
    preview: "assets/Küche/Küche_1.png",
    background: "assets/Küche/küche_ohne_figur.png",
    resting: "assets/Küche/küche_mit_figur.png",
    origin: { x: 713, y: 456 },
    facing: -1,
    boxX: 115,
    shock: "assets/Küche/stromschlag_Küche.png",
  },
  5: {
    name: "Badezimmer",
    preview: "assets/Badezimmer/Badezimmer1.png",
    background: "assets/Badezimmer/Badezimmer_ohne_figur.png",
    resting: "assets/Badezimmer/Badezimmer_mit_figur.png",
    origin: { x: 730, y: 480 },
    facing: -1,
    boxX: 191,
    shock: "assets/Badezimmer/stromschlag_badezimmer.png",
  },
  6: {
    name: "Wohnzimmer",
    preview: "assets/Wohnzimmer/tv/tv_on1.png",
    background: "assets/Wohnzimmer/tv/tv_on_ohne_figur.png",
    resting: "assets/Wohnzimmer/tv/tv_on_mit_figur.png",
    origin: { x: 73, y: 438 },
    boxX: 680,
    shock: "assets/Wohnzimmer/tv/stromschlag_tv.png",
  },
  8: {
    name: "Schlafzimmer",
    background: "assets/Schlafzimmer/Schlafzimmer_licht_off_ohne_figur.png",
    resting: "assets/Schlafzimmer/Schlafzimmer_licht_off_mit_figur.png",
    origin: { x: 89, y: 456 },
    boxX: 700,
    shock: "assets/Schlafzimmer/stromschlag_schlafzimmer.png",
  },
};
let firstChoice = true;
const wireView = document.querySelector("#wire-lines").getContext("2d");
let current = 0;
let musicActive = true;
let footstepsActive = false;
let activeRoomSound;
let roomReactionTimer;

function canPlayBackgroundMusic() {
  return musicActive && shock.hidden && !activeRoomSound && !backgroundMusic.muted;
}

function playBackgroundMusic() {
  if (canPlayBackgroundMusic() && backgroundMusic.paused) {
    backgroundMusic.play().catch(() => {
      // A browser may require a click or key press before allowing audio.
    });
  }
}

function startMusicOnInteraction(event) {
  if (!soundToggle.contains(event.target)) {
    playBackgroundMusic();
    playRoomSound();
  }
}

document.addEventListener("click", startMusicOnInteraction);
document.addEventListener("keydown", startMusicOnInteraction);
document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const isPort = wireBoard.contains(button) && button !== wireConfirm;
  playEffect(isPort ? cableSound : buttonSound);
});

function playEffect(sound) {
  if (sound.muted) return;
  sound.currentTime = 0;
  sound.play().catch(() => {
    // Keep the game available if playback fails.
  });
}

function playRoomSound() {
  if (activeRoomSound?.paused) playEffect(activeRoomSound);
}

function setRoomAudio(asset) {
  activeRoomSound?.pause();
  activeRoomSound = roomSounds[asset];
  if (activeRoomSound) backgroundMusic.pause();
  else playBackgroundMusic();
  playRoomSound();
}

function updateFootsteps(moving) {
  const audible = moving && !footstepSound.muted;
  if (audible === footstepsActive) return;
  footstepsActive = audible;
  if (audible) playEffect(footstepSound);
  else footstepSound.pause();
}

soundToggle.addEventListener("click", () => {
  if (canPlayBackgroundMusic() && backgroundMusic.paused) {
    playBackgroundMusic();
    return;
  }
  backgroundMusic.muted = !backgroundMusic.muted;
  for (const sound of soundEffects) sound.muted = backgroundMusic.muted;
  soundToggle.setAttribute("aria-pressed", String(backgroundMusic.muted));
  soundToggle.firstElementChild.textContent = backgroundMusic.muted ? "🔇" : "🔊";
  playBackgroundMusic();
  playRoomSound();
});
playBackgroundMusic();

function advanceIntro() {
  const lastFrame = current === frames.length - 1;
  setTimeout(() => {
    if (lastFrame) {
      intro.hidden = true;
      menu.hidden = false;
      return;
    }
    frames[current].hidden = true;
    frames[++current].hidden = false;
    advanceIntro();
  }, lastFrame ? 1_000 : 2_000);
}

advanceIntro();

const origin = { x: 184, y: 360 };
const position = { ...origin };
const keys = new Set();
const arrows = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
let facing = 1;
let wiringRoom;
let resultAsset;
const livingPosition = { x: 0, y: 0 };
let livingFacing = 1;

const topPorts = [[264, 226], [387, 227], [512, 226]];
const bottomPorts = [[260, 354], [386, 354], [512, 352]];
const wireColors = ["#ad3439", "#265baa", "#21764f"];
const combinations = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const resultAssets = new Map();
let remainingResults = shuffle([0, 3, 4, 5, 6]);
let connections = topPorts.map(() => null);
let selectedPort = null;

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

function boardButton(label, [x, y], width, height, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "wire-hit";
  button.textContent = label;
  button.style.setProperty("--x", `${x / 8}%`);
  button.style.setProperty("--y", `${y / 4.96}%`);
  button.style.setProperty("--w", `${width / 8}%`);
  button.style.setProperty("--h", `${height / 4.96}%`);
  button.addEventListener("click", onClick);
  wireBoard.insertBefore(button, wireConfirm);
  return button;
}

const portButtons = [...topPorts, ...bottomPorts].map((point, index) =>
  boardButton(
    `${index < topPorts.length ? "Oberer" : "Unterer"} Kreis ${index % topPorts.length + 1}`,
    point,
    48,
    48,
    () => selectPort(index),
  ),
);

function selectPort(index) {
  if (wireConfirm.disabled || wiring.hidden) return;
  if (selectedPort === null || selectedPort === index) {
    selectedPort = selectedPort === null ? index : null;
    drawConnections();
    return;
  }
  const first = selectedPort;
  selectedPort = null;
  if ((first < topPorts.length) === (index < topPorts.length)) {
    showShock();
    return;
  }
  const top = Math.min(first, index);
  const bottom = Math.max(first, index) - topPorts.length;
  if (connections[top] === bottom) {
    connections[top] = null;
  } else if (connections[top] !== null || connections.includes(bottom)) {
    showShock();
    return;
  } else {
    connections[top] = bottom;
  }
  drawConnections();
}

async function showShock() {
  wireConfirm.disabled = true;
  drawConnections();
  try {
    shockArt.src = layeredRooms[wiringRoom]?.shock ?? "assets/Keller/stromschlag_kelller.png";
    await shockArt.decode();
    wiring.hidden = true;
    shock.hidden = false;
    backgroundMusic.pause();
    shock.focus();
    playEffect(screamSound);
    playEffect(cableSound);
    setTimeout(() => {
      shock.hidden = true;
      screamSound.pause();
      cableSound.pause();
      openWiring();
      playBackgroundMusic();
    }, 3_000);
  } catch (error) {
    console.error("Das Stromschlagbild konnte nicht geladen werden.", error);
  } finally {
    wireConfirm.disabled = false;
  }
}

function showStartingCombination() {
  wireConfirm.disabled = true;
  wiring.hidden = true;
  startingCombination.hidden = false;
  startingCombination.focus();
  setTimeout(() => {
    startingCombination.hidden = true;
    wireConfirm.disabled = false;
    connections = topPorts.map(() => null);
    selectedPort = null;
    openWiring();
  }, 3_000);
}

function drawConnections() {
  const activeCombination = combinations.findIndex((combination) =>
    combination.every((target, index) => target === connections[index]),
  );
  wireView.clearRect(0, 0, 800, 496);
  wireView.lineCap = "round";
  portButtons.forEach((button, index) => {
    button.setAttribute("aria-pressed", String(index === selectedPort));
  });
  connections.forEach((target, index) => {
    if (target === null) return;
    const [x1, y1] = topPorts[index];
    const [x2, y2] = bottomPorts[target];
    wireView.beginPath();
    wireView.moveTo(x1, y1);
    if (activeCombination === 0) {
      wireView.lineTo(x2, y2);
    } else {
      wireView.bezierCurveTo(x1, y1 + 52, x2, y2 - 52, x2, y2);
    }
    wireView.strokeStyle = "#2b2020";
    wireView.lineWidth = 10;
    wireView.stroke();
    wireView.strokeStyle = wireColors[index];
    wireView.lineWidth = 6;
    wireView.stroke();
  });
}

wireConfirm.addEventListener("click", async () => {
  if (wireConfirm.disabled || connections.includes(null)) return;
  const resultIndex = combinations.findIndex((combination) =>
    combination.every((target, index) => target === connections[index]),
  );
  if (resultIndex === -1) return;
  const nextAsset = resultAssets.get(resultIndex) ?? (remainingResults.at(-1) ?? 7);
  const finalChoice = nextAsset === 7;
  const nextImage = resultArt[nextAsset] ?? (finalChoice ? lightOnArt : startingArt);
  const layered = layeredRooms[nextAsset];
  const showInfo = Boolean(layered?.preview && firstChoice);
  wireConfirm.disabled = true;
  try {
    if (layered?.preview && !showInfo) {
      nextImage.src = layered.preview;
      nextImage.alt = `${layered.name}. Bewege die Figur mit den Pfeiltasten zum Kabelkasten.`;
    }
    await nextImage.decode();
  } catch (error) {
    console.error("Das Ergebnisbild konnte nicht geladen werden.", error);
    wireConfirm.focus();
    return;
  } finally {
    wireConfirm.disabled = false;
  }
  if (!finalChoice && !resultAssets.has(resultIndex)) remainingResults.pop();
  resultAssets.set(resultIndex, nextAsset);
  if (nextAsset === 0) {
    showStartingCombination();
    return;
  }
  if (showInfo) firstChoice = false;
  resultAsset = nextAsset;
  lightOnArt.hidden = true;
  for (const [asset, image] of Object.entries(resultArt)) {
    image.hidden = Number(asset) !== resultAsset;
  }
  wiring.hidden = true;
  wireOk.hidden = !showInfo;
  wireResult.dataset.room = resultAsset;
  wireResult.hidden = false;
  setRoomAudio(resultAsset);
  if (finalChoice) {
    showLightOn();
    return;
  }
  const reaction = roomReactions[resultAsset];
  if (reaction) roomReactionTimer = setTimeout(() => playEffect(reaction), 2_500);
  wireResult.focus();
});

function resumeRoom() {
  setRoomAudio();
  play.hidden = false;
  keys.clear();
  room.focus();
}

function returnToCellar() {
  clearTimeout(roomReactionTimer);
  roomReactions[resultAsset]?.pause();
  Object.assign(position, origin);
  facing = 1;
  resumeRoom();
}

async function activateResultRoom() {
  if (wireOk.disabled) return;
  wireOk.disabled = true;
  try {
    const layered = layeredRooms[resultAsset];
    livingBackground.src = layered.background;
    livingResting.src = layered.resting;
    await Promise.all([livingBackground.decode(), livingResting.decode()]);
    livingStage.dataset.room = resultAsset;
    const bedroom = resultAsset === 8;
    livingStage.setAttribute("aria-label", `${layered.name}. Bewege dich mit den Pfeiltasten zum Kabelkasten.`);
    Object.assign(livingPosition, layered.origin);
    livingFacing = layered.facing ?? 1;
    drawRoomCharacter(livingResting, livingCharacter, livingPosition, layered.origin, livingFacing, 800, 496, livingFacing);
    if (bedroom) {
      menu.hidden = true;
      wireResult.hidden = false;
    } else {
      resultArt[resultAsset].hidden = true;
    }
    wireOk.hidden = true;
    livingStage.hidden = false;
    livingStage.focus();
    return true;
  } catch (error) {
    console.error("Das Bewegungsbild konnte nicht geladen werden.", error);
  } finally {
    wireOk.disabled = false;
  }
}

wireOk.addEventListener("click", activateResultRoom);
wireResult.addEventListener("keydown", (event) => {
  if (!wireOk.hidden || !livingStage.hidden || !lightOnArt.hidden || !arrows.includes(event.key)) return;
  event.preventDefault();
  keys.add(event.key);
  activateResultRoom();
});

function openWiring() {
  keys.clear();
  play.hidden = true;
  wiring.hidden = false;
  drawConnections();
  portButtons[0].focus();
}

function enterWiring(roomAsset) {
  wiringRoom = roomAsset;
  livingStage.hidden = true;
  wireResult.hidden = true;
  clearTimeout(roomReactionTimer);
  roomReactions[roomAsset]?.pause();
  setRoomAudio();
  updateFootsteps(false);
  connections = topPorts.map(() => null);
  selectedPort = null;
  openWiring();
}

function showLightOn() {
  keys.clear();
  playEffect(lightSwitchSound);
  livingStage.hidden = true;
  lightOnArt.hidden = false;
  musicActive = false;
  backgroundMusic.pause();
  if (lightSwitchSound.paused || lightSwitchSound.ended) playEffect(endingSound);
  wireResult.focus();
  setTimeout(showEnding, 4_000);
}

lightSwitchSound.addEventListener("ended", () => {
  if (!lightOnArt.hidden) playEffect(endingSound);
});

async function showEnding() {
  try {
    await endArt.decode();
    wireResult.hidden = true;
    lightOnArt.hidden = true;
    ending.hidden = false;
    playEffect(laughSound);
    replay.focus();
  } catch (error) {
    console.error("Das Endbild konnte nicht geladen werden.", error);
  }
}

replay.addEventListener("click", () => {
  laughSound.pause();
  endingSound.pause();
  endingSound.currentTime = 0;
  ending.hidden = true;
  backgroundMusic.currentTime = 0;
  musicActive = true;
  playBackgroundMusic();
  resultAssets.clear();
  remainingResults = shuffle([0, 3, 4, 5, 6]);
  connections = topPorts.map(() => null);
  selectedPort = null;
  returnToCellar();
});

function drawLivingRoom(dx, dy, speed, time) {
  const layered = layeredRooms[resultAsset];
  const minY = layered.origin.y - 19;
  const maxY = Math.min(490, layered.origin.y + 16);
  const previousX = livingPosition.x;
  livingPosition.x = Math.max(73, Math.min(730, livingPosition.x + dx * speed));
  livingPosition.y = Math.max(minY, Math.min(maxY, livingPosition.y + dy * speed));
  if (dx) livingFacing = dx;

  const walking = livingPosition.x !== previousX;
  if (walking && Math.abs(livingPosition.x - layered.boxX) <= 12) {
    enterWiring(resultAsset);
    return;
  }

  updateFootsteps(walking);
  drawRoomCharacter(livingResting, livingCharacter, livingPosition, layered.origin, livingFacing, 800, 496, layered.facing, walking ? time : undefined);
}

function drawRoomCharacter(resting, character, position, origin, facing, width, height, initialFacing = 1, walkTime) {
  const atStart = position.x === origin.x && position.y === origin.y && facing === initialFacing;
  resting.hidden = !atStart;
  character.hidden = atStart;
  if (atStart) return;
  character.style.left = `${position.x / width * 100}%`;
  character.style.top = `${position.y / height * 100}%`;
  character.style.setProperty("--facing", facing);
  if (walkTime !== undefined) {
    const sprite = character.querySelector("img");
    const frame = walkFrames[Math.floor(walkTime / 110) % walkFrames.length];
    if (sprite.src !== frame.src) sprite.src = frame.src;
  }
}

function animate() {
  let previous;
  function frame(time) {
    const step = previous === undefined ? 0 : Math.min(time - previous, 40) * 0.12;
    previous = time;
    requestAnimationFrame(frame);
    const dx = Number(keys.has("ArrowRight")) - Number(keys.has("ArrowLeft"));
    const dy = Number(keys.has("ArrowDown")) - Number(keys.has("ArrowUp"));
    const speed = step / (Math.hypot(dx, dy) || 1);
    if (!livingStage.hidden) {
      drawLivingRoom(dx, dy, speed, time);
      return;
    }
    if (play.hidden) {
      updateFootsteps(false);
      return;
    }
    if (dx) facing = dx;
    const previousX = position.x;
    position.x = Math.max(166, Math.min(570, position.x + dx * speed));
    position.y = Math.max(347, Math.min(393, position.y + dy * speed));
    const walking = position.x !== previousX;
    updateFootsteps(walking);

    drawRoomCharacter(cellarResting, cellarCharacter, position, origin, facing, 640, 397, 1, walking ? time : undefined);

    if (walking && Math.abs(position.x - 292) <= 12) enterWiring();
  }
  requestAnimationFrame(frame);
}

for (const movementRoom of [room, livingStage]) {
  movementRoom.addEventListener("keydown", (event) => {
    if (!arrows.includes(event.key)) return;
    event.preventDefault();
    keys.add(event.key);
  });
  movementRoom.addEventListener("blur", () => keys.clear());
}
window.addEventListener("keyup", (event) => keys.delete(event.key));
window.addEventListener("blur", () => keys.clear());

start.addEventListener("click", async () => {
  start.disabled = true;
  try {
    if (bedroomInstructions.hidden) {
      await bedroomInstructions.decode();
      bedroomIntro.hidden = true;
      bedroomInstructions.hidden = false;
      start.disabled = false;
      start.focus();
      return;
    }
    await Promise.all([cellarBackground, cellarResting, ...walkFrames].map((image) => image.decode()));
  } catch (error) {
    console.error("Die Kellerbilder konnten nicht geladen werden.", error);
    start.disabled = false;
    start.focus();
    return;
  }
  resultAsset = 8;
  if (await activateResultRoom()) {
    animate();
  } else {
    start.disabled = false;
    start.focus();
  }
});
