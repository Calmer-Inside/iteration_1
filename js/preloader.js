function runPreloader() {
const animatedMouthPath = document.querySelector(".animated-mouth");
const handImages = [...document.querySelectorAll(".hand")];
const faceDisc = document.querySelector(".face-disc");
const faceEyes = document.querySelector(".face-eyes");
const brandLayer = document.querySelector(".brand-layer");
const artworkLayer = document.querySelector(".artwork-wrap");
const backgroundCircle = document.querySelector(".background-circle");
const documentRootStyle = document.documentElement.style;

// Keep each preloader timing in one place; CSS reads the matching custom properties.
const faceFadeInDuration = 450;
const artworkFadeInDuration = 450;
const artworkFadeOutDuration = 1600;
const handRevealDelay = 650;
const handLiftPause = 700;
const handLiftDuration = 900;
const handFadeOutDuration = 250;
const postHandFadePause = 120;
const faceDockDuration = 1300;
const calmerInsideFadeInDuration = 750;
const calmerInsideFadeOutDuration = 1600;
const restHoldDuration = 0;
const maximumEyeTravel = 370;
const contentScaleDuration = 1600;
const whiteCircleScaleDuration =
  contentScaleDuration + restHoldDuration + Math.max(artworkFadeOutDuration, calmerInsideFadeOutDuration);
const supportsPointerEyeTracking = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let pointerPosition = null;
let isFaceDocked = false;
let resolvePreloader;
const completedFadeLayers = new Set();
const preloaderPromise = new Promise((resolve) => {
  resolvePreloader = resolve;
});

documentRootStyle.setProperty("--face-fade-in-duration", `${faceFadeInDuration}ms`);
documentRootStyle.setProperty("--artwork-fade-in-duration", `${artworkFadeInDuration}ms`);
documentRootStyle.setProperty("--artwork-fade-out-duration", `${artworkFadeOutDuration}ms`);
documentRootStyle.setProperty("--hand-lift-duration", `${handLiftDuration}ms`);
documentRootStyle.setProperty("--hand-fade-out-duration", `${handFadeOutDuration}ms`);
documentRootStyle.setProperty("--face-dock-duration", `${faceDockDuration}ms`);
documentRootStyle.setProperty("--brand-reveal-duration", `${calmerInsideFadeInDuration}ms`);
documentRootStyle.setProperty("--brand-fade-out-duration", `${calmerInsideFadeOutDuration}ms`);
documentRootStyle.setProperty("--content-scale-duration", `${contentScaleDuration}ms`);
documentRootStyle.setProperty("--background-circle-scale-duration", `${whiteCircleScaleDuration}ms`);

const updateEyePosition = () => {
  if (!pointerPosition || !isFaceDocked) return;

  const faceBounds = faceDisc.getBoundingClientRect();
  const faceCenterX = faceBounds.left + faceBounds.width / 2;
  const faceCenterY = faceBounds.top + faceBounds.height / 2;
  const pointerOffsetX = pointerPosition.x - faceCenterX;
  const pointerOffsetY = pointerPosition.y - faceCenterY;
  const pointerDistance = Math.hypot(pointerOffsetX, pointerOffsetY);
  const farthestViewportCorner = Math.max(
    Math.hypot(faceCenterX, faceCenterY),
    Math.hypot(window.innerWidth - faceCenterX, faceCenterY),
    Math.hypot(faceCenterX, window.innerHeight - faceCenterY),
    Math.hypot(window.innerWidth - faceCenterX, window.innerHeight - faceCenterY)
  );
  const travelRatio = Math.min(pointerDistance / farthestViewportCorner, 1);
  const eyeOffsetX = (pointerOffsetX / (pointerDistance || 1)) * maximumEyeTravel * travelRatio;
  const eyeOffsetY = (pointerOffsetY / (pointerDistance || 1)) * maximumEyeTravel * travelRatio;

  faceEyes.setAttribute("transform", `translate(${eyeOffsetX} ${eyeOffsetY})`);
};

const enableEyeTracking = () => {
  isFaceDocked = true;
  updateEyePosition();
};

const beginContentScale = () => {
  backgroundCircle.classList.add("is-visible");
  artworkLayer.classList.add("is-emphasized");
  brandLayer.classList.add("is-emphasized");
};

window.addEventListener("pointermove", (pointerEvent) => {
  if (!supportsPointerEyeTracking || pointerEvent.pointerType === "touch") return;

  pointerPosition = { x: pointerEvent.clientX, y: pointerEvent.clientY };
  updateEyePosition();
});

faceDisc.addEventListener("transitionend", (transitionEvent) => {
  if (transitionEvent.propertyName === "top" && faceDisc.classList.contains("is-docked")) {
    enableEyeTracking();
  }
});

const straightMouthControlPoints = [
  427, 1138,
  427, 1138, 522.5, 1138, 739.5, 1138,
  956.5, 1138, 1052, 1138, 1052, 1138
];

const smilingMouthControlPoints = [
  427, 1015,
  427, 1015, 522.5, 1138, 739.5, 1138,
  956.5, 1138, 1052, 1015, 1052, 1015
];

const renderMouth = (mouthControlPoints) => {
  const [startX, startY, firstControlOneX, firstControlOneY, firstControlTwoX, firstControlTwoY,
    firstEndX, firstEndY, secondControlOneX, secondControlOneY,
    secondControlTwoX, secondControlTwoY, endX, endY] = mouthControlPoints;
  animatedMouthPath.setAttribute(
    "d",
    `M${startX} ${startY}C${firstControlOneX} ${firstControlOneY} ${firstControlTwoX} ${firstControlTwoY} ${firstEndX} ${firstEndY}C${secondControlOneX} ${secondControlOneY} ${secondControlTwoX} ${secondControlTwoY} ${endX} ${endY}`
  );
};

const fadeRemainingArtwork = () => {
  artworkLayer.classList.add("is-fading-out");
  brandLayer.classList.add("is-fading-out");
  window.setTimeout(
    resolvePreloader,
    Math.max(artworkFadeOutDuration, calmerInsideFadeOutDuration, contentScaleDuration) + 100
  );
};

artworkLayer.addEventListener("transitionend", (transitionEvent) => {
  if (transitionEvent.propertyName === "opacity" && artworkLayer.classList.contains("is-fading-out")) {
    completedFadeLayers.add(artworkLayer);
    if (completedFadeLayers.has(brandLayer)) resolvePreloader();
    return;
  }

  if (
    prefersReducedMotion ||
    transitionEvent.propertyName !== "transform" ||
    artworkLayer.classList.contains("is-fading-out")
  ) {
    return;
  }

  if (restHoldDuration > 0) {
    window.setTimeout(fadeRemainingArtwork, restHoldDuration);
    return;
  }

  fadeRemainingArtwork();
});

brandLayer.addEventListener("transitionend", (transitionEvent) => {
  if (transitionEvent.propertyName === "opacity" && brandLayer.classList.contains("is-fading-out")) {
    completedFadeLayers.add(brandLayer);
    if (completedFadeLayers.has(artworkLayer)) resolvePreloader();
  }
});

const liftMouthEnds = () => {
  const liftStartTime = performance.now();

  const animateMouthLift = (frameTime) => {
    const animationProgress = Math.min((frameTime - liftStartTime) / handLiftDuration, 1);
    const easedAnimationProgress = animationProgress * animationProgress * (3 - 2 * animationProgress);
    const currentMouthControlPoints = straightMouthControlPoints.map((startCoordinate, coordinateIndex) =>
      startCoordinate + (smilingMouthControlPoints[coordinateIndex] - startCoordinate) * easedAnimationProgress
    );

    renderMouth(currentMouthControlPoints);

    if (animationProgress < 1) {
      window.requestAnimationFrame(animateMouthLift);
      return;
    }

    handImages.forEach((handImage) => handImage.classList.remove("is-visible"));
    window.setTimeout(() => {
      faceDisc.classList.add("is-docked");
      brandLayer.classList.add("is-visible");
      beginContentScale();
    }, handFadeOutDuration + postHandFadePause);
  };

  handImages.forEach((handImage) => handImage.classList.add("is-lifted"));
  window.requestAnimationFrame(animateMouthLift);
};

if (prefersReducedMotion) {
  artworkLayer.classList.add("is-visible");
  faceDisc.classList.add("is-visible");
  renderMouth(smilingMouthControlPoints);
  faceDisc.classList.add("is-docked");
  brandLayer.classList.add("is-visible");
  beginContentScale();
  enableEyeTracking();
  resolvePreloader();
} else {
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      artworkLayer.classList.add("is-visible");
      faceDisc.classList.add("is-visible");
    });
  });
  window.setTimeout(() => {
    handImages.forEach((handImage) => handImage.classList.add("is-visible"));
    window.setTimeout(liftMouthEnds, handLiftPause);
  }, handRevealDelay);
}

return preloaderPromise;
}

