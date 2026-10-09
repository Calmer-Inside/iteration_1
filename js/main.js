const character = document.querySelector("#character");
const mouth = document.querySelector(".mouth");
const faceColor = document.querySelector(".face-color");
const hands = gsap.utils.toArray(".hand");

const happyMouthPath = "M47 87C47 87 53.6667 96 67 96C80.3333 96 87 87 87 87";
const happyFaceColor = "#FFCC00";
const pageBackgroundColor = "#FFF1B8";
const finalFaceMargin = 24;
const maximumFinalFaceSize = 220;
const finalFaceViewportRatio = 0.32;

const faceRevealDelay = 0.45;
const handsArrivalDelay = 0.2;
const handsArrivalDuration = 0.35;
const handsArrivalStagger = 0.08;
const handsArrivalLiftPercent = -6.38;
const mouthLiftDelay = 0.1;
const mouthLiftDuration = 0.85;
const handsSmileLiftPercent = -31.92;
const colorChangeDelay = 0;
const faceColorChangeDuration = 1.35;
const handsFadeDuration = 1.1;
const finalMoveDuration = 1.65;
const mouthFadeDelay = 0.6;
const mouthFadeDuration = 0.8;
const pageColorChangeDelay = 0.55;
const pageColorChangeDuration = 2.2;

const animation = gsap.timeline({
  delay: faceRevealDelay,
  defaults: { ease: "power2.inOut" }
});

// Let the sad expression appear before the hands reach its mouth corners.
animation.to(hands, {
  opacity: 1,
  yPercent: handsArrivalLiftPercent,
  duration: handsArrivalDuration,
  stagger: handsArrivalStagger
}, `+=${handsArrivalDelay}`);

// Lift the mouth corners into a smile while the hands move upward.
animation.to(hands, { yPercent: handsSmileLiftPercent, duration: mouthLiftDuration }, `+=${mouthLiftDelay}`);
animation.to(mouth, { attr: { d: happyMouthPath }, duration: mouthLiftDuration }, "<");

// Change the face to yellow while the hands fade away.
animation.to(faceColor, {
  fill: happyFaceColor,
  duration: faceColorChangeDuration
}, `+=${colorChangeDelay}`);
animation.to(hands, { opacity: 0, duration: handsFadeDuration }, "<");

// Grow and move the face to the top-right corner, then fade its smile and warm the page.
animation.add(() => {
  const getDockedFacePosition = () => {
    const viewportMargin = Math.min(finalFaceMargin, window.innerWidth * 0.05, window.innerHeight * 0.05);
    const faceSize = Math.min(
      maximumFinalFaceSize,
      window.innerWidth * finalFaceViewportRatio,
      window.innerHeight * finalFaceViewportRatio
    );

    return {
      width: faceSize,
      height: faceSize,
      x: window.innerWidth / 2 - faceSize / 2 - viewportMargin,
      y: -window.innerHeight / 2 + faceSize / 2 + viewportMargin
    };
  };

  const dockFace = (duration) => gsap.to(character, {
    ...getDockedFacePosition(),
    duration,
    ease: "power3.inOut"
  });

  dockFace(finalMoveDuration);
  window.addEventListener("resize", () => dockFace(0.2));

  gsap.to(mouth, {
    opacity: 0,
    delay: mouthFadeDelay,
    duration: mouthFadeDuration,
    ease: "power1.out"
  });

  gsap.to(document.body, {
    backgroundColor: pageBackgroundColor,
    delay: pageColorChangeDelay,
    duration: pageColorChangeDuration,
    ease: "power1.inOut"
  });
});
