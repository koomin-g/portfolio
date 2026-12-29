"use strict";

const contentErrorMessage = "콘텐츠를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
// playing 직후에도 첫 프레임이 화면에 전달될 때까지 대표 이미지를 유지한다.
const onVideoFrame = (video, show) => {
  const reveal = () => {
    if (!video.paused && !video.error && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) show();
  };
  if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(reveal);
  else requestAnimationFrame(() => requestAnimationFrame(reveal));
};
const reportContentError = (status, failed) => {
  status.textContent = failed ? contentErrorMessage : "";
  status.hidden = !failed;
};
const decodeOnDemand = image => {
  if (image.dataset.src && !image.src) {
    image.src = resolvedImage(image.dataset.src);
  }
  return decodeImage(image);
};
// 화면에 가까워지거나 키보드로 바로 진입할 때 한 번만 준비한다.
const prepareNearby = (section, prepare) => {
  if (abyssionCapture) return prepare();
  const start = () => {
    observer.disconnect();
    section.removeEventListener("focusin", start);
    prepare();
  };
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) start();
  }, { rootMargin: "1200px 0px" });
  observer.observe(section);
  section.addEventListener("focusin", start);
};

// 기존 장면/슬라이드 초기화 뒤에 준비한다. 현재 화면의 텍스트는 다시 숨기지 않는다.
queueMicrotask(() => {
  if (abyssionCapture) return;
  if (!("IntersectionObserver" in window) || !Element.prototype.animate || !CSS.supports("translate", "0px 0px")) return;
  const root = document.documentElement;
  if (root.hasAttribute("data-text-reveal-controller")) return;
  root.dataset.textRevealController = "initializing";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const records = [];
  const events = new AbortController();
  let observer;
  let resetObserver;
  let activation;
  let stopped = false;
  let lastScrollY = window.scrollY;
  let downward = true;

  // CSS 상태를 먼저 바꾼 뒤 효과를 제거해 종료/취소 시에도 중간 프레임이 남지 않는다.
  const release = (record, state) => {
    record.generation += 1;
    record.state = state;
    record.element.dataset.textReveal = state;
    const animations = [...record.animations];
    record.animations.clear();
    animations.forEach(animation => animation.cancel());
  };
  const show = record => release(record, "shown");
  const arm = record => {
    if (stopped || motion.matches) return show(record);
    if (record.state !== "armed") release(record, "armed");
  };
  const inViewport = box => box.top < innerHeight && box.bottom > 0 && box.left < innerWidth && box.right > 0;
  const active = record => !record.watch.inert && record.watch.getAttribute("aria-hidden") !== "true";
  const failOpen = () => {
    stopped = true;
    observer?.disconnect();
    resetObserver?.disconnect();
    activation?.disconnect();
    events.abort();
    records.forEach(show);
    root.dataset.textRevealController = "failed";
  };
  const reveal = record => {
    if (stopped || record.state !== "armed" || !record.visible || !active(record)) return;
    if (!inViewport(record.element.getBoundingClientRect())) return;
    if (motion.matches || document.hidden) return show(record);
    try {
      const style = getComputedStyle(record.element);
      const duration = parseFloat(style.getPropertyValue("--text-reveal-duration"));
      const step = parseFloat(style.getPropertyValue("--text-reveal-step"));
      const distance = parseFloat(style.getPropertyValue("--text-reveal-distance"));
      const easing = style.getPropertyValue("--text-reveal-easing").trim();
      const start = record.direction === "right" ? `${-distance}px 0px`
        : `0px ${record.direction === "down" ? -distance : distance}px`;
      // 방금 활성화된 About/전시만 기존 부모 Fade의 시작 지연에 맞춘다.
      const parentDelay = parseFloat(style.transitionDelay) * 1000 || 0;
      const activationDelay = record.activatedAt === null ? 0
        : Math.max(0, parentDelay - (performance.now() - record.activatedAt));
      const generation = ++record.generation;
      let remaining = record.items.length;
      record.items.forEach(({ element, order }) => {
        const animation = element.animate([
          { opacity: 0, translate: start },
          { opacity: 1, translate: "0px 0px" }
        ], { duration, delay: activationDelay + order * step, easing, fill: "both" });
        animation.id = "text-reveal";
        record.animations.add(animation);
        animation.finished.then(() => {
          if (generation !== record.generation) return;
          remaining -= 1;
          if (!remaining) show(record);
        }, () => {
          if (generation === record.generation) show(record);
        });
      });
      record.state = "running";
      record.element.dataset.textReveal = "running";
    } catch {
      // 초기화가 일부만 완료됐더라도 기존 텍스트 표시 상태로 모두 복구한다.
      failOpen();
    }
  };

  try {
    const add = (selector, direction, orders, watchSelector) => {
      document.querySelectorAll(selector).forEach(element => {
        element.classList.add("text-reveal-group");
        element.dataset.textRevealDirection = direction;
        const watch = watchSelector ? element.closest(watchSelector) : element;
        records.push({ element, watch, direction, state: "shown", side: "inside", generation: 0, visible: false, activatedAt: null,
          active: !watch.inert && watch.getAttribute("aria-hidden") !== "true", animations: new Set(),
          items: [...element.children].map((child, index) => ({ element: child, order: orders[index] ?? index })) });
      });
    };
    add(".about-intro, .exhibition-intro, .vr-intro", "up", [0, 1, 2]);
    add(".about-story-content", "right", [0, 0, 1, 2]);
    add(".exhibition-caption", "down", [0, 0, 1, 2], ".exhibition-card");
    add(".archive-copy", "right", [0, 1, 2]);
    add(".reservation-heading, .floor-heading", "down", [0, 1, 2]);

    const byElement = new Map(records.map(record => [record.element, record]));
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const record = byElement.get(entry.target);
        // 콜백이 늦게 도착해도 현재 위치를 확인해 화면 밖에서 재생하지 않는다.
        const box = record.element.getBoundingClientRect();
        record.visible = inViewport(box);
        if (record.visible) {
          const from = record.side;
          record.side = "inside";
          if (from === "above" || !downward) show(record);
          else reveal(record);
        } else {
          record.side = box.bottom <= 0 ? "above" : "below";
          if (record.side === "above" || record.state === "running") show(record);
        }
      }
    }, { threshold: 0 });
    // 경계의 미세 왕복에는 재무장하지 않는다. 화면 하단+40px 밖으로 완전히 나가야 한다.
    resetObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) continue;
        const record = byElement.get(entry.target);
        if (record.element.getBoundingClientRect().top < innerHeight + 40) continue;
        record.visible = false;
        record.side = "below";
        arm(record);
      }
    }, { rootMargin: "0px 0px 40px 0px", threshold: 0 });
    activation = new MutationObserver(() => {
      for (const record of records) {
        const next = active(record);
        if (record.active === next) continue;
        record.active = next;
        if (next) {
          record.activatedAt = performance.now();
          reveal(record);
        } else if (record.state === "running") show(record);
      }
    });
    for (const record of records) {
      const box = record.element.getBoundingClientRect();
      record.visible = inViewport(box);
      record.side = record.visible ? "inside" : box.bottom <= 0 ? "above" : "below";
      // 중간 위치 복원/느린 초기화 때 이미 보이는 문장을 숨겼다가 다시 등장시키지 않는다.
      if (motion.matches || record.side === "above" || (record.visible && active(record))) show(record);
      else arm(record);
      observer.observe(record.element);
      resetObserver.observe(record.element);
      if (record.element.matches(".about-story-content, .exhibition-caption")) {
        activation.observe(record.watch, { attributes: true, attributeFilter: ["inert", "aria-hidden"] });
      }
    }
    root.dataset.textRevealController = "ready";
    // 멀리 건너뛴 뒤 상향 복귀하는 경우도 구분한다. 좌표 읽기/비교만 하며 레이아웃은 측정하지 않는다.
    window.addEventListener("scroll", () => {
      const current = window.scrollY;
      if (current !== lastScrollY) downward = current > lastScrollY;
      lastScrollY = current;
    }, { passive: true, signal: events.signal });
    motion.addEventListener("change", () => {
      for (const record of records) {
        if (!motion.matches && record.element.getBoundingClientRect().top >= innerHeight + 40) arm(record);
        else show(record);
      }
    }, { signal: events.signal });
    document.addEventListener("visibilitychange", () => {
      for (const record of records) {
        if (record.state === "running" || (!document.hidden && inViewport(record.element.getBoundingClientRect()))) show(record);
      }
    }, { signal: events.signal });
    window.addEventListener("pageshow", event => {
      if (event.persisted) records.filter(record => inViewport(record.element.getBoundingClientRect())).forEach(show);
    }, { signal: events.signal });
  } catch {
    failOpen();
  }
});

