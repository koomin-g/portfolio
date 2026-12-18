"use strict";

// 03. About: sticky 50%에서 시간 기반 전환. 강제 스크롤·이미지 이동 없음.
(() => {
  const track = document.querySelector("#about .about-story-track");
  const scene = track?.querySelector(".about-story");
  if (!scene) return;
  const origin = scene.querySelector(".about-story-content");
  const dimension = scene.querySelector(".about-story-content--dimension");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (value) => Math.min(1, Math.max(0, value));
  let frame = null;
  let activeDimension = false;
  let transitioning = false;
  let transitionTimer = null;

  const setScene = (nextDimension) => {
    activeDimension = nextDimension;
    scene.classList.toggle("is-dimension", nextDimension);
    origin.setAttribute("aria-hidden", String(nextDimension));
    origin.inert = nextDimension;
    dimension.setAttribute("aria-hidden", String(!nextDimension));
    dimension.inert = !nextDimension;
    if (motion.matches) return;
    // 진행 중에는 역전하지 않고 끝까지 완료한 후 최신 위치를 다시 판정한다.
    transitioning = true;
    transitionTimer = window.setTimeout(() => {
      transitioning = false;
      transitionTimer = null;
      schedule();
    }, 400);
  };

  const update = () => {
    frame = null;
    track.style.setProperty("--about-scene-height", `${scene.getBoundingClientRect().height}px`);
    const distance = parseFloat(getComputedStyle(track).getPropertyValue("--about-scroll-distance"));
    const stickyTop = parseFloat(getComputedStyle(scene).top);
    const progress = clamp((stickyTop - track.getBoundingClientRect().top) / distance);
    // 하향50%, 상향48%: 경계 부근24px의 작은 왕복 스크롤은 무시한다.
    const nextDimension = activeDimension ? progress >= 0.48 : progress >= 0.5;
    if (!transitioning && activeDimension !== nextDimension) setScene(nextDimension);
  };
  const schedule = () => {
    if (frame === null) frame = requestAnimationFrame(update);
  };

  const updateMotion = () => {
    scene.style.setProperty("--about-image-duration", motion.matches ? "0ms" : "400ms");
    scene.style.setProperty("--about-text-duration", motion.matches ? "0ms" : "125ms");
    scene.style.setProperty("--about-text-delay", motion.matches ? "0ms" : "125ms");
    if (motion.matches) {
      window.clearTimeout(transitionTimer);
      transitionTimer = null;
      transitioning = false;
    }
    schedule();
  };

  track.classList.add("is-enhanced");
  updateMotion();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  window.addEventListener("pageshow", schedule);
  motion.addEventListener("change", updateMotion);
})();

// 04. Exhibition: 섹션 내부 확대. 다른 섹션의 스크롤·포커스는 가두지 않는다.
(() => {
  const section = document.querySelector("#exhibition");
  const gallery = section?.querySelector(".exhibition-gallery");
  if (!gallery) return;
  const cards = gallery.querySelector(".exhibition-cards");
  const buttons = [...gallery.querySelectorAll(".exhibition-open")];
  const expanded = gallery.querySelector(".exhibition-expanded");
  const close = expanded.querySelector(".exhibition-close");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let selected = null;
  let requestId = 0;

  const updateMotion = () => section.style.setProperty("--exhibition-transition", motion.matches ? "0ms" : "300ms");
  updateMotion();
  motion.addEventListener("change", updateMotion);

  const closeExhibition = () => {
    if (!selected) return;
    requestId += 1;
    cards.inert = false;
    cards.removeAttribute("aria-hidden");
    selected.setAttribute("aria-expanded", "false");
    selected.focus({ preventScroll: true });
    expanded.inert = true;
    expanded.setAttribute("aria-hidden", "true");
    gallery.classList.remove("is-expanded");
    selected = null;
  };

  buttons.forEach((button) => {
    button.addEventListener("click", async () => {
      if (selected) return;
      const currentRequest = ++requestId;
      const card = button.closest(".exhibition-card");
      const image = expanded.querySelector(".exhibition-image");
      const source = card.querySelector(".exhibition-image");
      image.src = source.getAttribute("src");
      image.setAttribute("width", source.getAttribute("width"));
      image.setAttribute("height", source.getAttribute("height"));
      // 로딩이 끝난 이미지로 전환하여 첫 클릭 시 빈 화면이 나타나지 않게 한다.
      selected = button;
      try { await image.decode(); } catch {
        if (currentRequest === requestId) selected = null;
        return;
      }
      if (currentRequest !== requestId) return;
      for (const selector of [".exhibition-number", ".exhibition-name", ".exhibition-subtitle", ".exhibition-summary"]) {
        expanded.querySelector(selector).replaceChildren(...[...card.querySelector(selector).childNodes].map(node => node.cloneNode(true)));
      }
      button.setAttribute("aria-expanded", "true");
      expanded.inert = false;
      expanded.setAttribute("aria-hidden", "false");
      gallery.classList.add("is-expanded");
      close.focus({ preventScroll: true });
      cards.inert = true;
      cards.setAttribute("aria-hidden", "true");
      // Sticky의 현재 감상 위치를 유지한다. 확대/복귀로 페이지를 이동하지 않는다.
    });
  });
  close.addEventListener("click", closeExhibition);
  section.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && selected) {
      event.preventDefault();
      closeExhibition();
    }
  });
})();

