"use strict";

const frames = [...document.querySelectorAll("#intro .cover img")];
const intro = document.querySelector("#intro");
const menu = document.querySelector("#menu");
const start = document.querySelector("#start");
const play = document.querySelector("#play");
const room = document.querySelector("#room");
const view = room.getContext("2d");
const wiring = document.querySelector("#wiring");
const wireBoard = document.querySelector("#wire-board");
const wireConfirm = document.querySelector("#wire-confirm");
const wireResult = document.querySelector("#wire-result");
const wireOk = document.querySelector("#wire-ok");
const resultArt = {
  3: document.querySelector("#result-art-3"),
  4: document.querySelector("#result-art-4"),
};
const livingRoom = document.querySelector("#living-room");
const livingView = livingRoom.getContext("2d");
const wireView = document.querySelector("#wire-lines").getContext("2d");
const scene = new Image();
scene.src = "assets/Asset_1_bewegen_rechts.png";
const livingScene = new Image();
let current = 0;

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

// The artwork is a single layer. These coordinates trace the character
// on a 640 × 397 reference so it can move independently of the room.
const outline = [
  [132,154], [147,143], [169,138], [190,146], [197,159], [192,183],
  [182,200], [180,210], [195,224], [207,245], [226,257], [240,261],
  [236,274], [226,274], [199,261], [190,256], [186,285], [192,303],
  [200,322], [207,335], [207,345], [220,347], [230,357], [216,374],
  [203,377], [195,359], [182,343], [165,320], [151,346], [143,355],
  [155,366], [157,379], [143,382], [127,377], [119,370], [121,357],
  [131,345], [139,323], [147,293], [142,284], [136,276], [125,299],
  [115,301], [109,291], [119,266], [128,251], [132,228], [141,210],
  [155,200], [142,197], [134,186], [127,173],
];
const origin = { x: 174, y: 380 };
const position = { ...origin };
const keys = new Set();
const arrows = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
let facing = 1;
let nearBox = false;
let livingLayers;
let resultAsset;
const resultLayers = new Map();
const livingPosition = { x: 0, y: 0 };
let livingFacing = 1;

const topPorts = [[306, 117], [410, 118], [518, 117]];
const bottomPorts = [[308, 243], [413, 246], [516, 246]];
const wireColors = ["#ad3439", "#265baa", "#21764f"];
const combinations = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
let connections = [...combinations[0]];
let selectedPort = null;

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

const topButtons = topPorts.map((point, index) =>
  boardButton(`Oberer Kreis ${index + 1}`, point, 48, 48, () => {
    selectedPort = selectedPort === index ? null : index;
    drawConnections();
  }),
);

bottomPorts.forEach((point, index) => {
  boardButton(`Unterer Kreis ${index + 1}`, point, 48, 48, () => {
    if (selectedPort === null) return;
    const previousPort = connections.indexOf(index);
    if (previousPort !== -1) connections[previousPort] = null;
    connections[selectedPort] = index;
    selectedPort = null;
    drawConnections();
  });
});

const combinationButtons = combinations.map((combination, index) => {
  const point = [[314, 330], [431, 329], [542, 329], [315, 387], [430, 387], [542, 386]][index];
  const button = boardButton(`Kombination ${index + 1}`, point, 108, 34, () => {
    connections = [...combination];
    selectedPort = null;
    drawConnections();
  });
  button.classList.add("wire-combination");
  return button;
});