// 03. About: sticky 50%에서 시간 기반 전환. 강제 스크롤·이미지 이동 없음.
(() => {
  const track = document.querySelector("#about .about-story-track");
  const scene = track?.querySelector(".about-story");
  if (!scene) return;
  const origin = scene.querySelector(".about-story-content");
  const dimension = scene.querySelector(".about-story-content--dimension");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 600px)");
  const clamp = (value) => Math.min(1, Math.max(0, value));
  let frame = null;
  let activeDimension = false;
  let transitioning = false;
  let transitionTimer = null;

  const video = scene.querySelector(".about-dimension-video");
  if (abyssionCapture) return;
  const poster = scene.querySelector(".about-story-image--dimension img");
  const preparePoster = () => {
    if (!poster.src) poster.src = poster.dataset.src;
  };
  if (mobile.matches) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      preparePoster();
      observer.disconnect();
    }, { rootMargin: "400px 0px" });
    observer.observe(scene);
  } else {
    preparePoster();
  }
  let visible = false;
  let shouldPlay = false;

  const showPoster = () => video.classList.remove("is-playing");
  const syncVideo = () => {
    const play = activeDimension && visible && !document.hidden && !motion.matches;
    if (motion.matches) showPoster();
    if (play === shouldPlay) return;
    shouldPlay = play;
    if (!play) {
      video.autoplay = false;
      video.pause();
      return;
    }
    // 첫 장면과 메인 비주얼 로딩 중에는 MP4를 요청하지 않는다.
    video.autoplay = true;
    const source = getDeferredVideoSource(video);
    if (video.getAttribute("src") !== source) video.src = source;
    video.play().catch((error) => {
      if (error.name !== "AbortError") showPoster();
    });
  };

  video.addEventListener("playing", () => onVideoFrame(video, () => {
    if (shouldPlay) video.classList.add("is-playing");
  }));
  video.addEventListener("error", showPoster);
  document.addEventListener("visibilitychange", syncVideo);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncVideo();
  }).observe(scene);

  const setScene = (nextDimension) => {
    if (nextDimension) preparePoster();
    activeDimension = nextDimension;
    scene.classList.toggle("is-dimension", nextDimension);
    origin.setAttribute("aria-hidden", String(nextDimension));
    origin.inert = nextDimension;
    dimension.setAttribute("aria-hidden", String(!nextDimension));
    dimension.inert = !nextDimension;
    syncVideo();
    if (motion.matches) return;
    // 진행 중에는 역전하지 않고 끝까지 완료한 후 최신 위치를 다시 판정한다.
    transitioning = true;
    transitionTimer = window.setTimeout(() => {
      transitioning = false;
      transitionTimer = null;
      schedule();
    }, 400);
  };

  let distance, stickyTop;
  const measureScene = () => {
    const sceneHeight = scene.getBoundingClientRect().height;
    track.style.setProperty("--about-scene-height", `${sceneHeight}px`);
    if (mobile.matches) {
      track.style.setProperty("--about-scroll-distance", `${Math.min(720, Math.max(360, sceneHeight))}px`);
    } else {
      track.style.removeProperty("--about-scroll-distance");
    }
    distance = parseFloat(getComputedStyle(track).getPropertyValue("--about-scroll-distance"));
    stickyTop = parseFloat(getComputedStyle(scene).top);
    schedule();
  };
  const update = () => {
    frame = null;
    const progress = clamp((stickyTop - track.getBoundingClientRect().top) / distance);
    // 하향50%, 상향48%: 경계 부근24px의 작은 왕복 스크롤은 무시한다.
    const nextDimension = activeDimension ? progress >= 0.48 : progress >= 0.5;
    if (!transitioning && activeDimension !== nextDimension) setScene(nextDimension);
  };
  const schedule = () => {
    if (frame === null) frame = requestAnimationFrame(update);
  };

  const updateMotion = () => {
    syncVideo();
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
  measureScene();
  updateMotion();
  // 화면 회전이나 뒤늦은 서체·반응형 스타일 적용 후 실제 장면 높이와 시작점을 다시 읽는다.
  if ("ResizeObserver" in window) {
    const resize = new ResizeObserver(measureScene);
    resize.observe(scene);
    resize.observe(track.closest("#about"));
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", measureScene);
  window.addEventListener("load", measureScene);
  window.addEventListener("pageshow", measureScene);
  motion.addEventListener("change", updateMotion);
})();

// 04. Exhibition: PC 미리보기와 영상 모달, Tablet/Mobile 슬라이드.
(() => {
  const section = document.querySelector("#exhibition");
  const gallery = section?.querySelector(".exhibition-gallery");
  if (!gallery) return;
  const cards = gallery.querySelector(".exhibition-cards");
  const buttons = [...gallery.querySelectorAll(".exhibition-open")];
  const expanded = gallery.querySelector(".exhibition-expanded");
  const close = expanded.querySelector(".exhibition-close");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const slider = window.matchMedia("(max-width: 1024px)");
  const mobile = window.matchMedia("(max-width: 600px)");
  const slides = [...cards.children];
  const controls = gallery.querySelector(".exhibition-controls");
  const bars = controls.querySelectorAll(".exhibition-bars span");
  const page = controls.querySelector("output");
  const playback = controls.querySelector(".exhibition-playback");
  const formatPage = value => String(value).padStart(2, "0");
  let index = 0;
  let start = null;
  let visible = false;
  let paused = motion.matches;
  let timer;
  let touching = false;
  const pointers = new Set();

  const videos = slides.map(slide => slide.querySelector("video"));
  const screen = expanded.querySelector(".exhibition-screen");
  const poster = screen.querySelector("img");
  const details = screen.querySelector(".exhibition-details-copy");
  let hovered = null;
  let preview = null;
  let selected = null;
  let closing = false;
  let scrollTop = 0;

  const loadVideo = (video, preload) => {
    video.preload = preload;
    const source = getDeferredVideoSource(video);
    if (video.getAttribute("src") !== source) video.src = source;
  };

  // 미리보기 전환은 먼저 이전 영상을 멈추고, 실제 재생이 시작된 뒤 사진을 가린다.
  const syncPreview = () => {
    if (abyssionCapture) return;
    const next = visible && !document.hidden && !motion.matches && !selected
      ? (slider.matches ? videos[index] : hovered)
      : null;
    if (preview === next) return;
    if (preview) {
      preview.pause();
      preview.parentElement.classList.remove("is-playing");
    }
    preview = next;
    if (!next) return;
    loadVideo(next, "auto");
    next.play().catch(() => {
      if (preview === next && next.paused) next.parentElement.classList.remove("is-playing");
    });
  };

  videos.forEach((video, i) => {
    slides[i].addEventListener("pointerenter", event => {
      if (slider.matches || event.pointerType === "touch") return;
      hovered = video;
      syncPreview();
    });
    slides[i].addEventListener("pointerleave", () => {
      if (hovered === video) hovered = null;
      syncPreview();
    });
    video.addEventListener("playing", () => onVideoFrame(video, () => {
      if (selected === video) {
        screen.classList.add("is-ready");
      } else if (preview === video) {
        slides[i].classList.add("is-playing");
        // 모바일은 빠른 스크롤 중 다음 영상까지 요청하지 않도록 실제 전환 시 로드한다.
        const next = videos[(i + 1) % videos.length];
        if (slider.matches && !mobile.matches && !paused && !next.src) loadVideo(next, "metadata");
      }
    }));
    video.addEventListener("error", () => {
      slides[i].classList.remove("is-playing");
      if (selected === video) {
        screen.classList.remove("is-ready");
      }
    });
  });

  const closeExhibition = () => {
    if (!selected || closing) return;
    closing = true;
    selected.pause();
    expanded.classList.remove("is-visible");
    window.setTimeout(() => {
      const i = videos.indexOf(selected);
      expanded.close();
      document.documentElement.classList.remove("is-exhibition-active");
      screen.classList.remove("is-ready");
      selected.muted = true;
      slides[i].querySelector("img").after(selected);
      selected = null;
      closing = false;
      if (!slider.matches) {
        buttons[i].focus({ preventScroll: true });
        window.scrollTo({ top: scrollTop, behavior: "instant" });
      }
      syncPreview();
    }, motion.matches || slider.matches ? 0 : 400);
  };

  // 모든 전환과 조작 종료는 같은 타이머를 다시 예약한다.
  const scheduleSlide = () => {
    clearTimeout(timer);
    if (abyssionCapture) return;
    if (!slider.matches || !visible || document.hidden || paused || pointers.size || touching) return;
    timer = setTimeout(() => showSlide(1), 6000);
  };

  const showSlide = (step) => {
    if (!slider.matches) return;
    index = (index + step + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.inert = i !== index;
      bars[i].classList.toggle("is-current", i === index);
    });
    page.value = formatPage(index + 1) + " / " + formatPage(slides.length);
    syncPreview();
    scheduleSlide();
  };

  let observer;
  const onVisibility = ([entry]) => {
    visible = entry.isIntersecting;
    syncPreview();
    scheduleSlide();
  };

  const syncGallery = () => {
    start = null;
    touching = false;
    pointers.clear();
    visible = false;
    hovered = null;
    syncPreview();
    clearTimeout(timer);
    observer?.disconnect();
    controls.hidden = !slider.matches;
    if (slider.matches) {
      closeExhibition();
      showSlide(0);
    } else {
      slides.forEach(slide => { slide.inert = false; });
    }
    observer = new IntersectionObserver(onVisibility, { rootMargin: `-${mobile.matches ? 50 : 80}px 0px 0px` });
    observer.observe(cards);
  };
  const setPaused = value => {
    paused = value;
    playback.classList.toggle("is-paused", paused);
    playback.setAttribute("aria-label", paused ? "자동 재생 시작" : "자동 재생 일시 정지");
    scheduleSlide();
  };
  const updateMotion = () => {
    setPaused(Boolean(abyssionCapture) || motion.matches);
    section.style.setProperty("--exhibition-transition", motion.matches ? "0ms" : "300ms");
    if (motion.matches && selected) {
      selected.pause();
      screen.classList.remove("is-ready");
    }
    syncPreview();
  };
  updateMotion();
  motion.addEventListener("change", updateMotion);
  syncGallery();
  slider.addEventListener("change", syncGallery);
  mobile.addEventListener("change", () => { if (slider.matches) syncGallery(); });
  controls.firstElementChild.addEventListener("click", () => showSlide(-1));
  controls.querySelector(".exhibition-next").addEventListener("click", () => showSlide(1));
  playback.addEventListener("click", () => setPaused(!paused));
  document.addEventListener("visibilitychange", () => {
    syncPreview();
    scheduleSlide();
  });
  gallery.addEventListener("pointerdown", event => {
    if (!slider.matches) return;
    pointers.add(event.pointerId);
    clearTimeout(timer);
  });
  const endInteraction = event => {
    if (pointers.delete(event.pointerId)) scheduleSlide();
  };
  window.addEventListener("pointerup", endInteraction);
  window.addEventListener("pointercancel", endInteraction);

  // 세로 pan-y로 pointercancel이 발생해도 실제 손가락을 뗄 때까지 모바일 자동 재생을 멈춘다.
  gallery.addEventListener("touchstart", () => {
    if (!mobile.matches) return;
    touching = true;
    clearTimeout(timer);
  }, { passive: true });
  const endTouch = event => {
    if (!touching || event.touches.length) return;
    touching = false;
    scheduleSlide();
  };
  window.addEventListener("touchend", endTouch, { passive: true });
  window.addEventListener("touchcancel", endTouch, { passive: true });

  cards.addEventListener("pointerdown", event => {
    if (!slider.matches || event.pointerType === "mouse") return;
    start = event.isPrimary ? event : null;
    if (start) cards.setPointerCapture(event.pointerId);
  });
  cards.addEventListener("pointercancel", () => { start = null; });
  cards.addEventListener("pointerup", event => {
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      showSlide(dx < 0 ? 1 : -1);
    }
  });

  buttons.forEach((button, i) => {
    button.addEventListener("click", () => {
      if (slider.matches || selected) return;
      scrollTop = window.scrollY;
      selected = videos[i];
      syncPreview();
      hovered = null;
      poster.src = slides[i].querySelector("img").src;
      // 카드의 줄바꿈과 언어 속성은 유지하고 모달 제목에는 고유 ID를 사용한다.
      const copy = slides[i].querySelector(".exhibition-caption").cloneNode(true);
      const title = copy.querySelector("h3");
      expanded.dataset.exhibition = formatPage(i + 1);
      title.id = "exhibition-expanded-title";
      details.replaceChildren(...copy.children);
      expanded.setAttribute("aria-labelledby", title.id);
      // 같은 요소를 옮겨 버퍼와 재생 위치를 유지한다.
      poster.after(selected);
      selected.muted = true;
      document.documentElement.classList.add("is-exhibition-active");
      expanded.showModal();
      expanded.getBoundingClientRect();
      expanded.classList.add("is-visible");
      if (!motion.matches) {
        const video = selected;
        loadVideo(video, "auto");
        video.play().catch(() => {
          if (selected === video && video.paused) screen.classList.remove("is-ready");
        });
      }
    });
  });

  close.addEventListener("click", closeExhibition);
  expanded.addEventListener("cancel", event => {
    event.preventDefault();
    closeExhibition();
  });
  expanded.addEventListener("click", event => {
    if (event.target === expanded) closeExhibition();
  });
})();