// 05-1. VR 메인: 소개 영상과 세 개별 체험의 선택 요청만 제공한다.
(() => {
  const section = document.querySelector("#vr-experience");
  const targets = [...section?.querySelectorAll(".vr-creature") ?? []];
  if (!targets.length) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let pointed = null;
  let focused = null;

  const updateHighlight = () => {
    const active = pointed ?? (focused?.matches(":focus-visible") ? focused : null);
    targets.forEach((target) => target.classList.toggle("is-highlighted", target === active));
  };
  const updateMotion = () => section.style.setProperty("--vr-transition", motion.matches ? "0ms" : "300ms");
  updateMotion();
  motion.addEventListener("change", updateMotion);

  // 후속 단계는 이 이벤트의 detail.experience로 화면을 분기한다.
  // URL·스크롤·레이아웃 및 포커스를 변경하지 않는다.
  const requestExperience = (experience) => {
    section.dispatchEvent(new CustomEvent("vr:request", { bubbles: true, detail: { experience } }));
  };
  const entries = {
    whale: () => requestExperience("whale"),
    jellyfish: () => requestExperience("jellyfish"),
    ecosystem: () => requestExperience("ecosystem"),
    "intro-video": () => section.dispatchEvent(new CustomEvent("vr:intro-request", {
      bubbles: true,
      detail: { content: "intro-video" },
    })),
  };

  targets.forEach((target) => {
    target.addEventListener("pointerenter", () => {
      pointed = target;
      updateHighlight();
    });
    target.addEventListener("pointerleave", () => {
      pointed = null;
      updateHighlight();
    });
    target.addEventListener("focus", () => {
      focused = target.matches(":focus-visible") ? target : null;
      updateHighlight();
    });
    target.addEventListener("blur", () => {
      focused = null;
      updateHighlight();
    });
    const requestContent = () => entries[target.dataset.content ?? target.dataset.experience]?.();
    target.addEventListener("click", requestContent);
    target.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (!event.repeat) requestContent();
    });
  });
})();

