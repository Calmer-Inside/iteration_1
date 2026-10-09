const canvas = document.querySelector("#rain-overlay");
const context = canvas.getContext("2d");

const minimumDropCount = 80;
const maximumDropCount = 320;
const pixelsPerDrop = 4500;
const fadeDuration = 0.5;

let width = 0;
let height = 0;
let drops = [];
let frameId = null;
let previousFrameTime = 0;
let isActive = false;

const createDrop = (aboveViewport = false) => ({
  x: Math.random() * width,
  y: aboveViewport ? -Math.random() * height : Math.random() * height,
  length: 10 + Math.random() * 15,
  speed: 450 + Math.random() * 350,
  slant: 2 + Math.random() * 3
});

const resizeCanvas = () => {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const dropCount = Math.max(
    minimumDropCount,
    Math.min(maximumDropCount, Math.floor((width * height) / pixelsPerDrop))
  );
  drops = Array.from({ length: dropCount }, () => createDrop());
};

const drawFrame = (frameTime) => {
  if (!isActive) return;

  const elapsedSeconds = previousFrameTime
    ? Math.min((frameTime - previousFrameTime) / 1000, 0.05)
    : 0;
  previousFrameTime = frameTime;
  context.clearRect(0, 0, width, height);
  context.beginPath();
  context.strokeStyle = "rgba(75, 91, 108, 0.25)";
  context.lineWidth = 1;

  for (let index = 0; index < drops.length; index += 1) {
    const drop = drops[index];
    drop.x += drop.slant * elapsedSeconds * 12;
    drop.y += drop.speed * elapsedSeconds;

    if (drop.y - drop.length > height || drop.x - drop.slant > width) {
      drops[index] = createDrop(true);
      continue;
    }

    context.moveTo(drop.x, drop.y);
    context.lineTo(drop.x - drop.slant, drop.y - drop.length);
  }

  context.stroke();
  frameId = window.requestAnimationFrame(drawFrame);
};

const startRain = () => {
  isActive = true;
  previousFrameTime = 0;
  gsap.to(canvas, { opacity: 1, duration: fadeDuration, ease: "power1.out" });
  frameId = window.requestAnimationFrame(drawFrame);
};

const stopRain = () => {
  gsap.to(canvas, {
    opacity: 0,
    duration: fadeDuration,
    ease: "power1.in",
    onComplete: () => {
      isActive = false;
      window.cancelAnimationFrame(frameId);
      context.clearRect(0, 0, width, height);
    }
  });
};

resizeCanvas();
window.addEventListener("resize", resizeCanvas);
window.RainEffect = { start: startRain, stop: stopRain };