// 05-1. VR 메인: 소개 영상과 세 개별 체험의 선택 요청만 제공한다.
(() => {
  const section = document.querySelector("#vr-experience");
  const targets = [...section?.querySelectorAll(".vr-creature") ?? []];
  if (!targets.length) return;
  const compact = window.matchMedia("(max-width: 1024px)");
  const mobile = window.matchMedia("(max-width: 600px)");
  const artwork = section.querySelector(".vr-targets");
  const padPaths = section.querySelector("#vr-tablet-paths").content;
  const desktopViewBox = artwork.getAttribute("viewBox");
  const desktopPaths = targets.map(target => [...target.children].map(path => path.cloneNode(true)));
  const syncTargets = () => {
    artwork.setAttribute("viewBox", compact.matches ? "0 0 1086 1448" : desktopViewBox);
    targets.forEach((target, index) => {
      const key = target.dataset.content ? "data-content" : "data-experience";
      const source = compact.matches
        ? padPaths.querySelector(`[${key}="${target.getAttribute(key)}"]`).children
        : desktopPaths[index];
      target.replaceChildren(...[...source].map(path => path.cloneNode(true)));
      target.classList.remove("is-highlighted");
    });
  };
  if (compact.matches) syncTargets();
  compact.addEventListener("change", syncTargets);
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
    "intro-video": () => section.dispatchEvent(new CustomEvent("vr:intro-request", {
      bubbles: true,
      detail: { content: "intro-video" },
    })),
  };

  targets.forEach((target) => {
    target.addEventListener("pointerenter", event => {
      if (mobile.matches && event.pointerType === "touch") return;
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
    const requestContent = () => {
      if (mobile.matches) { pointed = null; focused = null; updateHighlight(); }
      entries[target.dataset.content ?? target.dataset.experience]?.();
    };
    target.addEventListener("click", requestContent);
    target.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (!event.repeat) requestContent();
    });
  });
})();