// 05-2. VR 공통 수명주기와 고래 전용 모션. 후속 체험은 experiences에 등록한다.
(() => {
  const player = document.querySelector("#vr-player");
  const section = document.querySelector("#vr-experience");
  if (!player || !section) return;
  const viewport = player.querySelector(".vr-player-viewport");
  const exitButton = player.querySelector(".vr-player-exit");
  const fullscreenButton = player.querySelector(".vr-player-fullscreen");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let state = "idle";
  let generation = 0;
  let transitionTimer = null;
  let openingFrame = null;
  let stopExperience = null;
  let returnFocus = null;
  let savedScroll = null;
  let ownsFullscreen = false;
  let suppressFullscreenClose = false;

  // 실제 각도 순서: 측면02_2 → 중간02_3 → 정면02_4. 모션 수치는 독립 조절한다.
  const whaleMotion = {
    angleTransition: 0.18, // 인접 각도 사이180ms. 정지 상태에서는 한 장만 유지한다.
    angleHysteresis: 0.025,
    backgroundRangeX: 12,
    backgroundRangeY: 8,
    backgroundLerp: 0.10,
    backgroundPadding: 6,
    bobAmplitude: 5,
    bobPeriod: 5.5,
  };

  const startWhale = (scene) => {
    const frame = scene.querySelector(".vr-whale-frame");
    const background = scene.querySelector(".vr-whale-background");
    const anchor = scene.querySelector(".vr-whale-anchor");
    const images = [...scene.querySelectorAll(".vr-whale-image")];
    const events = new AbortController();
    const options = { signal: events.signal };
    let animationFrame = null;
    let lastTime = null;
    let elapsed = 0;
    let targetX = 0;
    let targetY = 0;
    let backgroundX = 0;
    let backgroundY = 0;
    let targetAngle = 0;
    let angle = 0;
    let zoom = 1;
    let targetZoom = 1;
    const paintAngle = () => {
      // 빠른0→2 이동도 중간 각도를 통과하며 인접한 두 장만 표시한다.
      images.forEach((image, index) => {
        image.style.opacity = String(Math.max(0, 1 - Math.abs(angle - index)));
      });
    };
    const draw = (time) => {
      animationFrame = null;
      const delta = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, 0.064);
      lastTime = time;
      elapsed += delta;
      if (motion.matches) angle = targetAngle;
      else {
        const distance = targetAngle - angle;
        angle += Math.sign(distance) * Math.min(Math.abs(distance), delta / whaleMotion.angleTransition);
      }
      paintAngle();
      const backgroundBlend = 1 - Math.pow(1 - whaleMotion.backgroundLerp, delta * 60);
      backgroundX += (-targetX * whaleMotion.backgroundRangeX - backgroundX) * backgroundBlend;
      backgroundY += (-targetY * whaleMotion.backgroundRangeY - backgroundY) * backgroundBlend;
      zoom += (targetZoom - zoom) * (1 - Math.exp(-delta / 0.9));
      background.style.transform = 'translate3d(' + backgroundX + 'px,' + backgroundY + 'px,0)';
      const bob = motion.matches ? 0 : Math.sin(elapsed * Math.PI * 2 / whaleMotion.bobPeriod) * whaleMotion.bobAmplitude / zoom;
      anchor.style.transform = 'translate3d(0,' + bob + 'px,0)';
      frame.style.setProperty("--vr-whale-zoom", zoom);
      if (!motion.matches && !document.hidden) animationFrame = window.requestAnimationFrame(draw);
    };
    const updateMotion = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
      lastTime = null;
      if (motion.matches) {
        backgroundX = backgroundY = 0;
        zoom = targetZoom = 1;
        background.style.removeProperty("transform");
        anchor.style.removeProperty("style");
        frame.style.removeProperty("--vr-whale-zoom");
        angle = targetAngle;
        paintAngle();
      } else if (!document.hidden) animationFrame = window.requestAnimationFrame(draw);
    };
    viewport.addEventListener("pointermove", (event) => {
      if (state !== "active" || event.pointerType === "touch") return;
      const bounds = viewport.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      const h = whaleMotion.angleHysteresis;
      // 구간 경계의 미세한 포인터 떨림으로 각도가 반복 전환되지 않도록 완충한다.
      if (targetAngle === 0 && x > 1 / 3 + h) targetAngle = x > 2 / 3 + h ? 2 : 1;
      else if (targetAngle === 1 && x < 1 / 3 - h) targetAngle = 0;
      else if (targetAngle === 1 && x > 2 / 3 + h) targetAngle = 2;
      else if (targetAngle === 2 && x < 2 / 3 - h) targetAngle = x < 1 / 3 - h ? 0 : 1;
      targetX = motion.matches ? 0 : x * 2 - 1;
      // 세로 입력은 배경 시점에만 사용하고 고래 각도에는 반영하지 않는다.
      targetY = motion.matches ? 0 : Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
      if (event.movementX || event.movementY) player.classList.add("is-interacting");
      if (motion.matches) { angle = targetAngle; paintAngle(); }
    }, options);
    viewport.addEventListener("pointerleave", () => {
      targetX = targetY = targetAngle = 0;
      if (motion.matches) { angle = 0; paintAngle(); }
    }, options);
    viewport.addEventListener("wheel", (event) => {
      event.preventDefault();
      if (state !== "active" || motion.matches) return;
      targetZoom = Math.max(1, Math.min(1.08, targetZoom - event.deltaY * 0.0004));
      player.classList.add("is-interacting");
    }, { ...options, passive: false });
    document.addEventListener("visibilitychange", updateMotion, options);
    motion.addEventListener("change", updateMotion, options);
    frame.style.setProperty("--vr-background-overscan", (Math.max(whaleMotion.backgroundRangeX, whaleMotion.backgroundRangeY) + whaleMotion.backgroundPadding) + 'px');
    paintAngle();
    updateMotion();
    player.addEventListener("close", () => {
      anchor.removeAttribute("style");
      images.forEach(image => image.removeAttribute("style"));
    }, { once: true });
    return () => {
      events.abort();
      window.cancelAnimationFrame(animationFrame);
      // 종료 Fade 동안 마지막 각도를 유지하고 native close에서 스타일을 정리한다.
    };
  };

  // VR 소개 영상: 에셋 경로는 HTML의 video[data-src] 한 곳에서 지정한다.
  const startIntro = (scene) => {
    const video = scene.querySelector(".vr-intro-video");
    const status = scene.querySelector(".vr-intro-status");
    const playButton = scene.querySelector(".vr-intro-play");
    const muteButton = player.querySelector(".vr-player-mute");
    const source = video.dataset.src?.trim() ?? "";
    const events = new AbortController();
    const options = { signal: events.signal };
    let stopped = false;
    let failed = false;
    const previousMute = {
      disabled: muteButton.getAttribute("aria-disabled"),
      pressed: muteButton.getAttribute("aria-pressed"),
      title: muteButton.getAttribute("title"),
      text: muteButton.querySelector("span").textContent,
    };
    const setStatus = (message) => {
      status.textContent = message;
      status.hidden = !message;
    };
    const available = () => Boolean(source) && !failed && !video.error;
    const showFallback = () => { video.hidden = true; };
    const fail = () => {
      failed = true;
      video.pause();
      showFallback();
      setStatus("영상을 재생할 수 없습니다.");
      syncControls();
    };
    const syncControls = () => {
      const playing = !video.paused;
      playButton.setAttribute("aria-disabled", String(!available()));
      playButton.setAttribute("aria-pressed", String(playing));
      playButton.querySelector("span").textContent = playing ? "일시정지" : "재생";
      muteButton.setAttribute("aria-disabled", String(!available()));
      muteButton.setAttribute("aria-pressed", String(video.muted));
      muteButton.querySelector("span").textContent = video.muted ? "음소거 해제" : "음소거";
      muteButton.title = available() ? "" : source ? "영상을 불러올 수 없습니다." : "영상 준비 중";
    };
    const play = async () => {
      if (stopped || !available()) return;
      try {
        await video.play();
      } catch (error) {
        if (stopped) return;
        if (error.name === "NotAllowedError") {
          showFallback();
          setStatus("재생 버튼을 눌러 영상을 시작해 주세요.");
          syncControls();
        } else fail();
      }
    };
    playButton.addEventListener("click", () => {
      if (!available() || stopped) return;
      if (video.paused) play();
      else video.pause();
    }, options);
    muteButton.addEventListener("click", () => {
      if (available() && !stopped) video.muted = !video.muted;
    }, options);
    for (const name of ["play", "pause", "volumechange"]) {
      video.addEventListener(name, syncControls, options);
    }
    video.addEventListener("playing", () => { video.hidden = false; setStatus(""); syncControls(); }, options);
    video.addEventListener("waiting", () => { showFallback(); setStatus("영상을 불러오는 중입니다."); }, options);
    video.addEventListener("error", fail, options);
    player.addEventListener("close", () => {
      // Fade가 끝난 뒤 디코더/네트워크를 해제한다. 다음 진입은 항상0초부터 시작한다.
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.hidden = true;
      for (const [attribute, value] of [["aria-disabled", previousMute.disabled], ["aria-pressed", previousMute.pressed], ["title", previousMute.title]]) {
        if (value === null) muteButton.removeAttribute(attribute);
        else muteButton.setAttribute(attribute, value);
      }
      muteButton.querySelector("span").textContent = previousMute.text;
    }, { once: true });
    video.loop = true;
    showFallback();
    if (source) {
      video.src = source;
      video.load();
      setStatus("영상을 불러오는 중입니다.");
      syncControls();
      play();
    } else {
      fail();
      syncControls();
    }
    return () => {
      stopped = true;
      events.abort();
      // 종료 시작에 재생/음성을 멈추고 위치를 초기화한다. Fade 동안 대체 이미지를 유지한다.
      video.pause();
      showFallback();
      video.currentTime = 0;
    };
  };

  const experiences = {
    whale: { title: "고래와의 유영", scene: player.querySelector('[data-vr-scene="whale"]'), start: startWhale },
    intro: { title: "VR 소개 영상", scene: player.querySelector('[data-vr-scene="intro"]'), start: startIntro, trigger: '[data-content="intro-video"]' },
  };
  const updateMotion = () => player.style.setProperty("--vr-player-fade", motion.matches ? "0ms" : "400ms");
  updateMotion();
  motion.addEventListener("change", updateMotion);
  const finishClose = async () => {
    player.classList.remove("is-visible", "is-interacting");
    if (player.open) player.close();
    player.classList.remove("is-intro");
    exitButton.removeAttribute("aria-label");
    player.querySelectorAll("[data-vr-scene]").forEach(scene => { scene.hidden = true; });
    player.querySelectorAll(".vr-whale-frame, .vr-whale-background, .vr-whale-image")
      .forEach(layer => layer.removeAttribute("style"));
    document.documentElement.classList.add("is-vr-restoring");
    document.documentElement.classList.remove("is-vr-active");
    document.documentElement.style.removeProperty("--vr-scrollbar-space");
    if (savedScroll) window.scrollTo({ ...savedScroll, behavior: "instant" });
    returnFocus?.focus({ preventScroll: true });
    // 크기 변경 후 기존 섹션의 예약된 rAF/레이아웃 갱신까지 끝난 위치를 복원한다.
    await new Promise(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve)));
    if (savedScroll) window.scrollTo({ ...savedScroll, behavior: "instant" });
    document.documentElement.classList.remove("is-vr-restoring");
    savedScroll = null;
    returnFocus = null;
    state = "idle";
  };
  const closeExperience = () => {
    if (state === "idle" || state === "closing") return;
    generation += 1;
    window.cancelAnimationFrame(openingFrame);
    window.clearTimeout(transitionTimer);
    if (!player.open) { state = "idle"; return; }
    state = "closing";
    stopExperience?.();
    stopExperience = null;
    player.classList.remove("is-visible");
    transitionTimer = window.setTimeout(async () => {
      if (ownsFullscreen && document.fullscreenElement) {
        ownsFullscreen = false;
        try { await document.exitFullscreen(); } catch { /* 브라우저가 이미 해제했으면 복귀를 계속한다. */ }
      }
      finishClose();
    }, motion.matches ? 0 : 400);
  };
  const openExperience = async (name) => {
    const experience = experiences[name];
    if (!experience || state !== "idle") return;
    state = "loading";
    const request = ++generation;
    const trigger = section.querySelector(experience.trigger ?? `[data-experience="${name}"]`);
    try {
      await Promise.all([...experience.scene.querySelectorAll("img")].map(image => image.decode()));
    } catch {
      if (request === generation) state = "idle";
      return;
    }
    if (request !== generation) return;
    returnFocus = trigger;
    savedScroll = { left: window.scrollX, top: window.scrollY };
    player.querySelector("#vr-player-title").textContent = experience.title;
    experience.scene.hidden = false;
    document.documentElement.style.setProperty("--vr-scrollbar-space", `${window.innerWidth - document.documentElement.clientWidth}px`);
    document.documentElement.classList.add("is-vr-active");
    player.classList.remove("is-interacting");
    player.classList.toggle("is-intro", name === "intro");
    if (name === "intro") exitButton.setAttribute("aria-label", "소개 영상 닫기");
    player.showModal();
    stopExperience = experience.start(experience.scene);
    state = "opening";
    // 닫힌 모달의 opacity0을 먼저 확정해 첫 진입도400ms로 페이드한다.
    player.getBoundingClientRect();
    openingFrame = window.requestAnimationFrame(() => {
      openingFrame = null;
      player.classList.add("is-visible");
      transitionTimer = window.setTimeout(() => { state = "active"; }, motion.matches ? 0 : 400);
    });
  };
  section.addEventListener("vr:request", (event) => openExperience(event.detail?.experience));
  section.addEventListener("vr:intro-request", () => openExperience("intro"));
  exitButton.addEventListener("click", closeExperience);
  player.addEventListener("cancel", (event) => { event.preventDefault(); closeExperience(); });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state === "loading") closeExperience();
  });
  const updateFullscreen = () => {
    const fullscreen = Boolean(document.fullscreenElement);
    fullscreenButton.setAttribute("aria-pressed", String(fullscreen));
    fullscreenButton.setAttribute("aria-label", fullscreen ? "전체화면 해제" : "전체화면");
    fullscreenButton.querySelector("span").textContent = fullscreen ? "전체화면 해제" : "전체화면";
    if (!fullscreen) {
      if (ownsFullscreen && !suppressFullscreenClose && state !== "closing") closeExperience();
      ownsFullscreen = false;
      suppressFullscreenClose = false;
    }
  };
  if (!document.fullscreenEnabled) fullscreenButton.setAttribute("aria-disabled", "true");
  fullscreenButton.addEventListener("click", async () => {
    if (!document.fullscreenEnabled || state === "closing") return;
    try {
      if (document.fullscreenElement) {
        suppressFullscreenClose = true;
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
        ownsFullscreen = true;
      }
    } catch {
      suppressFullscreenClose = false;
      fullscreenButton.title = "이 브라우저에서는 전체화면 전환을 사용할 수 없습니다.";
    }
  });
  document.addEventListener("fullscreenchange", updateFullscreen);
  updateFullscreen();
})();

