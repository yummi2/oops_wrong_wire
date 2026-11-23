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
const shock = document.querySelector("#shock");
const shockArt = document.querySelector("#shock-art");
const wireResult = document.querySelector("#wire-result");
const wireOk = document.querySelector("#wire-ok");
const resultArt = {
  3: document.querySelector("#result-art-3"),
  4: document.querySelector("#result-art-4"),
  5: document.querySelector("#result-art-5"),
  6: document.querySelector("#result-art-6"),
  7: document.querySelector("#result-art-7"),
};
const lightOnArt = document.querySelector("#light-on-art");
const ending = document.querySelector("#ending");
const endArt = document.querySelector("#end-art");
const replay = document.querySelector("#replay");
const resultAssets = { 1: 3, 2: 4, 3: 6, 4: 5, 5: 7 };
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
let lightSwitchReached = false;

const topPorts = [[306, 117], [410, 118], [518, 117]];
const bottomPorts = [[308, 243], [413, 246], [516, 246]];
const wireColors = ["#ad3439", "#265baa", "#21764f"];
const combinations = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
let connections = [...combinations[0]];
let selectedPort = null;
let manualWiring = false;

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
  if (!manualWiring) {
    connections = topPorts.map(() => null);
    manualWiring = true;
  }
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
    await shockArt.decode();
    wiring.hidden = true;
    shock.hidden = false;
    shock.focus();
    setTimeout(() => {
      shock.hidden = true;
      openWiring();
    }, 3_000);
  } catch (error) {
    console.error("Das Stromschlagbild konnte nicht geladen werden.", error);
  } finally {
    wireConfirm.disabled = false;
  }
}

