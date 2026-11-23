"use strict";

const frames = [...document.querySelectorAll("#intro .cover img")];
const intro = document.querySelector("#intro");
const menu = document.querySelector("#menu");
const start = document.querySelector("#start");
const play = document.querySelector("#play");
const room = document.querySelector("#room");
const view = room.getContext("2d");
const scene = new Image();
scene.src = "assets/Asset_1_bewegen_rechts.png";
let current = 0;

const timer = setInterval(() => {
  if (current === frames.length - 1) {
    clearInterval(timer);
    intro.hidden = true;
    menu.hidden = false;
    start.focus();
    return;
  }
  frames[current].hidden = true;
  frames[++current].hidden = false;
}, 3_000);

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

function animate({ background, sprite }) {
  let previous;
  function frame(time) {
    const step = previous === undefined ? 0 : Math.min(time - previous, 40) * 0.12;
    previous = time;
    const dx = Number(keys.has("ArrowRight")) - Number(keys.has("ArrowLeft"));
    const dy = Number(keys.has("ArrowDown")) - Number(keys.has("ArrowUp"));
    if (dx) facing = dx;
    const speed = step / (Math.hypot(dx, dy) || 1);
    position.x = Math.max(166, Math.min(385, position.x + dx * speed));
    position.y = Math.max(347, Math.min(393, position.y + dy * speed));

    view.drawImage(background, 0, 0);
    view.save();
    view.translate(position.x * 2, position.y * 2);
    view.scale(facing, 1);
    view.drawImage(sprite, (107 - origin.x) * 2, (137 - origin.y) * 2);
    view.restore();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

room.addEventListener("keydown", (event) => {
  if (!arrows.includes(event.key)) return;
  event.preventDefault();
  keys.add(event.key);
});
window.addEventListener("keyup", (event) => keys.delete(event.key));
room.addEventListener("blur", () => keys.clear());
window.addEventListener("blur", () => keys.clear());

start.addEventListener("click", async () => {
  menu.hidden = true;
  play.hidden = false;
  room.focus();
  try {
    await scene.decode();
    animate(makeLayers());
  } catch {
    document.querySelector("#load-error").hidden = false;
  }
});