// 06. Deep Archive: 원본 좌표 카드와 하나의 데이터 기반 상세 패널.
(() => {
  const section = document.querySelector("#deep-archive");
  const dialog = document.querySelector("#archive-dialog");
  if (!section || !dialog) return;
  const targets = [...section.querySelectorAll(".archive-target")];
  const panelPosition = dialog.querySelector(".archive-panel-position");
  const panel = dialog.querySelector(".archive-panel");
  const closeButton = dialog.querySelector(".archive-close");
  const status = section.querySelector(".archive-status");
  const root = document.documentElement;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const creatures = [
    { name: "심해아귀", english: "Deep-sea Anglerfish", image: "./images/archive_panel_01.png", center: 0.404,
      depth: "100 – 4,500 m", size: "최대 약 20 cm", diet: "주로 갑각류", feature: "머리의 발광 돌기를 이용한 먹이 유인" },
    { name: "대왕오징어", english: "Giant Squid", image: "./images/archive_panel_02.png", center: 0.596,
      depth: "약 300 – 1,000 m", size: "최대 약 13 m", diet: "심해 어류, 오징어류", feature: "거대한 눈과 긴 촉수를 이용한 사냥" },
    { name: "발광해파리", english: "Bioluminescent Jellyfish", image: "./images/archive_panel_03.png", center: 0.792,
      depth: "약 500 – 5,000 m", size: "몸체 지름 최대 약 15 cm", diet: "플랑크톤, 소형 갑각류", feature: "생물 발광을 이용한 포식자 교란" },
  ];
  let state = "idle";
  let desired = 0;
  let displayed = 0;
  let savedScroll = null;
  let returnFocus = null;
  let assets = null;
  let timer = null;
  let contentTimer = null;
  let generation = 0;

  const duration = () => motion.matches ? 0 : 400;
  const updateMotion = () => {
    dialog.style.setProperty("--archive-duration", `${duration()}ms`);
    dialog.style.setProperty("--archive-fade-out", motion.matches ? "0ms" : "150ms");
    dialog.style.setProperty("--archive-fade-in", motion.matches ? "0ms" : "250ms");
    section.querySelectorAll(".archive-target").forEach(target => {
      target.style.transitionDuration = motion.matches ? "0ms" : "300ms";
    });
  };
  updateMotion();
  motion.addEventListener("change", updateMotion);

  const prepare = () => {
    if (assets) return assets;
    assets = Promise.all([
      // 패널 장식은 HTML 인라인 SVG다. file://에서 차단되는 fetch를 사용하지 않는다.
      ...creatures.map(async creature => { const image = new Image(); image.src = creature.image; await image.decode(); }),
      dialog.querySelector(".archive-panel-background").decode(),
    ]).catch(error => { assets = null; throw error; });
    return assets;
  };

  const render = () => {
    const creature = creatures[desired];
    displayed = desired;
    dialog.querySelector(".archive-creature-image").src = creature.image;
    dialog.querySelector("#archive-creature-name").textContent = creature.name;
    dialog.querySelector(".archive-creature-en").textContent = creature.english;
    for (const key of ["depth", "size", "diet", "feature"]) dialog.querySelector(`[data-fact="${key}"]`).textContent = creature[key];
    dialog.querySelector(".archive-page").textContent = `0${desired + 1} / 03`;
  };
  const layout = () => {
    if (!dialog.open) return;
    const header = parseFloat(getComputedStyle(root).getPropertyValue("--header-height"));
    const width = dialog.getBoundingClientRect().width;
    const scale = Math.min(1, (window.innerHeight - header - 32) / 840, (width - 32) / 580);
    const left = Math.max(16, Math.min(width - 16 - 580 * scale, width * creatures[displayed].center - 290 * scale));
    dialog.style.setProperty("--archive-panel-scale", scale);
    dialog.style.setProperty("--archive-panel-left", `${left}px`);
    dialog.style.setProperty("--archive-panel-top", `${header + (window.innerHeight - header - 840 * scale) / 2}px`);
  };
  const setOrigin = () => {
    const target = targets.find(node => Number(node.dataset.creature) === displayed).getBoundingClientRect();
    const bounds = panelPosition.getBoundingClientRect();
    const scale = bounds.width / 580;
    panel.style.setProperty("--archive-origin-x", `${(target.left + target.width / 2 - bounds.left - bounds.width / 2) / scale}px`);
    panel.style.setProperty("--archive-origin-y", `${(target.top + target.height / 2 - bounds.top - bounds.height / 2) / scale}px`);
  };
  const open = async (target) => {
    if (state !== "idle") return;
    state = "loading";
    const request = ++generation;
    target.setAttribute("aria-busy", "true");
    status.hidden = true;
    try { await prepare(); } catch {
      if (request === generation) {
        state = "idle";
        status.textContent = "상세 정보를 불러오지 못했습니다. 다시 선택해 주세요.";
        status.hidden = false;
      }
      target.removeAttribute("aria-busy");
      return;
    }
    target.removeAttribute("aria-busy");
    if (request !== generation) return;
    desired = Number(target.dataset.creature);
    returnFocus = target;
    savedScroll = { left: window.scrollX, top: window.scrollY };
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.setProperty("--archive-scrollbar-space", `${scrollbar}px`);
    dialog.style.setProperty("--archive-scrollbar-space", `${scrollbar}px`);
    root.classList.add("is-archive-active");
    render();
    dialog.showModal();
    // 첫 위치 설정은 즉시 적용하고, 선택 카드에서 확대되는 등장만 재생한다.
    panelPosition.style.transition = "none";
    layout();
    panelPosition.getBoundingClientRect();
    setOrigin();
    panel.getBoundingClientRect();
    panelPosition.style.removeProperty("transition");
    state = "opening";
    requestAnimationFrame(() => {
      if (request !== generation || state !== "opening") return;
      dialog.classList.add("is-visible");
      closeButton.focus({ preventScroll: true });
      timer = window.setTimeout(() => {
        if (state !== "opening") return;
        state = "active";
        if (desired !== displayed) switchScene();
      }, duration());
    });
  };
  // 패널 전체가 사라진 뒤 위치와 정보를 교체한다. 오버레이의 is-visible은 유지한다.
  const switchScene = () => {
    state = "switching-out";
    panelPosition.classList.add("is-switching-out");
    panelPosition.getBoundingClientRect();
    contentTimer = window.setTimeout(() => {
      render();
      layout();
      panelPosition.classList.remove("is-switching-out");
      state = "switching-in";
      contentTimer = window.setTimeout(() => {
        state = "active";
        if (desired !== displayed) switchScene();
      }, motion.matches ? 0 : 250);
    }, motion.matches ? 0 : 150);
  };
  const navigate = (step) => {
    if (!["active", "opening", "switching-out", "switching-in"].includes(state)) return;
    desired = (desired + step + creatures.length) % creatures.length;
    // 전환 중 입력은 최신 목적지로 합산하고, 현재 Fade를 끊거나 위치를 먼저 바꾸지 않는다.
    if (state === "active" && desired !== displayed) switchScene();
  };
  const finishClose = async () => {
    state = "restoring";
    dialog.close();
    panelPosition.classList.remove("is-switching-out");
    root.classList.add("is-archive-restoring");
    root.classList.remove("is-archive-active");
    root.style.removeProperty("--archive-scrollbar-space");
    dialog.style.removeProperty("--archive-scrollbar-space");
    if (savedScroll) window.scrollTo({ ...savedScroll, behavior: "instant" });
    returnFocus?.focus({ preventScroll: true });
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    if (savedScroll) window.scrollTo({ ...savedScroll, behavior: "instant" });
    root.classList.remove("is-archive-restoring");
    savedScroll = returnFocus = null;
    state = "idle";
  };
  const close = () => {
    if (state === "closing" || state === "idle" || state === "restoring") return;
    generation += 1;
    window.clearTimeout(timer);
    window.clearTimeout(contentTimer);
    if (!dialog.open) { state = "idle"; return; }
    state = "closing";
    setOrigin();
    dialog.classList.remove("is-visible");
    timer = window.setTimeout(finishClose, duration());
  };
  targets.forEach(target => {
    target.addEventListener("click", () => open(target));
    target.addEventListener("keydown", event => {
      if ((event.key === "Enter" || event.key === " ") && !event.repeat) { event.preventDefault(); open(target); }
    });
  });
  closeButton.addEventListener("click", close);
  dialog.querySelector(".archive-prev").addEventListener("click", () => navigate(-1));
  dialog.querySelector(".archive-next").addEventListener("click", () => navigate(1));
  dialog.addEventListener("cancel", event => { event.preventDefault(); close(); });
  dialog.addEventListener("click", event => { if (event.target === dialog) close(); });
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      navigate(event.key === "ArrowRight" ? 1 : -1);
    }
  });
  window.addEventListener("resize", layout);
})();

