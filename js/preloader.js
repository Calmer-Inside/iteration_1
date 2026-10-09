const startPreloader = () => {
  const character = document.querySelector("#character");
  const mouth = document.querySelector(".mouth");
  const faceColor = document.querySelector(".face-color");
  const hands = gsap.utils.toArray(".hand");

  const happyMouthPath = "M47 87C47 87 53.6667 96 67 96C80.3333 96 87 87 87 87";
  const happyFaceColor = "#FFCC00";
  const initialPageBackgroundColor = "#EFEBDC";
  const finalPageBackgroundColor = "#FFF1B8";

  const finalFaceMargin = 24;
  const finalFaceEdgeOvershoot = 62;
  const maximumFinalFaceSize = 220;
  const finalFaceViewportRatio = 0.32;

  const initialBackgroundDuration = 1;
  const faceRevealPause = 0.2;
  const faceRevealDuration = 0.9;
  const handsArrivalDelay = 0.2;
  const handsArrivalDuration = 0.35;
  const handsArrivalStagger = 0.08;
  const handsArrivalLiftPercent = -6.38;
  const smileLiftDelay = 0.1;
  const smileLiftDuration = 0.85;
  const handsSmileLiftPercent = -31.92;
  const faceColorTransitionDuration = 1.35;
  const pageColorTransitionDuration = 2;
  const handsFadeDuration = 1.1;
  const finalFaceMoveDuration = 1.65;
  const mouthFadeDelay = 0.2;
  const mouthFadeDuration = 0.8;

  const getDockedFacePosition = () => {
    const viewportMargin = Math.min(
      finalFaceMargin,
      window.innerWidth * 0.05,
      window.innerHeight * 0.05
    );
    const faceSize = Math.min(
      maximumFinalFaceSize,
      window.innerWidth * finalFaceViewportRatio,
      window.innerHeight * finalFaceViewportRatio
    );

    return {
      width: faceSize,
      height: faceSize,
      x: window.innerWidth / 2 - faceSize / 2 - viewportMargin + finalFaceEdgeOvershoot,
      y: -window.innerHeight / 2 + faceSize / 2 + viewportMargin - finalFaceEdgeOvershoot
    };
  };

  const dockFace = (duration = finalFaceMoveDuration) => {
    gsap.to(character, {
      ...getDockedFacePosition(),
      duration,
      ease: "power3.inOut"
    });
  };

  const startFinalFaceBehavior = () => {
    dockFace();
    window.addEventListener("resize", () => dockFace(0));
    gsap.delayedCall(finalFaceMoveDuration, EyeTracking.start);
    gsap.to(mouth, {
      opacity: 0,
      delay: mouthFadeDelay,
      duration: mouthFadeDuration,
      ease: "power1.out"
    });
  };

  const animation = gsap.timeline({
    defaults: { ease: "power2.inOut" }
  });

  // Rain starts immediately while the background warms and the face appears.
  animation.add(RainEffect.start);
  animation.to(document.body, {
    backgroundColor: initialPageBackgroundColor,
    duration: initialBackgroundDuration,
    ease: "power1.inOut"
  });
  animation.to(character, {
    opacity: 1,
    duration: faceRevealDuration,
    ease: "power1.out"
  }, `+=${faceRevealPause}`);

  // Hands lift the frown into a smile, then fade away.
  animation.to(hands, {
    opacity: 1,
    yPercent: handsArrivalLiftPercent,
    duration: handsArrivalDuration,
    stagger: handsArrivalStagger
  }, `+=${handsArrivalDelay}`);

  animation.addLabel("smile-start", `+=${smileLiftDelay}`);
  animation.add(RainEffect.stop, "smile-start");
  animation.to(hands, {
    yPercent: handsSmileLiftPercent,
    duration: smileLiftDuration
  }, "smile-start");
  animation.to(mouth, {
    attr: { d: happyMouthPath },
    duration: smileLiftDuration
  }, "smile-start");
  animation.addLabel("happy-smile-achieved");

  // Color changes and the face's final movement begin once the smile is formed.
  animation.to(faceColor, {
    fill: happyFaceColor,
    duration: faceColorTransitionDuration
  }, "happy-smile-achieved");
  animation.to(document.body, {
    backgroundColor: finalPageBackgroundColor,
    duration: pageColorTransitionDuration,
    ease: "power1.inOut"
  }, "happy-smile-achieved");
  animation.to(hands, {
    opacity: 0,
    duration: handsFadeDuration
  }, "happy-smile-achieved");
  animation.add(startFinalFaceBehavior, "happy-smile-achieved");
};

window.startPreloader = startPreloader;