function drawConnections() {
  const activeCombination = combinations.findIndex((combination) =>
    combination.every((target, index) => target === connections[index]),
  );
  combinationButtons.forEach((button, index) => {
    button.setAttribute("aria-pressed", String(index === activeCombination));
  });
  wireView.clearRect(0, 0, 800, 496);
  wireView.lineCap = "round";
  topButtons.forEach((button, index) => {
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
  const resultIndex = [1, 2].find((preset) =>
    combinations[preset].every((target, index) => target === connections[index]),
  );
  if (resultIndex !== undefined) {
    const nextAsset = resultIndex + 2;
    wireConfirm.disabled = true;
    try {
      await resultArt[nextAsset].decode();
    } catch (error) {
      console.error("Das Ergebnisbild konnte nicht geladen werden.", error);
      wireConfirm.focus();
      return;
    } finally {
      wireConfirm.disabled = false;
    }
    resultAsset = nextAsset;
    for (const [asset, image] of Object.entries(resultArt)) {
      image.hidden = Number(asset) !== resultAsset;
    }
    wiring.hidden = true;
    wireOk.hidden = resultAsset === 4;
    wireResult.hidden = false;
    (wireOk.hidden ? wireResult : wireOk).focus();
    return;
  }
  wiring.hidden = true;
  resumeRoom();
});

function resumeRoom() {
  play.hidden = false;
  keys.clear();
  room.focus();
}

async function activateResultRoom() {
  if (wireOk.disabled) return;
  wireOk.disabled = true;
  try {
    if (!resultLayers.has(resultAsset)) {
      livingScene.src = `assets/Asset_${resultAsset}_bewegen.png`;
      await livingScene.decode();
      resultLayers.set(resultAsset, makeLivingLayers(resultAsset === 4));
    }
    livingLayers = resultLayers.get(resultAsset);
    Object.assign(livingPosition, livingLayers.origin);
    livingFacing = 1;
    resultArt[resultAsset].hidden = true;
    wireOk.hidden = true;
    livingRoom.hidden = false;
    livingRoom.focus();
  } catch (error) {
    console.error("Das Bewegungsbild konnte nicht geladen werden.", error);
  } finally {
    wireOk.disabled = false;
  }
}

wireOk.addEventListener("click", activateResultRoom);
wireResult.addEventListener("keydown", (event) => {
  if (resultAsset !== 4 || !livingRoom.hidden || !arrows.includes(event.key)) return;
  event.preventDefault();
  keys.add(event.key);
  activateResultRoom();
});

function openWiring() {
  keys.clear();
  play.hidden = true;
  wiring.hidden = false;
  drawConnections();
  topButtons[0].focus();
}

function makeLayers() {
  const background = document.createElement("canvas");
  background.width = room.width;
  background.height = room.height;
  const paint = background.getContext("2d");
  paint.drawImage(scene, 0, 0, background.width, background.height);
  paint.scale(2, 2);
  paint.fillStyle = "#e7e6e3";
  paint.fillRect(107, 137, 134, 247);
  paint.strokeStyle = "#262122";
  paint.lineWidth = 2.3;
  paint.beginPath();
  paint.moveTo(106, 348);
  paint.lineTo(157, 339);
  paint.lineTo(224, 336);
  paint.lineTo(242, 337);
  paint.stroke();

  const sprite = document.createElement("canvas");
  sprite.width = 268;
  sprite.height = 494;
  const cutout = sprite.getContext("2d");
  cutout.scale(2, 2);
  cutout.translate(-107, -137);
  cutout.beginPath();
  outline.forEach(([x, y], index) => {
    if (index === 0) cutout.moveTo(x, y);
    else cutout.lineTo(x, y);
  });
  cutout.closePath();
  cutout.clip();
  cutout.drawImage(scene, 0, 0, 640, 397);
  return { background, sprite };
}

function makeLivingLayers(kitchen) {
  const origin = kitchen ? { x: 226, y: 496 } : { x: 219, y: 480 };
  const bounds = kitchen
    ? { x: 155, y: 208, width: 175, height: 288 }
    : { x: 141, y: 144, width: 174, height: 340 };
  const silhouette = new Path2D(kitchen
    ? "M179 244 L195 234 L192 223 L199 219 L204 223 Q217 213 228 212 L224 218 " +
      "L244 212 L242 221 Q256 222 262 233 L255 233 L263 245 L258 252 " +
      "Q266 280 253 289 L243 295 L246 303 L256 314 L267 339 L278 344 " +
      "L285 361 L306 373 L324 378 L328 385 L325 394 L315 395 L303 388 " +
      "L275 379 L261 371 L258 391 L257 406 L252 421 L266 446 L273 469 " +
      "L286 487 L285 496 L252 496 L239 481 L225 451 L217 467 L214 484 " +
      "L205 496 L181 496 L186 483 L196 466 L201 449 L210 419 L213 406 " +
      "L200 413 L184 404 L181 399 L179 413 L172 433 L167 434 L157 430 " +
      "L158 421 L165 402 L174 382 L171 373 L176 352 L185 342 L185 327 " +
      "L189 317 L185 309 L195 301 L221 297 L218 289 L205 290 L197 283 " +
      "L195 271 L186 272 L183 263 L177 263 L182 252 L178 250 Z"
    :
    "M164 179 L177 168 L183 154 L189 160 Q203 146 214 147 L209 154 " +
    "L230 147 L230 156 Q245 157 249 167 L242 169 L249 179 L245 190 " +
    "L244 183 Q251 215 240 223 L228 233 L238 239 L244 254 L249 272 " +
    "L261 276 L266 286 L269 295 L286 307 L306 311 L313 316 L312 325 " +
    "L305 332 L294 329 L272 319 L255 306 L246 310 L243 339 L251 360 " +
    "L261 390 L279 421 L273 437 L280 438 L289 436 L300 441 L296 453 " +
    "L280 472 L270 479 L263 476 L253 452 L244 449 L239 433 L229 426 " +
    "L216 393 L205 414 L193 426 L195 442 L188 450 L185 457 L195 463 " +
    "L200 471 L199 479 L184 482 L166 476 L152 466 L150 460 L162 451 " +
    "L164 437 L169 425 L174 407 L188 389 L200 356 L199 347 L181 349 " +
    "L184 331 L178 328 L172 343 L168 359 L159 370 L150 367 L142 359 " +
    "L146 344 L158 324 L156 309 L162 299 L160 287 L173 271 L178 266 " +
    "L172 260 L174 249 L180 244 L178 236 L189 230 L207 229 L203 222 " +
    "L186 225 L179 220 L178 210 L172 212 L165 204 L169 192 L164 198 " +
    "L165 189 L172 180 Z",
  );
  const background = document.createElement("canvas");
  background.width = livingRoom.width;
  background.height = livingRoom.height;
  const paint = background.getContext("2d");
  paint.drawImage(livingScene, 0, 0, background.width, background.height);

  // Restore the parts of the wall, couch and floor behind the original pose.
  paint.save();
  paint.clip(silhouette);
  if (kitchen) {
    paintKitchenBehindCharacter(paint);
  } else {
    paint.fillStyle = "#d0c7c3";
    paint.fillRect(141, 144, 174, 340);
    paint.lineWidth = 2.3;
    paint.strokeStyle = "#292421";
    const couch = new Path2D("M133 256 L279 258 Q305 257 309 280 L311 305 L372 311 L374 419 L141 459 Z");
    paint.fillStyle = "#afc6c6";
    paint.fill(couch);
    paint.stroke(couch);
    const cushion = new Path2D("M270 285 Q309 296 351 284 L354 290 L338 328 L337 346 L250 342 L263 328 Z");
    paint.fillStyle = "#a293ae";
    paint.fill(cushion);
    paint.stroke(cushion);
    paint.fillStyle = "#d0d1cc";
    paint.fill(new Path2D("M141 456 L277 431 L278 449 L151 468 L141 477 Z"));
    paint.fillStyle = "#c4b6b1";
    paint.fill(new Path2D("M145 474 L279 448 L279 496 L145 496 Z"));
    paint.stroke(new Path2D("M144 350 Q205 345 251 345 Q280 344 313 358 M156 415 L258 402 L277 399 M151 468 L280 449"));
  }
  paint.restore();

  const sprite = document.createElement("canvas");
  const { x, y, width, height } = bounds;
  sprite.width = width;
  sprite.height = height;
  const cutout = sprite.getContext("2d");
  cutout.translate(-x, -y);
  cutout.clip(silhouette);
  cutout.drawImage(livingScene, 0, 0, background.width, background.height);
  return { background, sprite, origin, bounds };
}

function paintKitchenBehindCharacter(paint) {
  paint.fillStyle = "#f9f3e2";
  paint.fillRect(150, 206, 186, 94);
  paint.fillStyle = "#d8d5cd";
  paint.fillRect(150, 300, 186, 27);
  paint.fillStyle = "#b8ab9a";
  paint.fillRect(150, 327, 186, 169);
  paint.strokeStyle = "#28201c";
  paint.lineWidth = 2.5;
  paint.stroke(new Path2D(
    "M149 299 L337 302 M151 325 L337 328 M150 343 L337 348 " +
    "M172 327 L172 496 M295 327 L295 478 M316 347 L316 477 M316 395 L336 396",
  ));
}

function drawLivingRoom(dx, dy, speed) {
  const minY = livingLayers.origin.y - (resultAsset === 4 ? 0 : 19);
  const maxY = resultAsset === 4 ? 510 : 490;
  livingPosition.x = Math.max(178, Math.min(378, livingPosition.x + dx * speed));
  livingPosition.y = Math.max(minY, Math.min(maxY, livingPosition.y + dy * speed));
  if (dx) livingFacing = dx;

  if (livingPosition.x === 178) {
    livingRoom.hidden = true;
    wireResult.hidden = true;
    Object.assign(position, origin);
    facing = 1;
    nearBox = false;
    resumeRoom();
    return;
  }

  livingView.drawImage(livingLayers.background, 0, 0);
  livingView.save();
  livingView.translate(livingPosition.x, livingPosition.y);
  livingView.scale(livingFacing, 1);
  livingView.drawImage(
    livingLayers.sprite,
    livingLayers.bounds.x - livingLayers.origin.x,
    livingLayers.bounds.y - livingLayers.origin.y,
  );
  livingView.restore();
}

function animate({ background, sprite }) {
  let previous;
  function frame(time) {
    const step = previous === undefined ? 0 : Math.min(time - previous, 40) * 0.12;
    previous = time;
    requestAnimationFrame(frame);
    const dx = Number(keys.has("ArrowRight")) - Number(keys.has("ArrowLeft"));
    const dy = Number(keys.has("ArrowDown")) - Number(keys.has("ArrowUp"));
    const speed = step / (Math.hypot(dx, dy) || 1);
    if (!livingRoom.hidden) {
      drawLivingRoom(dx, dy, speed);
      return;
    }
    if (play.hidden) return;
    if (dx) facing = dx;
    position.x = Math.max(166, Math.min(385, position.x + dx * speed));
    position.y = Math.max(347, Math.min(393, position.y + dy * speed));

    view.drawImage(background, 0, 0);
    view.save();
    view.translate(position.x * 2, position.y * 2);
    view.scale(facing, 1);
    view.drawImage(sprite, (107 - origin.x) * 2, (137 - origin.y) * 2);
    view.restore();

    const atBox = position.x >= 255 && position.x <= 306;
    if (atBox && !nearBox) openWiring();
    nearBox = atBox;
  }
  requestAnimationFrame(frame);
}

for (const roomCanvas of [room, livingRoom]) {
  roomCanvas.addEventListener("keydown", (event) => {
    if (!arrows.includes(event.key)) return;
    event.preventDefault();
    keys.add(event.key);
  });
  roomCanvas.addEventListener("blur", () => keys.clear());
}
window.addEventListener("keyup", (event) => keys.delete(event.key));
window.addEventListener("blur", () => keys.clear());

start.addEventListener("click", async () => {
  menu.hidden = true;
  play.hidden = false;
  room.focus();
  try {
    await scene.decode();
    animate(makeLayers());
  } catch (error) {
    console.error("Das Laborbild konnte nicht geladen werden.", error);
  }
});