const combinationButtons = combinations.map((combination, index) => {
  const point = [[314, 330], [431, 329], [542, 329], [315, 387], [430, 387], [542, 386]][index];
  const button = boardButton(`Kombination ${index + 1}`, point, 108, 34, () => {
    if (wireConfirm.disabled || wiring.hidden) return;
    manualWiring = false;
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
  const nextAsset = resultAssets[resultIndex];
  if (nextAsset !== undefined) {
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
    lightSwitchReached = false;
    lightOnArt.hidden = true;
    for (const [asset, image] of Object.entries(resultArt)) {
      image.hidden = Number(asset) !== resultAsset;
    }
    wiring.hidden = true;
    wireOk.hidden = resultAsset !== 3;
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
      const movementArt = resultAsset === 7 ? resultArt[7] : livingScene;
      if (resultAsset !== 7) livingScene.src = `assets/Asset_${resultAsset}_bewegen.png`;
      await movementArt.decode();
      const layers = resultAsset === 7 ? makeSwitchRoomLayers(movementArt) : makeLivingLayers(resultAsset);
      resultLayers.set(resultAsset, layers);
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
  if (!wireOk.hidden || !livingRoom.hidden || !lightOnArt.hidden || !arrows.includes(event.key)) return;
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

function makeLivingLayers(asset) {
  if (asset === 5) return makeLaundryLayers();
  const kitchen = asset === 4;
  const television = asset === 6;
  const origins = { 3: { x: 219, y: 480 }, 4: { x: 226, y: 496 }, 6: { x: 221, y: 490 } };
  const spriteBounds = {
    3: { x: 141, y: 144, width: 174, height: 340 },
    4: { x: 155, y: 208, width: 175, height: 288 },
    6: { x: 132, y: 113, width: 196, height: 383 },
  };
  const origin = origins[asset];
  const bounds = spriteBounds[asset];
  const televisionOutline =
    "M157 149 L171 140 L174 126 L180 122 L181 130 Q199 115 214 115 " +
    "L208 123 L231 115 L231 126 Q248 127 253 138 L246 139 L253 150 " +
    "L249 159 L245 153 Q252 185 241 195 L227 204 L226 214 L237 222 " +
    "L245 231 L249 252 L258 256 L267 270 L275 283 L291 297 L311 301 " +
    "L324 305 L327 312 L324 320 L317 324 L302 319 L282 310 L260 300 " +
    "L248 295 L246 327 L242 343 L249 355 L253 377 L263 410 L274 426 " +
    "L278 444 L290 443 L304 446 L312 455 L310 465 L295 479 L274 491 " +
    "L266 491 L255 474 L248 458 L240 453 L229 442 L228 429 L219 406 " +
    "L212 389 L202 409 L193 425 L191 443 L181 453 L174 456 L169 465 " +
    "L185 473 L196 480 L198 490 L190 494 L171 495 L154 487 L142 477 " +
    "L145 468 L150 454 L151 442 L157 428 L168 412 L179 397 L192 367 " +
    "L196 344 L180 342 L167 339 L174 318 L171 313 L164 311 L157 330 " +
    "L155 350 L149 363 L141 369 L133 363 L134 350 L143 332 L152 309 " +
    "L149 297 L154 277 L164 265 L172 248 L166 242 L168 232 L175 224 " +
    "L175 218 L188 212 L207 211 L207 200 L194 205 L181 204 L176 196 " +
    "L173 184 L167 188 L160 182 L161 170 L156 173 L158 160 L164 153 Z";
  const silhouette = new Path2D(television ? televisionOutline : kitchen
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
    paint.fillStyle = television ? "#cec6c5" : "#d0c7c3";
    paint.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
    if (television) {
      paint.translate(16, -9);
      paint.scale(0.93, 1);
    }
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

function makeLaundryLayers() {
  const bounds = { x: 122, y: 112, width: 193, height: 384 };
  const origin = { x: 211, y: 490 };
  const outline = new Path2D(
    "M146 150 L158 142 L162 128 L170 124 L171 132 Q187 115 201 114 " +
    "L195 123 L219 115 L219 125 Q235 128 240 139 L232 141 L240 151 " +
    "L237 160 L233 154 Q242 185 235 194 L215 207 L215 215 L230 224 " +
    "L237 244 L240 260 L254 267 L259 278 L265 287 L280 297 L301 301 " +
    "L312 307 L313 318 L305 322 L294 320 L271 311 L249 302 L241 300 " +
    "L235 305 L235 326 L226 341 L231 354 L241 381 L247 408 L261 431 " +
    "L269 447 L286 445 L297 452 L300 458 L288 474 L270 489 L259 491 " +
    "L247 466 L249 457 L235 455 L225 445 L220 426 L206 402 L199 387 " +
    "L188 413 L180 427 L179 445 L167 455 L160 455 L155 462 L170 468 " +
    "L183 478 L186 489 L175 494 L154 491 L137 481 L132 475 L135 464 " +
    "L142 455 L142 441 L150 423 L166 401 L178 380 L184 350 L183 339 " +
    "L166 341 L157 335 L159 321 L154 318 L148 337 L145 354 L138 367 " +
    "L130 369 L123 361 L123 349 L133 327 L138 311 L136 294 L142 277 " +
    "L154 264 L159 251 L153 247 L154 235 L163 225 L174 218 L190 214 " +
    "L194 205 L183 203 L173 205 L164 199 L162 189 L154 187 L150 174 " +
    "L145 174 L146 164 L151 154 Z",
  );
  const background = document.createElement("canvas");
  background.width = livingRoom.width;
  background.height = livingRoom.height;
  const paint = background.getContext("2d");
  paint.drawImage(livingScene, 0, 0, background.width, background.height);
  paint.save();
  paint.clip(outline);
  paint.fillStyle = "#f8f9f1";
  paint.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
  paint.fillStyle = "#080808";
  paint.fill(new Path2D("M123 438 L218 404 L317 403 L317 427 L123 455 Z"));
  paint.fillStyle = "#d4d5cd";
  paint.fill(new Path2D("M123 441 L214 427 L317 426 L317 496 L123 496 Z"));
  paint.strokeStyle = "#222321";
  paint.lineWidth = 2.5;
  paint.fillStyle = "#c5c9be";
  const basket = new Path2D("M228 347 L376 343 L358 434 Q301 449 247 434 Z");
  paint.fill(basket);
  paint.stroke(basket);
  paint.fillStyle = "#efb6cb";
  paint.fill(new Path2D("M228 350 Q237 333 254 328 Q269 318 286 332 L308 349 Z"));
  paint.stroke(new Path2D("M228 348 L306 350 M232 361 L302 363 M241 374 L246 386 L255 386 L253 374 Z M246 397 L248 408 L258 408 L257 397 Z"));
  paint.restore();

  const sprite = document.createElement("canvas");
  sprite.width = bounds.width;
  sprite.height = bounds.height;
  const cutout = sprite.getContext("2d");
  cutout.translate(-bounds.x, -bounds.y);
  cutout.clip(outline);
  cutout.drawImage(livingScene, 0, 0, background.width, background.height);
  return { background, sprite, origin, bounds };
}

function makeSwitchRoomLayers(art) {
  const origin = { x: 132, y: 492 };
  const bounds = { x: 48, y: 156, width: 174, height: 340 };
  const outline = new Path2D(
    "M73 190 L86 182 L88 171 L94 166 L96 175 Q109 159 123 159 " +
    "L117 168 L137 160 L138 169 Q151 170 157 181 L150 181 L157 192 " +
    "L152 200 L150 195 Q159 226 149 234 L135 242 L134 251 L146 256 " +
    "L154 267 L163 290 L171 295 L176 310 L195 323 L209 326 L220 331 " +
    "L219 341 L213 345 L199 341 L179 331 L162 324 L151 317 L149 337 " +
    "L151 354 L140 364 L147 379 L155 400 L161 423 L167 444 L174 454 " +
    "L185 453 L198 451 L206 458 L206 466 L193 480 L176 491 L169 490 " +
    "L159 470 L153 464 L145 463 L136 454 L132 438 L125 413 L114 394 " +
    "L103 423 L97 441 L92 457 L84 467 L92 474 L103 480 L108 489 " +
    "L104 496 L87 496 L70 490 L57 481 L59 475 L66 465 L71 453 " +
    "L72 440 L82 420 L91 402 L99 381 L104 360 L92 361 L88 354 L91 345 " +
    "L84 340 L77 354 L74 369 L69 381 L62 384 L54 381 L49 375 L51 363 " +
    "L58 351 L64 337 L63 326 L67 317 L66 309 L72 296 L82 285 L85 274 " +
    "L80 268 L83 255 L92 247 L113 245 L113 235 L101 239 L91 236 " +
    "L86 226 L82 224 L76 218 L76 208 L71 212 L72 204 L79 193 Z",
  );
  const background = document.createElement("canvas");
  background.width = livingRoom.width;
  background.height = livingRoom.height;
  const paint = background.getContext("2d");
  paint.drawImage(art, 0, 0, background.width, background.height);
  paint.save();
  paint.clip(outline);
  paint.fillStyle = "#cec6c5";
  paint.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
  paint.strokeStyle = "#262220";
  paint.lineWidth = 2.5;
  paint.fillStyle = "#a8c3c1";
  const couch = new Path2D("M0 255 L132 255 Q154 254 161 275 L170 302 Q227 301 240 315 L244 414 L3 451 Z");
  paint.fill(couch);
  paint.stroke(couch);
  paint.fillStyle = "#ab98b2";
  const cushion = new Path2D("M146 285 L186 280 L205 285 L194 335 L146 337 Z");
  paint.fill(cushion);
  paint.stroke(cushion);
  paint.fillStyle = "#d2d0c9";
  paint.fill(new Path2D("M0 451 L247 411 L247 437 L0 467 Z"));
  paint.fillStyle = "#beb1ab";
  paint.fill(new Path2D("M0 465 L221 429 L246 438 L250 496 L0 496 Z"));
  paint.fillStyle = "#bfbab0";
  const table = new Path2D("M109 385 L254 366 L286 384 L242 414 L108 405 Z");
  paint.fill(table);
  paint.stroke(table);
  paint.stroke(new Path2D("M19 402 L108 388 M32 432 L108 418 M112 407 L104 451 M149 409 L142 459"));
  paint.restore();

  const sprite = document.createElement("canvas");
  sprite.width = bounds.width;
  sprite.height = bounds.height;
  const cutout = sprite.getContext("2d");
  cutout.translate(-bounds.x, -bounds.y);
  cutout.clip(outline);
  cutout.drawImage(art, 0, 0, background.width, background.height);
  return { background, sprite, origin, bounds };
}

async function showLightOn() {
  lightSwitchReached = true;
  keys.clear();
  try {
    await lightOnArt.decode();
    livingRoom.hidden = true;
    lightOnArt.hidden = false;
    wireResult.focus();
    setTimeout(showEnding, 3_000);
  } catch (error) {
    console.error("Das Bild mit eingeschaltetem Licht konnte nicht geladen werden.", error);
  }
}

async function showEnding() {
  try {
    await endArt.decode();
    wireResult.hidden = true;
    lightOnArt.hidden = true;
    ending.hidden = false;
    replay.focus();
  } catch (error) {
    console.error("Das Endbild konnte nicht geladen werden.", error);
  }
}

replay.addEventListener("click", () => {
  ending.hidden = true;
  connections = [...combinations[0]];
  manualWiring = false;
  selectedPort = null;
  Object.assign(position, origin);
  facing = 1;
  nearBox = false;
  resumeRoom();
});

function drawLivingRoom(dx, dy, speed) {
  const switchRoom = resultAsset === 7;
  const minY = livingLayers.origin.y - (resultAsset === 4 ? 0 : 19);
  const maxY = resultAsset === 4 ? 510 : switchRoom ? 492 : 490;
  const minX = switchRoom ? 88 : resultAsset === 5 ? 164 : 178;
  const maxX = switchRoom ? 418 : 378;
  livingPosition.x = Math.max(minX, Math.min(maxX, livingPosition.x + dx * speed));
  livingPosition.y = Math.max(minY, Math.min(maxY, livingPosition.y + dy * speed));
  if (dx) livingFacing = dx;

  if (!switchRoom && livingPosition.x === minX) {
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
  if (switchRoom && livingPosition.x === maxX && !lightSwitchReached) showLightOn();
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
