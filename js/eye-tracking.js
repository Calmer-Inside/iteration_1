const faceSize = 135;
const faceCenter = faceSize / 2;
const safePupilRadius = faceCenter - 5;
const eyeFollowDuration = 0.18;
const eyeReturnDuration = 0.3;

const leftEyeHome = { x: 45, y: 57 };
const rightEyeHome = { x: 89, y: 57 };
const leftEye = document.querySelector(".eye-left");
const rightEye = document.querySelector(".eye-right");
const character = document.querySelector("#character");

const getSafeTravelDistance = (eyeHome, directionX, directionY) => {
  const eyeOffsetX = eyeHome.x - faceCenter;
  const eyeOffsetY = eyeHome.y - faceCenter;
  const projectedDistance = eyeOffsetX * directionX + eyeOffsetY * directionY;
  const eyeDistanceSquared = eyeOffsetX ** 2 + eyeOffsetY ** 2;

  return -projectedDistance + Math.sqrt(
    projectedDistance ** 2 + safePupilRadius ** 2 - eyeDistanceSquared
  );
};

const animateEyePositions = (offsetX, offsetY, duration) => {
  gsap.to(leftEye, {
    attr: { cx: leftEyeHome.x + offsetX, cy: leftEyeHome.y + offsetY },
    duration,
    overwrite: true,
    ease: "power2.out"
  });
  gsap.to(rightEye, {
    attr: { cx: rightEyeHome.x + offsetX, cy: rightEyeHome.y + offsetY },
    duration,
    overwrite: true,
    ease: "power2.out"
  });
};

const returnEyesToCenter = () => animateEyePositions(0, 0, eyeReturnDuration);

const followPointer = (event) => {
  const bounds = character.getBoundingClientRect();
  const pointerX = ((event.clientX - bounds.left) / bounds.width) * faceSize;
  const pointerY = ((event.clientY - bounds.top) / bounds.height) * faceSize;
  const distanceX = pointerX - faceCenter;
  const distanceY = pointerY - faceCenter;
  const pointerDistance = Math.hypot(distanceX, distanceY);

  if (pointerDistance === 0) {
    returnEyesToCenter();
    return;
  }

  const directionX = distanceX / pointerDistance;
  const directionY = distanceY / pointerDistance;
  const safeTravelDistance = Math.min(
    getSafeTravelDistance(leftEyeHome, directionX, directionY),
    getSafeTravelDistance(rightEyeHome, directionX, directionY)
  );
  const viewportCenterX = bounds.left + bounds.width / 2;
  const viewportCenterY = bounds.top + bounds.height / 2;
  const farthestX = Math.max(viewportCenterX, window.innerWidth - viewportCenterX);
  const farthestY = Math.max(viewportCenterY, window.innerHeight - viewportCenterY);
  const farthestPointerDistance = Math.hypot(farthestX, farthestY) * (faceSize / bounds.width);
  const distanceRatio = Math.min(pointerDistance / farthestPointerDistance, 1);
  const travelDistance = safeTravelDistance * distanceRatio;

  animateEyePositions(
    directionX * travelDistance,
    directionY * travelDistance,
    eyeFollowDuration
  );
};

const startEyeTracking = () => {
  window.addEventListener("pointermove", followPointer);
  window.addEventListener("pointerleave", returnEyesToCenter);
};

window.EyeTracking = { start: startEyeTracking };