// 05-2. VR 공통 수명주기와 영상 재생. 후속 체험은 experiences에 등록한다.
(() => {
  const player = document.querySelector("#vr-player");
  const section = document.querySelector("#vr-experience");
  if (!player || !section) return;
  const exitButton = player.querySelector(".vr-player-exit");
  const fullscreenButton = player.querySelector(".vr-player-fullscreen");
  const compact = window.matchMedia("(max-width: 1024px)");
  const tabletGuide = player.querySelector(".vr-tablet-guide");
  const defaultTabletGuide = tabletGuide.textContent;
  const lookGuide = player.querySelector(".vr-player-look-guide p");
  const wheelGuide = lookGuide.textContent;
  const status = section.querySelector(".content-error");
  const background = section.querySelector(".vr-background");
  const syncBackgroundError = () => reportContentError(status, background.complete && !background.naturalWidth);
  background.addEventListener("error", syncBackgroundError);
  background.addEventListener("load", syncBackgroundError);
  syncBackgroundError();
  const syncTabletGuide = () => { tabletGuide.hidden = !compact.matches; };
  syncTabletGuide();
  compact.addEventListener("change", syncTabletGuide);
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

  const viewport = player.querySelector(".vr-player-viewport");
  const revealFirstVideoFrame = (video, options) => {
    video.addEventListener("playing", () => {
      const reveal = () => { if (!video.error) video.classList.add("is-ready"); };
      if (video.requestVideoFrameCallback) {
        const frame = video.requestVideoFrameCallback(reveal);
        options.signal.addEventListener("abort", () => video.cancelVideoFrameCallback(frame), { once: true });
      } else {
        // 구형 브라우저에서는 다음 페인트까지 대표 이미지를 유지한다.
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (!options.signal.aborted) reveal();
        }));
      }
    }, { ...options, once: true });
  };
  const bindPlaybackKey = (toggle, options) => {
    player.addEventListener("keydown", (event) => {
      if (event.code !== "Space" && event.key !== " ") return;
      // 포커스된 컨트롤의 기본 클릭과 페이지 스크롤을 함께 막는다.
      event.preventDefault();
      if (!event.repeat) toggle();
    }, options);
  };
  const startView = (scene) => {
    const video = scene.querySelector(".vr-view-video");
    const poster = scene.querySelector(".vr-view-fallback");
    const errorStatus = scene.querySelector(".vr-intro-status");
    reportContentError(errorStatus, false);
    const mute = player.querySelector(".vr-player-mute");
    const originalTitle = mute.title;
    const events = new AbortController();
    const options = { signal: events.signal };
    const playbar = scene.querySelector(".vr-tablet-playbar");
    const playButton = playbar.querySelector("button");
    let zoom = 1.03;
    let frame = null;
    const syncPlayback = () => {
      playButton.setAttribute("aria-pressed", String(!video.paused));
      playButton.querySelector("span").textContent = video.paused ? "재생" : "일시정지";
    };
    const togglePlayback = () => {
      if (video.paused) video.play().catch(() => { /* 재생이 거부되면 일시정지를 유지한다. */ });
      else video.pause();
    };
    const syncTabletPlayback = () => {
      playbar.hidden = !compact.matches;
      if (compact.matches) {
        zoom = 1.03;
        video.style.removeProperty("transform");
        poster.style.removeProperty("transform");
      }
    };
    syncTabletPlayback();
    compact.addEventListener("change", syncTabletPlayback, options);
    playButton.addEventListener("click", togglePlayback, options);
    video.addEventListener("play", syncPlayback, options);
    video.addEventListener("pause", syncPlayback, options);
    bindPlaybackKey(togglePlayback, options);
    const renderView = () => {
      frame = null;
      if (compact.matches) video.style.removeProperty("transform");
      else video.style.transform = `scale(${zoom})`;
      poster.style.transform = video.style.transform;
    };
    const scheduleView = () => {
      if (frame === null) frame = requestAnimationFrame(renderView);
    };
    viewport.addEventListener("wheel", (event) => {
      if (compact.matches || event.ctrlKey) return;
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 800 : 1);
      zoom = Math.max(1.03, Math.min(1.16, zoom - delta * 0.0003));
      scheduleView();
    }, { ...options, passive: false });

    // 최초 프레임 이후에는 반복 경계와 버퍼링 중에도 마지막 화면을 유지한다.
    revealFirstVideoFrame(video, options);
    video.addEventListener("error", () => {
      video.classList.remove("is-ready");
      reportContentError(errorStatus, true);
    }, options);

    const syncMute = () => {
      mute.setAttribute("aria-pressed", String(video.muted));
      mute.querySelector("span").textContent = video.muted ? "음소거 해제" : "음소거";
    };
    mute.title = "";
    mute.setAttribute("aria-disabled", "false");
    mute.addEventListener("click", () => {
      video.muted = !video.muted;
      syncMute();
    }, options);
    syncMute();
    video.src = getDeferredVideoSource(video);
    video.load();
    if (compact.matches) video.play().catch(syncPlayback);
    return () => {
      events.abort();
      cancelAnimationFrame(frame);
      video.pause();
      playbar.hidden = true;
      // 종료 페이드가 끝날 때까지 마지막 화면을 유지한다.
      player.addEventListener("close", () => {
        video.classList.remove("is-ready");
        video.style.removeProperty("transform");
        poster.style.removeProperty("transform");
        // 소스를 해제하고 load()로 재생 위치와 버퍼를 초기화한다.
        video.removeAttribute("src");
        video.load();
        video.muted = true;
        mute.title = originalTitle;
        mute.setAttribute("aria-disabled", "true");
        mute.removeAttribute("aria-pressed");
        mute.querySelector("span").textContent = "음소거";
      }, { once: true });
    };
  };

  // VR 소개 영상: 에셋 경로는 HTML의 video[data-src] 한 곳에서 지정한다.
  const startIntro = (scene) => {
    const video = scene.querySelector(".vr-intro-video");
    const status = scene.querySelector(".vr-intro-status");
    const playButton = scene.querySelector(".vr-intro-play");
    const muteButton = player.querySelector(".vr-player-mute");
    const source = getDeferredVideoSource(video)?.trim() ?? "";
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
    const fail = () => {
      failed = true;
      video.pause();
      video.hidden = true;
      setStatus(contentErrorMessage);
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
      muteButton.title = available() ? "" : "영상을 불러올 수 없습니다.";
    };
    const play = async () => {
      if (stopped || !available()) return;
      try {
        await video.play();
      } catch (error) {
        if (!stopped && error.name !== "AbortError") syncControls();
      }
    };
    const togglePlayback = () => {
      if (!available() || stopped) return;
      if (video.paused) play();
      else video.pause();
    };
    playButton.addEventListener("click", togglePlayback, options);
    bindPlaybackKey(togglePlayback, options);
    muteButton.addEventListener("click", () => {
      if (available() && !stopped) video.muted = !video.muted;
    }, options);
    for (const name of ["play", "pause", "volumechange"]) {
      video.addEventListener(name, syncControls, options);
    }
    revealFirstVideoFrame(video, options);
    video.addEventListener("error", fail, options);
    player.addEventListener("close", () => {
      // Fade가 끝난 뒤 디코더/네트워크를 해제한다. 다음 진입은 항상0초부터 시작한다.
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.classList.remove("is-ready");
      for (const [attribute, value] of [["aria-disabled", previousMute.disabled], ["aria-pressed", previousMute.pressed], ["title", previousMute.title]]) {
        if (value === null) muteButton.removeAttribute(attribute);
        else muteButton.setAttribute(attribute, value);
      }
      muteButton.querySelector("span").textContent = previousMute.text;
    }, { once: true });
    video.loop = true;
    if (compact.matches) video.muted = true;
    video.hidden = false;
    setStatus("");
    if (source) {
      video.src = source;
      video.load();
      syncControls();
      play();
    } else {
      fail();
      syncControls();
    }
    return () => {
      stopped = true;
      events.abort();
      // 종료 페이드 동안 현재 화면을 유지한다.
      video.pause();
    };
  };

  const experiences = {
    whale: { title: "고래와의 유영", scene: player.querySelector('[data-vr-scene="whale"]'), start: startView },
    jellyfish: { title: "해파리의 군무", scene: player.querySelector('[data-vr-scene="jellyfish"]'), start: startView },
    intro: { title: "VR 소개 영상", scene: player.querySelector('[data-vr-scene="intro"]'), start: startIntro, trigger: '[data-content="intro-video"]' },
  };
  const updateMotion = () => player.style.setProperty("--vr-player-fade", motion.matches ? "0ms" : "400ms");
  updateMotion();
  motion.addEventListener("change", updateMotion);
  const finishClose = async () => {
    player.classList.remove("is-visible");
    if (player.open) player.close();
    player.classList.remove("is-intro");
    player.querySelectorAll("[data-vr-scene]").forEach(scene => { scene.hidden = true; });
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
      syncBackgroundError();
      await Promise.all([...experience.scene.querySelectorAll("img")].map(decodeOnDemand));
    } catch {
      if (request === generation) {
        state = "idle";
        reportContentError(status, true);
      }
      return;
    }
    if (request !== generation) return;
    returnFocus = trigger;
    savedScroll = { left: window.scrollX, top: window.scrollY };
    player.querySelector("#vr-player-title").textContent = experience.title;
    tabletGuide.textContent = name === "intro" ? defaultTabletGuide : "깊은 바닷속 생명체의 움직임을 감상해 보세요.";
    lookGuide.textContent = name === "intro" ? defaultTabletGuide : wheelGuide;
    experience.scene.hidden = false;
    document.documentElement.style.setProperty("--vr-scrollbar-space", `${window.innerWidth - document.documentElement.clientWidth}px`);
    document.documentElement.classList.add("is-vr-active");
    player.classList.toggle("is-intro", name === "intro");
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
    if (event.key !== "Escape" || state === "idle") return;
    event.preventDefault();
    closeExperience();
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
        await viewport.requestFullscreen();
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
  const tablet = window.matchMedia(document.querySelector('link[href="./css/tablet.css"]').media);
  const mobile = window.matchMedia("(max-width: 600px)");
  const compact = () => mobile.matches || tablet.matches;
  const scrollArea = dialog.querySelector(".archive-panel-scroll");
  const scene = section.querySelector(".archive-scene");
  const artwork = scene.querySelector("image");
  // PC 하단 장식은 SVG가 실제로 불러온 배경을 공유한다.
  artwork.addEventListener("load", () => {
    const url = new URL(artwork.href.baseVal, document.baseURI);
    section.style.setProperty("--archive-background", `url("${url.href}")`);
  });
  const cards = [...scene.querySelectorAll(".archive-card image")];
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let entered = false;
  let tabletEntered = false;
  let mobileEntered = false;
  const hasEntered = () => mobile.matches ? mobileEntered : tablet.matches ? tabletEntered : entered;
  const markEntered = () => {
    if (mobile.matches) mobileEntered = true;
    else if (tablet.matches) tabletEntered = true;
    else entered = true;
  };
  let inView = false;
  let ready = false;
  let sceneVersion = 0;

  const reveal = () => {
    if (hasEntered() || !inView || !ready) return;
    markEntered();
    observer.disconnect();
    scene.classList.remove("is-waiting");
    if (!motion.matches) scene.classList.add("is-entering");
  };
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    reveal();
  });
  // 스크롤보다 먼저 Tab으로 진입한 경우 포커스 표시를 기다리지 않게 한다.
  scene.addEventListener("focusin", event => {
    if (!event.target.matches(":focus-visible")) return;
    markEntered();
    observer.disconnect();
    scene.classList.remove("is-waiting", "is-entering");
  });
  scene.addEventListener("animationend", event => {
    if (event.animationName === "archive-enter" && event.target === cards[2].parentElement) {
      scene.classList.remove("is-entering");
    }
  });
  motion.addEventListener("change", () => {
    if (motion.matches) scene.classList.remove("is-entering");
  });
  const desktopPoints = targets.map(target => target.getAttribute("points"));
  const desktopRects = cards.map(image => ["x", "y", "width", "height"].map(name => Number(image.getAttribute(name))));
  // 같은 WebP의 비율/원근을 유지하고 기존 태블릿 시안의 세 중심에 배치한다.
  const tabletRects = [[0, 510, 580], [300, 315.5, 636.12], [710, 495, 367.285]];
  const tabletPoints = desktopPoints.map((points, i) => {
    const [x, y, width] = desktopRects[i];
    const [left, top, size] = tabletRects[i];
    const scale = size / width;
    return points.split(" ").map(point => {
      const [px, py] = point.split(",").map(Number);
      return `${left + (px - x) * scale},${top + (py - y) * scale}`;
    }).join(" ");
  });
  // 터치가 남긴 :hover 대신 실제 마우스 포인터가 있는 패널만 발광한다.
  targets.forEach(target => {
    target.addEventListener("pointerenter", event => {
      if (tablet.matches && event.pointerType === "mouse") target.parentElement.classList.add("is-mouse-hover");
    });
    const clearHover = () => target.parentElement.classList.remove("is-mouse-hover");
    target.addEventListener("pointerleave", clearHover);
    target.addEventListener("pointercancel", clearHover);
    target.addEventListener("pointerdown", event => { if (event.pointerType !== "mouse") clearHover(); });
  });
  // 기존 모바일 viewport와 시안의 상단 중앙 / 하단 좌우 구도를 유지한다.
  const mobileRects = [[0, 700, 455], [220, 515, 570], [565, 710, 294]];
  const mobilePoints = desktopPoints.map((points, i) => {
    const [x, y, width] = desktopRects[i];
    const [left, top, size] = mobileRects[i];
    const scale = size / width;
    return points.split(" ").map(point => {
      const [px, py] = point.split(",").map(Number);
      return `${left + (px - x) * scale},${top + (py - y) * scale}`;
    }).join(" ");
  });
  const syncScene = () => {
    const version = ++sceneVersion;
    const desktop = !compact();
    // SVG의 그리기 순서가 쌓임 순서다. 아귀와 해파리를 오징어 앞에 둔다.
    const backCard = cards[1].parentElement;
    if (artwork.nextElementSibling !== backCard) artwork.after(backCard);
    observer.disconnect();
    inView = ready = false;
    scene.classList.remove("is-entering");
    const waiting = !abyssionCapture && !hasEntered();
    scene.classList.toggle("is-waiting", waiting);
    const pad = tablet.matches;
    const [width, height] = mobile.matches ? [860, 1360] : pad ? [1086, 1449] : [1671, 941];
    scene.setAttribute("viewBox", mobile.matches ? "0 236 860 1360" : `0 0 ${width} ${height}`);
    artwork.setAttribute("width", width);
    artwork.setAttribute("height", height);
    if (mobile.matches) artwork.setAttribute("y", 236);
    else artwork.removeAttribute("y");
    artwork.setAttribute("preserveAspectRatio", desktop ? "xMidYMid slice" : "xMidYMid meet");
    const background = mobile.matches ? "./images/archive_bk_mobile.webp" : pad ? "./images/archive_bk_pad.webp" : "./images/archive_bk.webp";
    artwork.setAttribute("href", resolvedImage(background));
    cards.forEach((image, i) => {
      image.parentElement.classList.remove("is-mouse-hover");
      const rect = [...desktopRects[i]];
      if (compact()) {
        const [x, y, width] = (mobile.matches ? mobileRects : tabletRects)[i];
        rect.splice(0, 4, x, y, width, rect[3] * width / rect[2]);
      }
      ["x", "y", "width", "height"].forEach((name, j) => image.setAttribute(name, rect[j]));
      image.setAttribute("href", resolvedImage(image.dataset.src));
    });
    if (waiting) {
      observer.observe(compact() ? scene : section);
      // 느린 로딩에서도 세 패널의 순서와 시간차를 유지한다.
      Promise.allSettled([artwork, ...cards].map(image => {
        return image.decode ? decodeImage(image) : preloadImage(image.getAttribute("href"));
      })).then(() => {
        if (version !== sceneVersion) return;
        ready = true;
        reveal();
      });
    }
    scrollArea.tabIndex = mobile.matches ? 0 : -1;
    const points = mobile.matches ? mobilePoints : pad ? tabletPoints : desktopPoints;
    targets.forEach(target => target.setAttribute("points", points[target.dataset.creature]));
  };
  prepareNearby(section, () => {
    syncScene();
    tablet.addEventListener("change", syncScene);
    mobile.addEventListener("change", syncScene);
  });
  const panelPosition = dialog.querySelector(".archive-panel-position");
  const panel = dialog.querySelector(".archive-panel");
  const closeButton = dialog.querySelector(".archive-close");
  const status = section.querySelector(".archive-status");
  const root = document.documentElement;
  const creatures = [
    { name: "심해아귀", english: "Deep-sea Anglerfish", image: "./images/archive_panel_01.webp", center: 0.404,
      depth: "100 – 4,500 m", size: "최대 약 20 cm", diet: "주로 갑각류", feature: "머리의 발광 돌기를 이용한 먹이 유인" },
    { name: "대왕오징어", english: "Giant Squid", image: "./images/archive_panel_02.webp", center: 0.596,
      depth: "약 300 – 1,000 m", size: "최대 약 13 m", diet: "심해 어류, 오징어류", feature: "거대한 눈과 긴 촉수를 이용한 사냥" },
    { name: "발광해파리", english: "Bioluminescent Jellyfish", image: "./images/archive_panel_03.webp", center: 0.792,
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

  const duration = () => motion.matches ? 0 : (compact() ? 500 : 400);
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
  tablet.addEventListener("change", updateMotion);
  mobile.addEventListener("change", updateMotion);

  const prepare = () => {
    if (assets) return assets;
    assets = Promise.all([
      // 패널 장식은 HTML 인라인 SVG다. file://에서 차단되는 fetch를 사용하지 않는다.
      ...creatures.map(creature => preloadImage(creature.image)),
      decodeOnDemand(dialog.querySelector(".archive-panel-background")),
    ]).catch(error => { assets = null; throw error; });
    return assets;
  };

  const render = () => {
    const creature = creatures[desired];
    if (mobile.matches) scrollArea.scrollTop = 0;
    displayed = desired;
    panel.dataset.creature = displayed;
    dialog.querySelector(".archive-creature-image").src = resolvedImage(creature.image);
    dialog.querySelector("#archive-creature-name").textContent = creature.name;
    dialog.querySelector(".archive-creature-en").textContent = creature.english;
    for (const key of ["depth", "size", "diet", "feature"]) dialog.querySelector(`[data-fact="${key}"]`).textContent = creature[key];
    dialog.querySelector(".archive-page").textContent = `0${desired + 1} / 03`;
  };
  const layout = () => {
    if (!dialog.open) return;
    const header = tablet.matches ? 0 : parseFloat(getComputedStyle(root).getPropertyValue("--header-height"));
    const width = dialog.getBoundingClientRect().width;
    const scale = Math.min(1, (window.innerHeight - header - 32) / 840, (width - 32) / 580);
    const center = tablet.matches ? 0.5 : creatures[displayed].center;
    const left = Math.max(16, Math.min(width - 16 - 580 * scale, width * center - 290 * scale));
    dialog.style.setProperty("--archive-panel-scale", scale);
    dialog.style.setProperty("--archive-panel-left", `${left}px`);
    dialog.style.setProperty("--archive-panel-top", `${header + (window.innerHeight - header - 840 * scale) / 2}px`);
  };
  const setOrigin = () => {
    if (mobile.matches) return;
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
      // 투명해진 패널을 다음 생물의 출발점에 놓은 뒤 진입 전환을 시작한다.
      if (compact()) {
        panel.style.transition = "none";
        panel.getBoundingClientRect();
        panel.style.removeProperty("transition");
      }
      panelPosition.classList.remove("is-switching-out");
      state = "switching-in";
      contentTimer = window.setTimeout(() => {
        state = "active";
        if (desired !== displayed) switchScene();
      }, compact() ? duration() : (motion.matches ? 0 : 250));
    }, tablet.matches ? duration() : (motion.matches ? 0 : 150));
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
    // 고정 경로는 문서에서 분리해 매 프레임 SVG 쓰기 후 레이아웃 계산을 피한다.
    const node = section.querySelector(`#reservation-flow-${kind}`).cloneNode(false);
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
  const tablet = window.matchMedia(document.querySelector('link[href="./css/tablet.css"]').media);
  const mobile = window.matchMedia(document.querySelector('link[href="./css/mobile.css"]').media);
  const portrait = () => mobile.matches || tablet.matches;
  const createEdgeRenderer = () => {
    const edgeOutline = section.querySelector(mobile.matches ? "#mobile-outline" : tablet.matches ? "#pad-outline" : "#reservation-Ticket_Outline");
    const guide = edgeOutline.cloneNode(false);
    const edgeLength = guide.getTotalLength();
    const wrapEdge = distance => ((distance % edgeLength) + edgeLength) % edgeLength;
    const edgePoint = distance => guide.getPointAtLength(wrapEdge(distance));
    const edgeGlows = [1, 2, 3].map(number => {
      const node = section.querySelector(`.reservation-motion--edge-glow-0${number}`);
      const [x, y] = portrait() ? [[490, 2], [149, 878], [490, 878]][number - 1]
        : [Number(node.dataset.edgeX), Number(node.dataset.edgeY)];
      const segmentLength = 112 / 32;
      node.querySelectorAll("[data-edge-index]").forEach(segment => {
        segment.setAttribute("d", edgeOutline.getAttribute("d"));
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
    return time => {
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
  };
  let renderEdge = createEdgeRenderer();
  const refreshEdge = () => {
    renderEdge = createEdgeRenderer();
    renderEdge(reducedMotion.matches ? 0 : elapsed);
  };
  mobile.addEventListener("change", refreshEdge);
  tablet.addEventListener("change", refreshEdge);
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
      // 세로 티켓의 SVG use는 메인 파동만 참조한다.
      if (portrait() && wave.kind === "sub") return;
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
  if (abyssionCapture) {
    elapsed = 3.4;
    renderWaves(elapsed);
    renderEdge(elapsed);
    return;
  }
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
  observer.observe(section.querySelector(".reservation-ticket"));
  reducedMotion.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  const choices = section.querySelectorAll(".reservation-choice");
  const clearHover = () => choices.forEach(button => button.classList.remove("is-mouse-over"));
  tablet.addEventListener("change", clearHover);
  mobile.addEventListener("change", clearHover);
  choices.forEach(button => {
    const updateHover = event => {
      if (!portrait()) return;
      if (event.pointerType === "mouse") button.classList.add("is-mouse-over");
      else clearHover();
    };
    button.addEventListener("pointerenter", updateHover);
    button.addEventListener("pointermove", updateHover);
    button.addEventListener("pointerleave", () => button.classList.remove("is-mouse-over"));
    button.addEventListener("click", event => {
      // URL/폼/팝업이 확정되기 전에는 임의의 예약 동작을 만들지 않는다.
      if (button.getAttribute("aria-disabled") === "true") event.preventDefault();
    });
  });
  update();
})();

// 11-1-3-3. VR 소개 영역과 이미지 상단의 장식 레이어를 정렬한다.
(() => {
  const track = document.querySelector(".vr-track");
  const section = track?.closest(".vr-experience");
  const flow = section?.querySelector(".vr-deep-flow");
  const intro = section?.querySelector(".vr-intro");
  const stage = track?.querySelector(".vr-stage");
  const image = stage?.querySelector(".vr-background");
  if (!flow || !intro || !image) return;

  const compact = matchMedia("(max-width: 1024px)");
  const flowArt = flow.querySelector(".vr-deep-flow-art");
  const readingSpots = flowArt.querySelectorAll("#vr-flow-reading-mask ellipse");
  const alignReadingMask = artBox => {
    const introBox = intro.getBoundingClientRect();
    const range = document.createRange();
    const unitX = flowArt.viewBox.baseVal.width / artBox.width;
    const unitY = flowArt.viewBox.baseVal.height / artBox.height;
    const boxes = [...intro.children].map(text => {
      range.selectNodeContents(text);
      const ink = range.getBoundingClientRect();
      const box = text.getBoundingClientRect();
      // 등장 모션의 일시적인 이동을 제외한 실제 문구 위치에 맞춘다.
      return [
        (introBox.left + text.offsetLeft + ink.left - box.left + ink.width / 2 - artBox.left) * unitX,
        (introBox.top + text.offsetTop + ink.top - box.top + ink.height / 2 - artBox.top) * unitY,
        (ink.width / 2 + 44) * unitX,
        (ink.height / 2 + 22) * unitY
      ];
    });
    readingSpots.forEach((ellipse, index) => {
      const [cx, cy, rx, ry] = boxes[index];
      ellipse.setAttribute("cx", cx);
      ellipse.setAttribute("cy", cy);
      ellipse.setAttribute("rx", rx);
      ellipse.setAttribute("ry", ry);
    });
  };
  flow.querySelectorAll(".vr-flow-specks circle").forEach((speck, index) => {
    speck.style.setProperty("--vr-flow-speck-phase", `${-((index * 1.618) % 6.65)}s`);
  });
  const alignBackground = () => {
    const sectionTop = section.getBoundingClientRect().top;
    const height = track.getBoundingClientRect().top - sectionTop;
    section.style.setProperty("--vr-flow-intro-height", `${height}px`);
    if (compact.matches) {
      const artBox = flowArt.getBoundingClientRect();
      const rise = sectionTop - flow.getBoundingClientRect().top;
      if (artBox.width && artBox.height) {
        section.style.setProperty("--vr-flow-shift-y", `${rise * flowArt.viewBox.baseVal.height / artBox.height}px`);
        alignReadingMask(artBox);
      }
    }
    if (!image.naturalWidth || !image.naturalHeight) return;
    const imageBox = image.getBoundingClientRect();
    if (!imageBox.width || !imageBox.height) return;
    const stageBox = stage.getBoundingClientRect();
    track.style.setProperty("--vr-water-scene-offset", `${stageBox.top - imageBox.top}px`);
    section.style.setProperty("--vr-flow-image-gap", `${Math.max(0, imageBox.top - stageBox.top)}px`);
    stage.style.setProperty("--vr-image-bottom-gap", `${Math.max(0, stageBox.bottom - imageBox.bottom)}px`);
  };
  alignBackground();
  image.addEventListener("load", alignBackground);
  window.addEventListener("resize", alignBackground);
  compact.addEventListener("change", alignBackground);
  document.fonts?.ready.then(() => { if (compact.matches) alignBackground(); });
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(alignBackground);
    observer.observe(intro);
    observer.observe(image);
    observer.observe(stage);
  }

  if (!("IntersectionObserver" in window)) return;
  if (abyssionCapture) return;
  const visible = new Set();
  const update = () => {
    const active = !document.hidden && visible.has(flow);
    track.classList.toggle("is-water-visible", active);
    flow.classList.toggle("is-flow-visible", active);
  };
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    }
    update();
  }, { rootMargin: "-50px 0px 0px" });
  observer.observe(flow);
  document.addEventListener("visibilitychange", update);
})();