// 07. Reservation: 원본 벡터 곡선의 진행 파동과 장식 모션 수명주기.
(() => {
  const section = document.querySelector("#reservation");
  if (!section) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let frameId = 0;
  let lastFrame = null;
  let elapsed = 0;
  let lastParticleFrame = -1;
  const tau = Math.PI * 2;
  const waveSets = [...section.querySelectorAll(".reservation-wave")].map(group => ({
    kind: group.dataset.wave,
    paths: [...group.querySelectorAll("path[d]")].map((node, index) => {
      const original = node.getAttribute("d");
      // 제공된 웨이브는 절대좌표 M/C/S/L/Z로 구성된다. x는 고정하고 각 y만 보정한다.
      const tokens = original.match(/[MCSLZ]|-?(?:\d*\.?\d+)(?:e[-+]?\d+)?/gi).map(value => Number.isFinite(Number(value)) ? Number(value) : value);
      const pairs = [];
      let x = 0;
      let coordinate = 0;
      tokens.forEach((value, slot) => {
        if (typeof value !== "number") return;
        if (coordinate++ % 2 === 0) x = value;
        else pairs.push({ slot, x, y: value });
      });
      const joins = [];
      let previousEnd = null;
      let previousControl = null;
      for (let slot = 0; slot < tokens.length;) {
        const command = tokens[slot++];
        const count = { M: 2, C: 6, S: 4, L: 2, Z: 0 }[command];
        if (command === "C" && previousEnd && previousControl) {
          const dx = tokens[previousEnd] - tokens[previousControl];
          const dy = tokens[previousEnd + 1] - tokens[previousControl + 1];
          const nextDx = tokens[slot] - tokens[previousEnd];
          const nextDy = tokens[slot + 1] - tokens[previousEnd + 1];
          const product = Math.hypot(dx, dy) * Math.hypot(nextDx, nextDy);
          if (Math.abs(dx) > 0.001 && product > 0 && dx * nextDx + dy * nextDy > 0
            && Math.abs(dx * nextDy - dy * nextDx) / product < 0.0005) {
            joins.push({ controlY: slot + 1, endY: previousEnd + 1, previousY: previousControl + 1, ratio: nextDx / dx });
          }
        }
        previousControl = command === "C" || command === "S" ? slot + count - 4 : null;
        previousEnd = count ? slot + count - 2 : null;
        slot += count;
      }
      return { node, original, tokens, pairs, joins, phase: (index % 5) * 0.035 };
    }),
    dots: [...group.querySelectorAll("circle")].map(node => ({ node, x: Number(node.getAttribute("cx")), y: Number(node.getAttribute("cy")) })),
  }));
  const flowGuides = Object.fromEntries(["main", "sub"].map(kind => {
    const node = section.querySelector(`#reservation-flow-${kind}`);
    return [kind, { node, length: node.getTotalLength() }];
  }));
  const flows = [...section.querySelectorAll(".reservation-flow-particle")].map((node, index) => ({
    node, kind: node.dataset.flow, period: (node.dataset.flow === "main" ? 9 : 12) + (index % 4) * 1.3,
    phase: (index * 0.137) % 1, strength: 0.5 + (index % 3) * 0.15,
  }));
  const lights = [1, 2, 3].map((number, index) => {
    const node = section.querySelector(`.reservation-motion--light-point-0${number}`);
    const image = node.querySelector("image");
    return { node, image, x: Number(image.getAttribute("x")) + Number(image.getAttribute("width")) / 2,
      y: Number(image.getAttribute("y")) + Number(image.getAttribute("height")) / 2,
      kind: "main", phase: 0.2 + index * 0.24, period: 12 + index * 2 };
  });
  // 넓은 PNG의 접선 회전 대신 실제 외곽 path 위에 일정 폭의 빛을 합성한다.
  const edgeOutline = section.querySelector("#reservation-Ticket_Outline");
  const edgeLength = edgeOutline.getTotalLength();
  const wrapEdge = distance => ((distance % edgeLength) + edgeLength) % edgeLength;
  const edgePoint = distance => edgeOutline.getPointAtLength(wrapEdge(distance));
  const edgeGlows = [1, 2, 3].map(number => {
    const node = section.querySelector(`.reservation-motion--edge-glow-0${number}`);
    const x = Number(node.dataset.edgeX);
    const y = Number(node.dataset.edgeY);
    const segmentLength = 112 / 32;
    node.querySelectorAll("[data-edge-index]").forEach(segment => {
      const local = (Number(segment.dataset.edgeIndex) - 16) * segmentLength;
      segment.setAttribute("stroke-dasharray", `${segmentLength} ${edgeLength - segmentLength}`);
      segment.dataset.edgeLocal = local;
    });
    // 최초 위치는 시안의 기존 발광 포인트에 대응하는 가장 가까운 테두리 지점이다.
    let distance = 0;
    let best = Infinity;
    const findNearest = (center, step, samples) => {
      for (let index = -samples; index <= samples; index++) {
        const candidate = center + index * step;
        const point = edgePoint(candidate);
        const error = (point.x - x) ** 2 + (point.y - y) ** 2;
        if (error < best) { best = error; distance = wrapEdge(candidate); }
      }
    };
    findNearest(0, edgeLength / 256, 256);
    findNearest(distance, edgeLength / 2048, 8);
    findNearest(distance, edgeLength / 16384, 8);
    return { node, x, y, distance, segments: [...node.querySelectorAll("[data-edge-index]")], filter: section.querySelector(`#reservation-edge-soft-0${number}`) };
  });
  const renderEdge = time => {
    edgeGlows.forEach(glow => {
      const distance = glow.distance + time / 10 * edgeLength;
      // SVG 실제 사용자 단위로 dash와 offset을 맞춘다. 10초에 한 바퀴 시계 방향 순환.
      glow.segments.forEach(segment => {
        segment.setAttribute("stroke-dashoffset", -wrapEdge(distance) - Number(segment.dataset.edgeLocal));
      });
      // 112px 발광 구간 주변만 필터 처리한다. 굴곡에서도 중심선과 blur 폭은 일정하다.
      const samples = Array.from({ length: 17 }, (_, index) => edgePoint(distance - 56 + index * 7));
      const left = Math.min(...samples.map(point => point.x)) - 4;
      const top = Math.min(...samples.map(point => point.y)) - 4;
      glow.filter.setAttribute("x", left);
      glow.filter.setAttribute("y", top);
      glow.filter.setAttribute("width", Math.max(...samples.map(point => point.x)) + 4 - left);
      glow.filter.setAttribute("height", Math.max(...samples.map(point => point.y)) + 4 - top);
    });
  };
  renderEdge(0);
  const displacement = (x, time, kind, phase = 0) => {
    const smooth = value => { const t = Math.max(0, Math.min(1, value)); return t * t * (3 - 2 * t); };
    // 좌측 위상/시간 주기는 그대로 두고 우측의 공간 파장만 약1.54배 길게 만든다.
    const phaseX = x - 0.35 * Math.max(0, x - 730) * smooth((x - 730) / 320);
    const subProgress = Math.max(0, Math.min(1, (x - 1030) / 522));
    const sub = Math.sin(Math.PI * subProgress) * (8 * Math.sin(phaseX / 70 - tau * time / 9 + phase)
      + 3 * Math.sin(phaseX / 145 - tau * time / 13 + phase));
    const rightScale = 1 - 0.45 * smooth((x - 730) / 320);
    if (kind === "sub") return sub * rightScale;
    // 좌측의 기존 파동은 보존하고 절취선 이후 진폭을 줄이며 우측 파동에 위상을 맞춘다.
    const envelope = x <= 730 ? Math.sin(Math.PI * Math.max(0, (x + 35) / 965))
      : Math.sin(Math.PI * 765 / 965) * (1 - smooth((x - 730) / 822));
    const main = envelope * (11 * Math.sin(phaseX / 82 - tau * time / 7 + phase)
      + 3 * Math.sin(phaseX / 145 - tau * time / 11 + phase));
    const blend = smooth((x - 1030) / 220);
    return (main * (1 - blend) + sub * blend) * rightScale;
  };
  const renderWaves = time => {
    const updateDots = time - lastParticleFrame >= 1 / 15;
    waveSets.forEach(wave => {
      wave.paths.forEach(path => {
        const values = [...path.tokens];
        path.pairs.forEach(point => { values[point.slot] = (point.y + displacement(point.x, time, wave.kind, path.phase)).toFixed(2); });
        // 원래 접선이 일치하던 연결점은 변형 후에도 같은 방향을 유지한다.
        path.joins.forEach(join => {
          const endY = Number(values[join.endY]);
          values[join.controlY] = (endY + (endY - Number(values[join.previousY])) * join.ratio).toFixed(2);
        });
        path.node.setAttribute("d", values.join(" "));
      });
      if (updateDots) wave.dots.forEach(dot => dot.node.setAttribute("cy", (dot.y + displacement(dot.x, time, wave.kind)).toFixed(2)));
    });
    if (updateDots) lastParticleFrame = time;
    // 경로 끝에서 투명해진 뒤 재진입하므로 반복 경계에서 빛이 튀지 않는다.
    [...flows, ...lights].forEach(flow => {
      const progress = (time / flow.period + flow.phase) % 1;
      const guide = flowGuides[flow.kind];
      const point = guide.node.getPointAtLength(guide.length * progress);
      const y = point.y + displacement(point.x, time, flow.kind);
      const rightFade = flow.kind === "main" ? 1 - 0.83 * Math.max(0, Math.min(1, (point.x - 730) / 822)) : 0.85;
      const opacity = Math.sin(Math.PI * progress) ** 2 * rightFade;
      if (flow.image) {
        flow.node.setAttribute("transform", `translate(${(point.x - flow.x).toFixed(2)} ${(y - flow.y).toFixed(2)})`);
        flow.image.setAttribute("opacity", opacity.toFixed(3));
      } else {
        flow.node.setAttribute("cx", point.x.toFixed(2));
        flow.node.setAttribute("cy", y.toFixed(2));
        flow.node.setAttribute("opacity", (opacity * flow.strength).toFixed(3));
      }
    });
  };
  const restoreWaves = () => {
    waveSets.forEach(wave => {
      wave.paths.forEach(path => path.node.setAttribute("d", path.original));
      wave.dots.forEach(dot => dot.node.setAttribute("cy", dot.y));
    });
    flows.forEach(flow => flow.node.setAttribute("opacity", "0"));
    lights.forEach(light => { light.node.removeAttribute("transform"); light.image.removeAttribute("opacity"); });
    renderEdge(0);
  };
  const animate = now => {
    if (lastFrame === null) lastFrame = now;
    if (now - lastFrame >= 1000 / 30) {
      elapsed += Math.min((now - lastFrame) / 1000, 0.1);
      lastFrame = now;
      renderWaves(elapsed);
      renderEdge(elapsed);
    }
    frameId = requestAnimationFrame(animate);
  };
  const update = () => {
    const active = visible && !document.hidden && !reducedMotion.matches;
    section.classList.toggle("is-motion-reduced", reducedMotion.matches);
    section.classList.toggle("is-motion-active", active);
    if (active && !frameId) frameId = requestAnimationFrame(animate);
    else if (!active && frameId) { cancelAnimationFrame(frameId); frameId = 0; lastFrame = null; }
    if (reducedMotion.matches) restoreWaves();
  };
  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    update();
  });
  observer.observe(section);
  reducedMotion.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  section.querySelectorAll(".reservation-choice").forEach(button => {
    button.addEventListener("click", event => {
      // URL/폼/팝업이 확정되기 전에는 임의의 예약 동작을 만들지 않는다.
      if (button.getAttribute("aria-disabled") === "true") event.preventDefault();
    });
  });
  update();
})();
