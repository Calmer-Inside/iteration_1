function runPreloader() {
const animatedMouthPath = document.querySelector(".animated-mouth");
const handImages = [...document.querySelectorAll(".hand")];
const faceDisc = document.querySelector(".face-disc");
const faceEyes = document.querySelector(".face-eyes");
const brandLayer = document.querySelector(".brand-layer");
const artworkLayer = document.querySelector(".artwork-wrap");
const backgroundCircle = document.querySelector(".background-circle");
const healingSite = document.querySelector(".healing-site");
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
const eyeReturnDuration = 520;
const scrollGazeDuration = 700;
const scrollSettleDelay = 160;
const contentScaleDuration = 1600;
const whiteCircleScaleDuration =
  contentScaleDuration + restHoldDuration + Math.max(artworkFadeOutDuration, calmerInsideFadeOutDuration);
const supportsPointerEyeTracking = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let pointerPosition = null;
let isFaceDocked = false;
let isScrollGazeActive = false;
let eyeMovementAnimationFrame = null;
let activeEyeTarget = null;
let scrollSettleTimer = null;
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

const calculateEyeOffset = (targetPosition) => {
  if (!targetPosition || !isFaceDocked) return { x: 0, y: 0 };

  const faceBounds = faceDisc.getBoundingClientRect();
  const faceCenterX = faceBounds.left + faceBounds.width / 2;
  const faceCenterY = faceBounds.top + faceBounds.height / 2;
  const pointerOffsetX = targetPosition.x - faceCenterX;
  const pointerOffsetY = targetPosition.y - faceCenterY;
  const pointerDistance = Math.hypot(pointerOffsetX, pointerOffsetY);
  const farthestViewportCorner = Math.max(
    Math.hypot(faceCenterX, faceCenterY),
    Math.hypot(window.innerWidth - faceCenterX, faceCenterY),
    Math.hypot(faceCenterX, window.innerHeight - faceCenterY),
    Math.hypot(window.innerWidth - faceCenterX, window.innerHeight - faceCenterY)
  );
  const travelRatio = Math.min(pointerDistance / farthestViewportCorner, 1);
  return {
    x: (pointerOffsetX / (pointerDistance || 1)) * maximumEyeTravel * travelRatio,
    y: (pointerOffsetY / (pointerDistance || 1)) * maximumEyeTravel * travelRatio
  };
};

const updateEyePosition = () => {
  if (!pointerPosition || !isFaceDocked) return;

  const eyeOffset = calculateEyeOffset(pointerPosition);
  faceEyes.setAttribute("transform", `translate(${eyeOffset.x} ${eyeOffset.y})`);
};

const animateEyeTranslation = (targetOffsetX, targetOffsetY, duration, onComplete) => {
  if (
    eyeMovementAnimationFrame !== null &&
    activeEyeTarget?.x === targetOffsetX &&
    activeEyeTarget?.y === targetOffsetY
  ) {
    return;
  }

  const currentTranslation = faceEyes.getAttribute("transform")?.match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/);
  const startingOffsetX = currentTranslation ? Number(currentTranslation[1]) : 0;
  const startingOffsetY = currentTranslation ? Number(currentTranslation[2]) : 0;
  const animationStartTime = performance.now();

  if (eyeMovementAnimationFrame !== null) {
    window.cancelAnimationFrame(eyeMovementAnimationFrame);
    eyeMovementAnimationFrame = null;
  }
  activeEyeTarget = { x: targetOffsetX, y: targetOffsetY };

  const animateTranslation = (frameTime) => {
    const progress = Math.min((frameTime - animationStartTime) / duration, 1);
    const easedProgress = progress * progress * (3 - 2 * progress);
    const offsetX = startingOffsetX + (targetOffsetX - startingOffsetX) * easedProgress;
    const offsetY = startingOffsetY + (targetOffsetY - startingOffsetY) * easedProgress;

    faceEyes.setAttribute("transform", `translate(${offsetX} ${offsetY})`);

    if (progress < 1) {
      eyeMovementAnimationFrame = window.requestAnimationFrame(animateTranslation);
      return;
    }

    eyeMovementAnimationFrame = null;
    activeEyeTarget = null;
    if (onComplete) onComplete();
  };

  if (prefersReducedMotion || duration <= 0) {
    faceEyes.setAttribute("transform", `translate(${targetOffsetX} ${targetOffsetY})`);
    eyeMovementAnimationFrame = null;
    activeEyeTarget = null;
    if (onComplete) onComplete();
    return;
  }

  eyeMovementAnimationFrame = window.requestAnimationFrame(animateTranslation);
};

const lookTowardBottomLeftCorner = () => {
  pointerPosition = {
    x: 0,
    y: window.innerHeight
  };
  const eyeOffset = calculateEyeOffset(pointerPosition);
  animateEyeTranslation(eyeOffset.x, eyeOffset.y, scrollGazeDuration);
};

const returnEyesToOriginalPosition = () => {
  const clearPointerTarget = () => {
    faceEyes.removeAttribute("transform");
    pointerPosition = null;
    isScrollGazeActive = false;
  };

  animateEyeTranslation(0, 0, eyeReturnDuration, clearPointerTarget);
};

const handleHealingSiteScroll = () => {
  isScrollGazeActive = true;
  lookTowardBottomLeftCorner();
  window.clearTimeout(scrollSettleTimer);
  scrollSettleTimer = window.setTimeout(returnEyesToOriginalPosition, scrollSettleDelay);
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
  if (!supportsPointerEyeTracking || isScrollGazeActive || pointerEvent.pointerType === "touch") return;

  if (eyeMovementAnimationFrame !== null) {
    window.cancelAnimationFrame(eyeMovementAnimationFrame);
    eyeMovementAnimationFrame = null;
    activeEyeTarget = null;
  }

  pointerPosition = { x: pointerEvent.clientX, y: pointerEvent.clientY };
  updateEyePosition();
});

healingSite.addEventListener("scroll", handleHealingSiteScroll, { passive: true });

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