// 11-1-3-3. 소개글 장식은 About 트랙의 실제 양 끝에 맞춘다.
(() => {
  const track = document.querySelector(".about-story-track");
  if (!track) return;

  const aboutWires = [
    [[20, .32, 2.75, .16], [157, .81, 3.2, .37]],
    [[177, 1.48, 3.85, .63], [26, .47, 3.05, .84]]
  ];
  const createSvg = (name, attributes) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  };
  const addStop = (gradient, offset, color, opacity) => {
    gradient.append(createSvg("stop", { offset, "stop-color": color, "stop-opacity": opacity }));
  };
  const starPlacement = {
    about: {
      emphasis: true, counts: [13, 11], ranges: [[2.5, 32], [77, 97.5]], top: 4, bottom: 96,
      tabletCounts: [9, 8], mobileCounts: [5, 4], mobileRanges: [[3.6, 6], [94, 96.4]]
    },
    exhibition: { counts: [8, 9], ranges: [[2, 29], [71, 98]], top: 4, bottom: 95 }
  };
  const starTablet = matchMedia("(max-width: 1024px)");
  const starMobile = matchMedia("(max-width: 600px)");
  const starReducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const between = (low, high) => low + Math.random() * (high - low);

  const createStars = intro => {
    const placement = starPlacement[intro];
    const { emphasis } = placement;
    const svg = createSvg("svg", { class: "intro-wireframe-stars", focusable: "false" });
    if (emphasis) {
      const definitions = createSvg("defs", {});
      [["white", "#f0faff"], ["cyan", "#bceeff"]].forEach(([name, core]) => {
        const glow = createSvg("radialGradient", { id: `about-star-${name}` });
        addStop(glow, 0, core, 1);
        addStop(glow, .38, core, .95);
        addStop(glow, .57, "#70bcff", .36);
        addStop(glow, 1, "#61b5ff", 0);
        definitions.append(glow);
      });
      svg.append(definitions);
    }
    const marks = placement.counts.flatMap((count, side) => Array.from({ length: count }, (_, index) => {
      const cross = !emphasis && index % 4 === 1;
      const accent = emphasis && index % 4 === 1 && (index + side) % 3 !== 0;
      const glow = emphasis ? accent : cross && (index + side + 1) % 3 === 1;
      const tint = ["#79aeda", "#8ed6f4", "#daeeff"][(index + side) % 3];
      const classNames = ["intro-wireframe-star"];
      if (glow) classNames.push("intro-wireframe-star--glow");
      if (emphasis) classNames.push("intro-wireframe-star--about");
      if (accent) classNames.push("intro-wireframe-star--accent");
      const mark = createSvg("svg", {
        class: classNames.join(" "),
        width: 8, height: 8
      });
      if (emphasis) {
        const color = accent || (index + side) % 3 === 1 ? "white" : "cyan";
        mark.append(createSvg("circle", {
          cx: 0, cy: 0, r: accent ? between(4.1, 5.7) : between(1.9, 3.55),
          fill: `url(#about-star-${color})`
        }));
      } else if (cross) {
        const size = between(1.45, 2.8);
        const stem = size * 1.18;
        mark.append(createSvg("path", {
          d: `M${-size} 0 L-.32 -.32 L0 ${-stem} L.32 -.32 L${size} 0 L.32 .32 L0 ${stem} L-.32 .32 Z`,
          fill: tint
        }));
      } else {
        mark.append(createSvg("circle", { cx: 0, cy: 0, r: between(.42, .84), fill: tint }));
      }
      svg.append(mark);
      return { mark, side, index, cross, accent, y: null, animation: null };
    }));
    return { svg, marks, placement };
  };

  const stopStar = star => {
    star.animation?.cancel();
    star.animation = null;
  };

  const playStar = (star, placement, density, range, first) => {
    const band = (placement.bottom - placement.top) / density;
    const low = placement.top + band * star.index;
    const high = low + band;
    const middle = (low + high) / 2;
    const useTop = star.y === null ? Math.random() < .5 : star.y >= middle;
    // 첫 프레임과 마지막 프레임 모두 투명하므로 이때만 좌표를 바꾼다.
    star.y = useTop ? between(low, middle - 2) : between(middle + 2, high);
    star.mark.setAttribute("x", `${between(...range)}%`);
    star.mark.setAttribute("y", `${star.y}%`);

    const { emphasis } = placement;
    const peak = emphasis
      ? (star.accent ? between(.95, 1) : between(.66, .93))
      : (star.cross ? between(.42, .72) : between(.25, .57));
    const frames = [
      { opacity: 0, easing: "ease-out" },
      { opacity: peak, offset: emphasis ? between(.15, .25) : between(.34, .52), easing: "ease-in-out" },
      { opacity: 0 }
    ];
    const target = emphasis ? star.mark.firstElementChild : star.mark;
    if (abyssionCapture) {
      // 기존 반짝임의 정점부터 잔광까지 서로 다른 시점에 정지한다.
      const phase = frames[1].offset + ((star.index + star.side) % 4) * .09;
      star.animation = target.animate(frames, { duration: 1000, fill: "both" });
      star.animation.pause();
      star.animation.currentTime = phase * 1000;
      return;
    }
    const delay = emphasis
      ? (first ? star.index * 25 + between(15, 210) : between(30, 145))
      : (first ? star.index * 55 + between(25, 360) : between(75, 430));
    const animation = target.animate(frames, {
      duration: emphasis ? between(720, 1340) : between(800, 1800),
      delay,
      fill: "both"
    });
    star.animation = animation;
    animation.finished.then(() => {
      if (star.animation !== animation) return;
      animation.cancel();
      playStar(star, placement, density, range, false);
    }, () => {});
  };

  const updateStars = ({ marks, placement }, visible) => {
    if (!Element.prototype.animate) return;
    const counts = starMobile.matches ? placement.mobileCounts ?? [3, 2]
      : starTablet.matches ? placement.tabletCounts ?? [6, 5] : placement.counts;
    const ranges = starMobile.matches ? placement.mobileRanges ?? [[1.4, 6.3], [93.8, 98.3]]
      : starTablet.matches ? [[1.8, 15], [88.5, 98]] : placement.ranges;
    marks.forEach(star => {
      if (abyssionCapture) star.mark.style.display = star.index < counts[star.side] ? "" : "none";
      if (!visible || (!abyssionCapture && starReducedMotion.matches) || star.index >= counts[star.side]) stopStar(star);
      else if (!star.animation) playStar(star, placement, counts[star.side], ranges[star.side], true);
    });
  };

  const drawAboutLights = (side, wires) => {
    const svg = createSvg("svg", {
      class: `intro-wireframe-side intro-wireframe-side--${side}`,
      viewBox: "0 0 200 320",
      preserveAspectRatio: "none",
      focusable: "false"
    });
    const definitions = createSvg("defs", {});
    const gradientId = `about-falling-light-${side}`;
    const gradient = createSvg("linearGradient", {
      id: gradientId, gradientUnits: "userSpaceOnUse", x1: 0, y1: -100, x2: 0, y2: 0
    });
    const trail = side === "left" ? "#4598e5" : "#5bbbea";
    addStop(gradient, 0, trail, 0);
    addStop(gradient, .45, trail, .25);
    addStop(gradient, .8, trail, .66);
    addStop(gradient, 1, "#b6e6ff", 1);
    definitions.append(gradient);
    svg.append(definitions);

    wires.forEach(([x, length, time, phase]) => {
      const beam = createSvg("path", {
        class: "about-falling-light", d: `M${x} -100 V0`,
        stroke: `url(#${gradientId})`, "stroke-width": length > 1 ? 1.8 : 1.2,
        "stroke-linecap": "round", "vector-effect": "non-scaling-stroke"
      });
      beam.style.setProperty("--curtain-time", `${time}s`);
      beam.style.setProperty("--curtain-delay", `${-time * phase}s`);
      beam.style.setProperty("--curtain-length", length);
      beam.style.setProperty("--curtain-brightness", length > 1 ? .86 : .7);
      beam.style.setProperty("--curtain-rest", `${320 * phase}px`);
      svg.append(beam);
    });
    return svg;
  };

  const drawCurtain = () => {
    const svg = createSvg("svg", {
      class: "exhibition-curtain", viewBox: "0 0 1000 320",
      preserveAspectRatio: "none", focusable: "false"
    });
    const definitions = createSvg("defs", {});
    const palette = [
      ["#367bdc", "#77bafa"],
      ["#4999dd", "#8de3fd"],
      ["#6bb0e8", "#dfedff"],
      ["#626ed6", "#b5bdff"]
    ];
    palette.forEach(([trail, tip], index) => {
      const gradient = createSvg("linearGradient", {
        id: `exhibition-curtain-light-${index}`, gradientUnits: "userSpaceOnUse",
        x1: 0, y1: -100, x2: 0, y2: 0
      });
      addStop(gradient, 0, trail, 0);
      addStop(gradient, .4, trail, .24);
      addStop(gradient, .78, trail, .64);
      addStop(gradient, 1, tip, 1);
      definitions.append(gradient);
    });
    svg.append(definitions);

    // 그룹마다 간격을 달리하고, 좁은 화면에서도 남는 선은 바깥쪽부터 고르게 배치한다.
    const positions = [
      [25, 46, 91, 126, 155, 220, 247, 296, 36, 74, 132, 195, 310, 43, 111, 147, 241, 270],
      [973, 944, 919, 872, 846, 809, 759, 712, 961, 937, 896, 854, 724, 951, 860, 837, 791, 751, 689]
    ];
    positions.forEach((side, sideIndex) => {
      const group = createSvg("g", {
        class: `exhibition-curtain-side exhibition-curtain-side--${sideIndex ? "right" : "left"}`
      });
      side.forEach((x, index) => {
        const bright = (index + sideIndex * 2) % 5 === 1;
        const tint = bright ? 2 : (index + sideIndex) % 6 === 3 ? 3 : (index + sideIndex) % 2;
        const beam = createSvg("path", {
          class: bright ? "exhibition-curtain-beam exhibition-curtain-beam--glow" : "exhibition-curtain-beam",
          d: `M${x} -100 V0`, stroke: `url(#exhibition-curtain-light-${tint})`,
          "stroke-width": bright ? between(1.6, 2.5) : between(.7, 1.55),
          "stroke-linecap": "round", "vector-effect": "non-scaling-stroke"
        });
        const time = between(2.5, 5);
        const phase = ((index * 7 + sideIndex * 3) % side.length + between(.15, .85)) / side.length;
        beam.style.setProperty("--curtain-time", `${time}s`);
        beam.style.setProperty("--curtain-delay", `${-time * phase}s`);
        beam.style.setProperty("--curtain-length", bright ? between(.85, 1.55) : between(.35, 1.4));
        beam.style.setProperty("--curtain-brightness", bright ? between(.85, 1) : between(.48, .78));
        beam.style.setProperty("--curtain-rest", `${320 * phase}px`);
        group.append(beam);
      });
      svg.append(group);
    });
    return svg;
  };

  const layers = ["about", "exhibition"].map(intro => {
    const layer = document.createElement("div");
    layer.className = `intro-wireframe intro-wireframe--${intro}`;
    layer.setAttribute("aria-hidden", "true");
    const stars = createStars(intro);
    layer.append(stars.svg);
    if (intro === "about") {
      const [left, right] = aboutWires;
      layer.append(drawAboutLights("left", left), drawAboutLights("right", right));
    } else {
      layer.append(drawCurtain());
    }
    return { layer, stars };
  });
  track.append(...layers.map(({ layer }) => layer));
  const exhibitionLayer = layers[1].layer;
  const exhibitionIntro = document.querySelector(".exhibition-intro");
  const placeExhibitionCurtain = () => {
    const parent = starTablet.matches ? exhibitionIntro : track;
    if (parent && exhibitionLayer.parentNode !== parent) parent.append(exhibitionLayer);
  };
  placeExhibitionCurtain();
  if (!("IntersectionObserver" in window)) return;

  const visibleLayers = new Set();
  const update = () => {
    layers.forEach(({ layer, stars }) => {
      const visible = !document.hidden && visibleLayers.has(layer);
      layer.classList.toggle("is-visible", visible);
      updateStars(stars, visible);
    });
  };
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visibleLayers.add(target);
      else visibleLayers.delete(target);
    }
    update();
  });
  if (!abyssionCapture) {
    layers.forEach(({ layer }) => observer.observe(layer));
    document.addEventListener("visibilitychange", update);
    starReducedMotion.addEventListener("change", update);
  }
  const resizeStars = () => {
    placeExhibitionCurtain();
    layers.forEach(({ stars }) => stars.marks.forEach(stopStar));
    if (abyssionCapture) {
      layers.forEach(({ layer, stars }) => {
        layer.classList.add("is-visible");
        updateStars(stars, true);
      });
    } else update();
  };
  if (abyssionCapture) resizeStars();
  starTablet.addEventListener("change", resizeStars);
  starMobile.addEventListener("change", resizeStars);
})();

// Archive와 층별 안내 앞의 입자는 같은 주기와 위상으로 제자리에서 반짝인다.
(() => {
  const setPulse = (node, index) => {
    const period = 3.2 + (index * 13 % 23) * .13;
    node.style.setProperty("--node-period", `${period}s`);
    node.style.setProperty("--node-phase", `${-period * (index * .618 % 1)}s`);
  };

  const ticket = document.querySelector(".reservation-ticket");
  const floor = document.querySelector(".floor-guide");
  const heading = floor?.querySelector(".floor-heading");
  if (ticket && heading) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "floor-sparkles");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    heading.before(svg);

    const layout = () => {
      const top = ticket.getBoundingClientRect().bottom;
      const title = heading.getBoundingClientRect();
      const height = title.bottom - top;
      const width = floor.clientWidth;
      if (height <= 0 || !width) return;
      svg.style.top = `${top - floor.getBoundingClientRect().top}px`;
      svg.style.height = `${height}px`;

      // PC에는 별도 Archive 입자층이 없어 1024px 태블릿의 면적당 밀도를 기준으로 한다.
      const archive = document.querySelector(".archive-data-field");
      const density = archive
        ? (matchMedia("(max-width: 600px)").matches ? 36 : 54) / (archive.clientWidth * archive.clientHeight)
        : 54 / (1024 * 476);
      if (!Number.isFinite(density)) return;
      const count = Math.round(width * height * density * .45);
      const columns = Math.max(1, Math.round(Math.sqrt(count * width / height)));
      const rows = Math.ceil(count / columns);
      const nodes = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        // 한 칸에 하나씩 두고 행별로 간격을 달리해 군집과 격자 무늬를 피한다.
        const row = Math.floor(i * rows / count);
        const start = Math.ceil(row * count / rows);
        const length = Math.ceil((row + 1) * count / rows) - start;
        const x = (i - start + .2 + (i * .7549 % 1) * .6) * width / length;
        const y = (row + .2 + ((i + 3) * .5698 % 1) * .6) * height / rows;
        const nearText = y > title.top - top - 20 && Math.abs(x - width / 2) < 240;
        const dot = document.createElementNS(svg.namespaceURI, "circle");
        dot.setAttribute("cx", x);
        dot.setAttribute("cy", y);
        dot.setAttribute("r", nearText ? .65 : .9 + (i % 4) * .16);
        dot.setAttribute("fill", i % 3 ? "#91d9ff" : "#e0f4ff");
        dot.style.setProperty("--node-peak", nearText ? ".26" : String(.48 + (i % 4) * .075));
        setPulse(dot, i);
        nodes.append(dot);
      }
      svg.replaceChildren(nodes);
    };
    let inView = false;
    const play = () => svg.classList.toggle("is-visible", inView && !document.hidden);
    if (!abyssionCapture && "IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        play();
      }).observe(svg);
      document.addEventListener("visibilitychange", play);
    }
    if ("ResizeObserver" in window) {
      const resize = new ResizeObserver(layout);
      [ticket, heading, floor, document.querySelector(".archive-stage")].forEach(el => {
        if (el) resize.observe(el);
      });
    } else window.addEventListener("resize", layout);
    requestAnimationFrame(layout);
  }

  const archiveStage = document.querySelector(".archive-stage");
  if (!archiveStage) return;

  const compact = matchMedia("(max-width: 1024px)");
  let visible = false;
  let field = null;
  const update = () => {
    field?.classList.toggle("is-visible", !document.hidden && visible);
  };
  const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (target === field) visible = isIntersecting;
    }
    update();
  }) : null;

  const createArchiveField = () => {
    const field = document.createElement("div");
    field.className = "archive-data-field";
    field.setAttribute("aria-hidden", "true");
    const positions = [
      [13, 13], [90, 18], [21, 23], [78, 27], [7, 28], [94, 33],
      [17, 36], [86, 40], [5, 43], [23, 45], [96, 45], [81, 50],
      [11, 53], [88, 56], [19, 57], [4, 62], [92, 63], [75, 64],
      [27, 65], [12, 68], [85, 70], [33, 72], [69, 73], [96, 74],
      [8, 75], [48, 77], [22, 78], [79, 80], [60, 80], [89, 82],
      [15, 83], [37, 84], [73, 85], [4, 86], [54, 88], [94, 89],
      [23, 91], [67, 92], [83, 93], [43, 96],
      [6, 18], [25, 16], [76, 15], [96, 23], [11, 32], [91, 29], [3, 49],
      [98, 55], [16, 63], [84, 64], [32, 78], [65, 83], [29, 89], [72, 95]
    ];
    positions.forEach(([x, y], index) => {
      const node = document.createElement("span");
      const strong = index % 5 === 2;
      node.style.setProperty("--node-x", `${x}%`);
      node.style.setProperty("--node-y", `${y}%`);
      node.style.setProperty("--node-size", `${strong ? 3.2 : 1.7 + (index % 4) * .27}px`);
      node.style.setProperty("--node-color", strong ? "#e0f4ff" : index % 3 === 0 ? "#91d9ff" : "#61c5fd");
      node.style.setProperty("--node-peak", strong ? ".98" : String(.65 + (index % 4) * .085));
      setPulse(node, index);
      field.append(node);
    });
    return field;
  };

  const sync = () => {
    if (!compact.matches) {
      if (field) {
        observer?.unobserve(field);
        field.remove();
        field = null;
      }
      visible = false;
      return;
    }
    field = createArchiveField();
    archiveStage.append(field);
    if (!abyssionCapture) observer?.observe(field);
  };
  sync();
  compact.addEventListener("change", sync);
  document.addEventListener("visibilitychange", update);
})();

// 08. Floor Guide — 이미지 준비 중에는 이전 장면을 유지한다.
(() => {
  const guide = document.querySelector("#floor-guide");
  if (!guide) return;
  const buttons = guide.querySelectorAll(".floor-choice");
  const scenes = guide.querySelectorAll(".floor-scene");
  const horizontalTabs = window.matchMedia("(max-width: 1024px)");
  const selector = guide.querySelector(".floor-selector");
  const overview = selector.querySelector('[aria-controls="floor-overview"]');
  const status = guide.querySelector(".content-error");
  const initialImage = guide.querySelector("#floor-overview img");
  prepareNearby(guide, () => {
    const background = preloadImage("./images/store_bk.webp").then(url => {
      guide.style.setProperty("--floor-background", `url("${url}")`);
    });
    if (abyssionCapture) abyssionCapture.floor = background;
    else background.catch(() => reportContentError(status, true));
  });
  const checkOverview = () => {
    if (initialImage.closest("figure").getAttribute("aria-hidden") === "false") {
      reportContentError(status, initialImage.complete && !initialImage.naturalWidth);
    }
  };
  initialImage.addEventListener("error", checkOverview);
  initialImage.addEventListener("load", checkOverview);
  checkOverview();
  // 모바일과 태블릿은 시안의 OVERVIEW → B1 → 1F → 2F → 3F 순서로 키보드도 이동한다.
  const syncFloorOrder = () => {
    overview.hidden = !horizontalTabs.matches;
    selector.append(...(horizontalTabs.matches ? [...buttons].reverse() : buttons));
  };
  if (horizontalTabs.matches) syncFloorOrder();
  horizontalTabs.addEventListener("change", syncFloorOrder);
  let selected = null;

  buttons.forEach(button => {
    if (button !== overview) button.dataset.floor = button.querySelector("text").textContent;
    button.addEventListener("click", async () => {
      if (selected === button) return;
      selected = button;
      const scene = document.getElementById(button.getAttribute("aria-controls"));
      const image = scene.querySelector("img");
      reportContentError(status, false);
      try {
        await decodeOnDemand(image);
      } catch {
        if (!image.naturalWidth) {
          if (selected === button) {
            selected = null;
            reportContentError(status, true);
          }
          return;
        }
      }
      if (selected !== button) return;
      buttons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      scenes.forEach(item => item.setAttribute("aria-hidden", String(item !== scene)));
    });
  });
})();
