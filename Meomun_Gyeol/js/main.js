// 메인 비주얼 반응형 영상 및 대체 이미지
(() => {
  const video = document.querySelector(".visual-video");
  const fallback = document.querySelector(".visual-fallback");
  if (!video || !fallback) return;
  const mobile = window.matchMedia("(max-width: 600px)");
  const videoFrames = typeof video.requestVideoFrameCallback === "function";
  let frame = null;
  let sourceVersion = 0;
  let fallbackPainted = false;

  // 이전 소스 또는 재생 상태에서 예약한 프레임 확인을 취소합니다.
  function cancelVisualFrame() {
    if (frame === null) return;
    if (videoFrames) video.cancelVideoFrameCallback(frame);
    else window.cancelAnimationFrame(frame);
    frame = null;
  }

  // 재생 실패 시 페이드 대기 없이 영상만 숨겨 아래의 대체 이미지를 즉시 유지합니다.
  function showVisualFallback() {
    cancelVisualFrame();
    video.classList.remove("is-playing");
  }

  // 실제 재생 프레임을 확인한 경우에만 영상 레이어를 부드럽게 표시합니다.
  function revealVisualFrame() {
    frame = null;
    if (!fallbackPainted || video.paused || video.error || video.readyState < 2) return;
    video.classList.add("is-playing");
  }

  // playing 이벤트 뒤 화면에 제출되는 프레임을 기다려 검은 로딩 화면 노출을 방지합니다.
  function waitForVisualFrame() {
    cancelVisualFrame();
    if (video.paused || video.error || video.readyState < 2) return;
    frame = videoFrames ? video.requestVideoFrameCallback(revealVisualFrame)
      : window.requestAnimationFrame(revealVisualFrame);
  }

  // 모바일에서 프레임 콜백이 지연되어도 실제 재생 시간이 진행되면 영상을 표시합니다.
  function confirmMobilePlayback() {
    if (!mobile.matches || video.classList.contains("is-playing") || video.currentTime <= 0
      || video.paused || video.error || video.readyState < 2) return;
    cancelVisualFrame();
    revealVisualFrame();
  }

  // 첫 재생 전의 대기에는 이미지를 유지하고 반복 중 짧은 버퍼링에는 마지막 정상 프레임을 유지합니다.
  function handleVisualWaiting() {
    if (!video.classList.contains("is-playing")) showVisualFallback();
  }

  // 대체 이미지가 먼저 그려진 뒤 현재 화면에 맞는 영상 하나만 로드하고 자동재생을 시도합니다.
  function selectVisualVideo() {
    if (!fallbackPainted) return;
    const source = mobile.matches ? video.dataset.mobileSrc : video.dataset.desktopSrc;
    if (video.getAttribute("src") === source) return;
    const version = ++sourceVersion;
    showVisualFallback();
    if (mobile.matches) {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
    }
    video.src = source;
    video.load();
    const playback = video.play();
    playback?.catch(() => {
      if (version === sourceVersion) showVisualFallback();
    });
  }

  // 이미지 디코딩과 첫 화면 페인트가 끝나기 전에는 영상 요청을 시작하지 않습니다.
  function prepareVisualFallback() {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        fallbackPainted = true;
        selectVisualVideo();
      });
    });
  }

  video.addEventListener("playing", waitForVisualFrame);
  video.addEventListener("timeupdate", confirmMobilePlayback);
  video.addEventListener("pause", showVisualFallback);
  video.addEventListener("error", showVisualFallback);
  video.addEventListener("emptied", showVisualFallback);
  video.addEventListener("abort", showVisualFallback);
  video.addEventListener("waiting", handleVisualWaiting);
  video.addEventListener("stalled", handleVisualWaiting);
  mobile.addEventListener("change", selectVisualVideo);
  if (typeof fallback.decode === "function") fallback.decode().catch(() => {}).then(prepareVisualFallback);
  else if (fallback.complete) prepareVisualFallback();
  else {
    fallback.addEventListener("load", prepareVisualFallback, { once: true });
    fallback.addEventListener("error", prepareVisualFallback, { once: true });
  }
})();

// 메인 페이지 영상 위 헤더 전환
(() => {
  const header = document.querySelector("[data-home-header]");
  const introHeader = document.querySelector("[data-home-intro]");
  if (!header || !introHeader) return;
  const toggle = header.querySelector(".menu-toggle");
  const introToggle = introHeader.querySelector(".home-intro-menu-toggle");
  let intro;

  // 50px 경계에서 초기 로고를 즉시 숨기고 기존 헤더 전체를 페이드인하며 비활성 헤더 접근을 차단합니다.
  function updateHomeHeader() {
    const nextIntro = window.scrollY < 50 && !header.classList.contains("is-menu-open");
    if (intro === nextIntro) return;
    intro = nextIntro;
    const restoreFocus = (intro ? header : introHeader).contains(document.activeElement);
    const restoreToggleFocus = document.activeElement === (intro ? toggle : introToggle);
    if (intro) {
      header.dispatchEvent(new MouseEvent("mouseleave", { relatedTarget: null }));
    }
    introHeader.inert = !intro;
    introHeader.hidden = !intro;
    header.classList.toggle("is-visible", !intro);
    header.inert = intro;
    header.setAttribute("aria-hidden", String(intro));
    if (restoreFocus) {
      const focusTarget = restoreToggleFocus ? (intro ? introToggle : toggle)
        : (intro ? introHeader.querySelector("a") : header.querySelector(".brand-logo"));
      focusTarget.focus({ preventScroll: true });
    }
  }

  // 초기 모바일 햄버거에서 기존 공통 메뉴를 열어 X 버튼·스크롤 잠금·키보드 기능을 그대로 사용합니다.
  function openIntroMenu(event) {
    event.stopPropagation();
    if (!window.matchMedia("(max-width: 600px)").matches) return;
    header.inert = false;
    toggle.click();
    updateHomeHeader();
  }

  introToggle.addEventListener("click", openIntroMenu);
  new MutationObserver(updateHomeHeader).observe(header, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("scroll", updateHomeHeader, { passive: true });
  window.addEventListener("pageshow", updateHomeHeader);
  updateHomeHeader();
})();

// New In 상품 슬라이더
(() => {
  const section = document.querySelector("[data-new-in]");
  if (!section) return;
  const gallery = section.querySelector(".new-in-gallery");
  const imageViewport = section.querySelector(".new-in-image-viewport");
  const copyStack = section.querySelector(".new-in-copy-stack");
  const track = section.querySelector(".new-in-track");
  const copies = [...section.querySelectorAll(".new-in-copy")];
  const originals = [...track.children];
  const dots = [...section.querySelectorAll(".new-in-pagination button")];
  const mobile = window.matchMedia("(max-width: 600px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const count = originals.length;
  const duration = 1500;
  const autoplayInterval = 3000;
  let slides = [];
  let current = 0;
  let position = 1;
  let fromPosition = 1;
  let displayedIndex = -1;
  let displayedPosition = -1;
  let step = 0;
  let outgoingFadeDistance = 0;
  let measuredMobile = null;
  let fadeStartDistance = 0;
  let shadowImageWidth = 0;
  let offset = 0;
  let measuredWidth = 0;
  let timer = 0;
  let nextAutoplayAt = 0;
  let animationFrame = 0;
  let moving = false;
  let pending = null;
  let hoveredLink = null;
  let pointer = null;
  let textFrom = 0;
  let textTo = 0;

  // 이미지 카드 트랙의 양끝에 순환용 카드를 추가합니다.
  function createSlides() {
    track.prepend(originals[count - 1].cloneNode(true));
    track.append(originals[0].cloneNode(true), originals[1].cloneNode(true));
    slides = [...track.children].map((element) => ({
      element,
      image: element.querySelector(".new-in-image")
    }));
  }

  // 전체 1.5초 안에서 텍스트 페이드를 0.12초만 약하게 겹쳐 교체 공백을 줄입니다.
  function renderCopy(progress) {
    if (mobile.matches) {
      // 같은 이동 좌표를 반복 구간에 매핑해 이미지와 설명이 한 화면씩 함께 이동하게 합니다.
      copies.forEach((copy, index) => {
        const relative = ((index + 1 + offset / step + count / 2) % count + count) % count - count / 2;
        copy.style.transform = `translate3d(${relative * step}px, 0, 0)`;
        copy.style.opacity = "1";
        copy.style.visibility = "visible";
      });
      return;
    }
    const fadeOut = easeInOut(Math.min(1, Math.max(0, progress / .54)));
    const fadeIn = easeInOut(Math.min(1, Math.max(0, (progress - .46) / .54)));
    copies.forEach((copy, index) => {
      copy.style.removeProperty("transform");
      let opacity = 0;
      if (textFrom === textTo) opacity = index === textTo ? 1 : 0;
      else if (index === textFrom) opacity = 1 - fadeOut;
      else if (index === textTo) opacity = fadeIn;
      copy.style.opacity = String(opacity);
      copy.style.visibility = opacity > 0 ? "visible" : "hidden";
    });
  }

  // 하나의 이동 좌표로 이미지 크기·투명도를 계산해 다음 미리보기까지 자연스럽게 이어줍니다.
  function renderAt(x, progress = 1) {
    offset = x;
    track.style.transform = `translate3d(${x}px, 0, 0)`;
    if (mobile.matches) {
      // 모바일은 페이드·크기 전환·경계 그림자 없이 이미지와 설명을 같은 프레임에 이동합니다.
      slides.forEach((slide) => {
        slide.element.style.setProperty("--new-focus", "1");
        slide.image.style.setProperty("--new-opacity", "1");
      });
      imageViewport.style.setProperty("--new-edge-shadow", "0");
      imageViewport.style.setProperty("--new-edge-shadow-focus", "1");
      renderCopy(progress);
      updateState(progress < .5 ? textFrom : textTo, progress < .5 ? fromPosition : position);
      return;
    }
    let edgeShadow = 0;
    let edgeShadowFocus = 1;
    slides.forEach((slide, index) => {
      const relative = index + x / step;
      slide.element.style.setProperty("--new-focus", String(Math.max(0, 1 - Math.abs(relative))));
      // 기존 시작 시각보다 0.2초 늦추되 완전히 사라지는 경계는 유지합니다.
      const fadeDistance = outgoingFadeDistance || step;
      const fadeStart = fadeStartDistance;
      const fadeProgress = Math.min(1, Math.max(0, (-relative * step - fadeStart) / (fadeDistance - fadeStart)));
      const opacity = relative < 0 ? (outgoingFadeDistance > 0
        ? 1 - easeInOut(fadeProgress)
        : 1 - fadeProgress)
        : relative <= 1 ? 1 - .45 * relative : Math.max(0, .55 * (2 - relative));
      slide.image.style.setProperty("--new-opacity", String(Math.min(1, opacity)));
      // 경계에 걸쳐 있는 이미지의 진입·이탈 거리와 실제 투명도에만 그림자를 연동합니다.
      const travel = -relative * step;
      if (travel > 0 && travel < shadowImageWidth && opacity > 0) {
        const ramp = Math.min(40, shadowImageWidth * .08);
        const enter = Math.min(1, travel / ramp);
        const leave = Math.min(1, (shadowImageWidth - travel) / ramp);
        const strength = enter * enter * (3 - 2 * enter) * leave * leave * (3 - 2 * leave) * Math.min(1, opacity);
        if (strength > edgeShadow) {
          edgeShadow = strength;
          edgeShadowFocus = Math.max(0, 1 - Math.abs(relative));
        }
      }
    });
    imageViewport.style.setProperty("--new-edge-shadow", String(edgeShadow));
    imageViewport.style.setProperty("--new-edge-shadow-focus", String(edgeShadowFocus));
    renderCopy(progress);
    updateState(progress < .5 ? textFrom : textTo, progress < .5 ? fromPosition : position);
  }

  // 현재 상품 번호와 페이지네이션·접근성 상태를 함께 갱신합니다.
  function updateState(activeIndex = current, activePosition = position) {
    if (displayedIndex === activeIndex && displayedPosition === activePosition) return;
    displayedIndex = activeIndex;
    displayedPosition = activePosition;
    dots.forEach((dot, index) => dot.setAttribute("aria-current", String(index === activeIndex)));
    copies.forEach((copy, index) => {
      const active = index === activeIndex;
      copy.classList.toggle("is-active", active);
      copy.querySelector(".new-in-product").classList.toggle("is-active", active);
      copy.setAttribute("aria-hidden", String(!active));
      copy.inert = !active;
    });
    slides.forEach((slide, index) => {
      const active = index === activePosition;
      slide.element.classList.toggle("is-active", active);
      slide.element.setAttribute("aria-hidden", String(!active));
    });
  }

  // 자동 재생 예약을 해제합니다.
  function stopAutoplay() {
    window.clearTimeout(timer);
    timer = 0;
  }

  // 자동 재생은 진행 중인 전환이나 사용자 조작을 끼어들지 않고 같은 이동 로직을 실행합니다.
  function autoplayNext() {
    timer = 0;
    if (hoveredLink || pointer || document.hidden || moving) return;
    goTo(current + 1);
  }

  // 예약 시각을 보관해 전환 시작 간격을 3초로 유지하며 하나의 타이머만 이어갑니다.
  function scheduleAutoplay(reset = true) {
    stopAutoplay();
    if (reset) nextAutoplayAt = performance.now() + autoplayInterval;
    if (hoveredLink && (!hoveredLink.matches(":hover") || !hoveredLink.closest(".new-in-copy").classList.contains("is-active"))) hoveredLink = null;
    if (hoveredLink || pointer || document.hidden || moving) return;
    timer = window.setTimeout(autoplayNext, Math.max(0, nextAutoplayAt - performance.now()));
  }

  // CSS ease-in-out과 같은 cubic-bezier(.42, 0, .58, 1) 진행률을 계산합니다.
  function easeInOut(progress) {
    if (progress <= 0) return 0;
    if (progress >= 1) return 1;
    let lower = 0;
    let upper = 1;
    let parameter = progress;
    for (let iteration = 0; iteration < 14; iteration++) {
      parameter = (lower + upper) / 2;
      const inverse = 1 - parameter;
      const curveX = 3 * inverse * inverse * parameter * .42
        + 3 * inverse * parameter * parameter * .58 + parameter * parameter * parameter;
      if (curveX < progress) lower = parameter;
      else upper = parameter;
    }
    return 3 * (1 - parameter) * parameter * parameter + parameter * parameter * parameter;
  }

  // 실제 이동 곡선에서 기존 페이드 시작 시각을 역산하고 200ms 뒤의 이동 거리로 환산합니다.
  function measureDelayedFadeStart(fadeDistance) {
    const oldDistanceProgress = fadeDistance * .12 / step;
    let lower = 0;
    let upper = 1;
    for (let iteration = 0; iteration < 16; iteration++) {
      const progress = (lower + upper) / 2;
      if (easeInOut(progress) < oldDistanceProgress) lower = progress;
      else upper = progress;
    }
    const delayedProgress = Math.min(1, (lower + upper) / 2 + 200 / duration);
    return Math.min(fadeDistance * .8, step * easeInOut(delayedProgress));
  }

  // 전환 종료 시 동일한 원본 카드로 순환 위치를 보정하고 대기 중인 선택을 처리합니다.
  function finishTransition() {
    moving = false;
    animationFrame = 0;
    position = current + 1;
    fromPosition = position;
    textFrom = textTo = current;
    renderAt(-position * step);
    if (pending !== null) {
      const requested = pending;
      pending = null;
      goTo(requested);
    } else scheduleAutoplay(false);
  }

  // 자동 재생·페이지네이션·드래그 모두 같은 카드 이동과 설명 전환을 사용합니다.
  function goTo(requested) {
    stopAutoplay();
    nextAutoplayAt = performance.now() + autoplayInterval;
    if (moving) {
      pending = requested;
      return;
    }
    const target = ((requested % count) + count) % count;
    const nextPosition = current === count - 1 && target === 0 ? count + 1
      : current === 0 && target === count - 1 ? 0 : target + 1;
    const start = offset;
    const end = -nextPosition * step;
    fromPosition = position;
    textFrom = current;
    textTo = target;
    current = target;
    position = nextPosition;
    if (Math.abs(start - end) < .1 || reducedMotion.matches) {
      finishTransition();
      return;
    }
    moving = true;
    const started = performance.now();
    renderAt(start, 0);

    // 1.5초의 같은 진행률로 이동·확대·투명도와 텍스트·인디케이터를 동기화합니다.
    function animate(now) {
      const progress = Math.min(1, (now - started) / duration);
      renderAt(start + (end - start) * easeInOut(progress), progress);
      if (progress < 1) animationFrame = window.requestAnimationFrame(animate);
      else finishTransition();
    }
    animationFrame = window.requestAnimationFrame(animate);
  }

  // 가로 배치에서는 이미지가 패널 왼쪽 경계에 닿기 전 이동 거리의 95% 지점에서 완전히 사라지게 합니다.
  function measureOutgoingFade() {
    const panel = window.getComputedStyle(copyStack, "::before");
    const panelLeft = copyStack.getBoundingClientRect().left + parseFloat(panel.left);
    const distance = imageViewport.getBoundingClientRect().left - panelLeft;
    outgoingFadeDistance = window.matchMedia("(min-width: 601px)").matches && distance > 0
      ? Math.min(step, distance * .95) : 0;
    fadeStartDistance = measureDelayedFadeStart(outgoingFadeDistance || step);
  }

  // 패널 경계를 갱신하고 너비가 달라질 때만 실제 인접 세트의 배치 간격을 재측정합니다.
  function measureGallery() {
    const width = imageViewport.getBoundingClientRect().width;
    if (Math.abs(width - measuredWidth) < .1 && measuredMobile === mobile.matches) {
      measureOutgoingFade();
      return;
    }
    measuredWidth = width;
    measuredMobile = mobile.matches;
    window.cancelAnimationFrame(animationFrame);
    moving = false;
    pending = null;
    const pointerId = pointer?.id;
    pointer = null;
    if (pointerId !== undefined && gallery.hasPointerCapture(pointerId)) gallery.releasePointerCapture(pointerId);
    gallery.classList.remove("is-dragging");
    const firstSlide = slides[0].element.getBoundingClientRect();
    step = slides[1].element.getBoundingClientRect().left - firstSlide.left;
    shadowImageWidth = firstSlide.width;
    measureOutgoingFade();
    position = current + 1;
    fromPosition = position;
    textFrom = textTo = current;
    renderAt(-position * step);
    scheduleAutoplay();
  }

  // 드래그 시작 시 현재 세트의 위치를 보관하고 자동 재생을 중단합니다.
  function startDrag(event) {
    if (moving || !event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    if (event.target.closest("a, button")) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, start: offset, dx: 0, horizontal: false };
    gallery.setPointerCapture(event.pointerId);
    stopAutoplay();
  }

  // 이미지 카드를 포인터와 같은 거리로 끌고 세로 스크롤은 브라우저에 맡깁니다.
  function drag(event) {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.horizontal && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      pointer.horizontal = true;
    }
    if (!pointer.horizontal) return;
    event.preventDefault();
    pointer.dx = Math.max(-step, Math.min(step, dx));
    gallery.classList.add("is-dragging");
    renderAt(pointer.start + pointer.dx);
  }

  // 드래그 방향에 맞춰 이동하거나 현재 세트 위치로 복귀합니다.
  function endDrag(event) {
    if (!pointer || pointer.id !== event.pointerId) return;
    const distance = event.type === "pointercancel" ? 0 : pointer.dx;
    pointer = null;
    if (gallery.hasPointerCapture(event.pointerId)) gallery.releasePointerCapture(event.pointerId);
    gallery.classList.remove("is-dragging");
    goTo(current + (Math.abs(distance) > Math.min(70, step * .14) ? (distance < 0 ? 1 : -1) : 0));
  }

  // View Product 링크에 실제 마우스가 올라간 동안에만 자동 재생을 중단합니다.
  function pauseOnHover(event) {
    if (event.pointerType !== "mouse") return;
    hoveredLink = event.currentTarget;
    stopAutoplay();
  }

  // 정지 중인 링크에서 마우스가 벗어나면 3초 후 자동 재생을 재개합니다.
  function resumeOnLeave(event) {
    if (event.pointerType !== "mouse" || hoveredLink !== event.currentTarget) return;
    hoveredLink = null;
    scheduleAutoplay();
  }

  // 터치·펜 조작이 시작되면 이전 마우스 링크 호버 상태가 남지 않도록 해제합니다.
  function clearTouchHover(event) {
    if (event.pointerType === "mouse" || !hoveredLink) return;
    hoveredLink = null;
    scheduleAutoplay();
  }

  // 탭을 숨길 때 끊긴 드래그를 정리하고 복귀하면 새 3초 예약으로 자동 재생을 재개합니다.
  function handleAutoplayVisibility() {
    if (document.hidden) {
      stopAutoplay();
      if (pointer) {
        const pointerId = pointer.id;
        pointer = null;
        if (gallery.hasPointerCapture(pointerId)) gallery.releasePointerCapture(pointerId);
        gallery.classList.remove("is-dragging");
        goTo(current);
      }
    } else scheduleAutoplay();
  }

  // 방향키로 이전 또는 다음 상품 세트를 선택합니다.
  function handleGalleryKey(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    goTo(current + (event.key === "ArrowRight" ? 1 : -1));
  }

  createSlides();
  dots.forEach((dot, index) => {
    // 선택한 페이지의 상품 세트로 이동합니다.
    dot.addEventListener("click", () => goTo(index));
  });
  gallery.addEventListener("pointerdown", startDrag);
  gallery.addEventListener("pointermove", drag);
  gallery.addEventListener("pointerup", endDrag);
  gallery.addEventListener("pointercancel", endDrag);
  gallery.addEventListener("lostpointercapture", endDrag);
  gallery.addEventListener("keydown", handleGalleryKey);
  section.querySelectorAll(".new-in-link").forEach((link) => {
    link.addEventListener("pointerenter", pauseOnHover);
    link.addEventListener("pointerleave", resumeOnLeave);
  });
  document.addEventListener("pointerdown", clearTouchHover, { capture: true, passive: true });
  document.addEventListener("visibilitychange", handleAutoplayVisibility);
  mobile.addEventListener("change", measureGallery);
  new ResizeObserver(measureGallery).observe(imageViewport);
  window.addEventListener("resize", measureGallery);
  measureGallery();
})();

// Best Seller 상품 캐러셀
(() => {
  const section = document.querySelector("[data-best-seller]");
  if (!section) return;
  const viewport = section.querySelector(".best-viewport");
  const track = section.querySelector(".best-track");
  const cards = [...section.querySelectorAll(".best-card")];
  const previous = section.querySelector(".best-arrow-prev");
  const next = section.querySelector(".best-arrow-next");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const buffer = Math.min(4, cards.length);
  let index = 0;
  let visible = 4;
  let step = 0;
  let moving = false;
  let transitionTimer;
  let measuredWidth = 0;
  let autoplayTimer;
  let inView = false;

  // 양끝에 화면 한 폭만큼 상품을 복제해 마지막 상품 다음에도 첫 상품이 이어지게 합니다.
  function createLoopCards() {
    cards.forEach((card, cardIndex) => { card.dataset.bestIndex = String(cardIndex); });
    const before = document.createDocumentFragment();
    const after = document.createDocumentFragment();
    cards.slice(-buffer).forEach((card) => before.append(cloneCard(card)));
    cards.slice(0, buffer).forEach((card) => after.append(cloneCard(card)));
    track.prepend(before);
    track.append(after);
  }

  // 순환용 복제 카드를 만들고 중복 콘텐츠가 보조 기술에 반복 노출되지 않게 합니다.
  function cloneCard(card) {
    const clone = card.cloneNode(true);
    clone.dataset.loopClone = "true";
    clone.setAttribute("aria-hidden", "true");
    clone.inert = true;
    return clone;
  }

  // 상품이 한 화면보다 많은 경우 양쪽 화살표로 계속 순환할 수 있게 합니다.
  function updateArrows() {
    previous.disabled = next.disabled = cards.length <= visible;
  }

  // 실제 표시 중인 원본·순환 카드의 상품 링크만 클릭과 키보드 접근을 허용합니다.
  function updateProductLinks() {
    const first = buffer + index;
    [...track.children].forEach((card, cardIndex) => {
      const shown = cardIndex >= first && cardIndex < first + visible;
      card.inert = !shown;
      card.setAttribute("aria-hidden", String(!shown));
    });
  }

  // 자동 재생 예약을 해제합니다.
  function stopAutoplay() { window.clearTimeout(autoplayTimer); }

  // 화면에 보이는 동안 호버 여부와 관계없이 3초 후 상품 한 칸을 이동합니다.
  function scheduleAutoplay() {
    stopAutoplay();
    if (!inView || document.hidden || cards.length <= visible) return;
    autoplayTimer = window.setTimeout(() => moveBy(1), 3000);
  }

  // 동일한 상품 배치의 원본 위치로 애니메이션 없이 이동합니다.
  function placeTrack(instant = false) {
    track.classList.toggle("is-instant", instant);
    track.style.transform = `translate3d(${-(buffer + index) * step}px, 0, 0)`;
    if (instant) {
      track.getBoundingClientRect();
      track.classList.remove("is-instant");
    }
    updateProductLinks();
  }

  // 복제 구간에 도착하면 같은 원본 배치로 보정해 끊김 없이 순환합니다.
  function finishMove() {
    if (!moving) return;
    window.clearTimeout(transitionTimer);
    const normalized = ((index % cards.length) + cards.length) % cards.length;
    if (normalized !== index) {
      index = normalized;
      placeTrack(true);
    }
    moving = false;
  }

  // 카드 1개 너비와 간격의 합만큼 이동하며 양끝에서는 순환용 카드로 이어집니다.
  function moveBy(direction) {
    scheduleAutoplay();
    if (moving || cards.length <= visible) return;
    index += direction;
    moving = true;
    placeTrack();
    transitionTimer = window.setTimeout(finishMove, reducedMotion.matches ? 30 : 680);
  }

  // 화면 크기에 맞춰 보이는 카드 수와 실제 카드 간 배치 거리를 재측정합니다.
  function measureCards() {
    const width = viewport.getBoundingClientRect().width;
    if (Math.abs(width - measuredWidth) < .1) return;
    measuredWidth = width;
    window.clearTimeout(transitionTimer);
    moving = false;
    visible = Number(getComputedStyle(section).getPropertyValue("--best-visible"));
    index = ((index % cards.length) + cards.length) % cards.length;
    step = cards.length > 1 ? cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left : 0;
    placeTrack(true);
    updateArrows();
    scheduleAutoplay();
  }

  // 트랙의 이동 애니메이션 완료만 감지해 중복 이동 방지 상태를 해제합니다.
  function handleTransitionEnd(event) {
    if (event.target === track && event.propertyName === "transform") finishMove();
  }

  // 목록에 포커스가 있을 때 방향키로 이전·다음 상품을 선택합니다.
  function handleArrowKey(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    moveBy(event.key === "ArrowRight" ? 1 : -1);
  }

  // 이전 화살표를 눌러 상품 한 칸을 되돌립니다.
  previous.addEventListener("click", () => moveBy(-1));
  // 다음 화살표를 눌러 상품 한 칸을 전진합니다.
  next.addEventListener("click", () => moveBy(1));
  track.addEventListener("transitionend", handleTransitionEnd);
  viewport.addEventListener("keydown", handleArrowKey);
  document.addEventListener("visibilitychange", scheduleAutoplay);
  createLoopCards();
  new ResizeObserver(measureCards).observe(viewport);
  // 섹션이 화면 밖에 있을 때는 멈추고 다시 보이면 자동 재생 시간을 초기화합니다.
  new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting && entries[0].intersectionRatio >= .1;
    scheduleAutoplay();
  }, { threshold: .1 }).observe(section);
  measureCards();
})();
// Our Story 스크롤 등장
(() => {
  const section = document.querySelector(".our-story");
  if (!section || !("IntersectionObserver" in window)) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let observer;

  // 섹션 진입 시 네 요소를 함께 시작하고, 완전히 벗어나면 재등장을 준비합니다.
  function revealOurStory(entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= .12) {
        section.classList.add("is-story-revealed");
      } else if (!entry.isIntersecting) {
        section.classList.remove("is-story-revealed");
      }
    });
  }

  // 모션 설정에 따라 관찰을 시작하거나 애니메이션 없이 모든 내용을 표시합니다.
  function configureOurStoryReveal() {
    observer?.disconnect();
    section.classList.remove("is-story-revealed");
    section.classList.toggle("is-story-reveal-ready", !reducedMotion.matches);
    if (reducedMotion.matches) return;
    observer = new IntersectionObserver(revealOurStory, { threshold: [0, .12] });
    observer.observe(section);
  }

  reducedMotion.addEventListener("change", configureOurStoryReveal);
  configureOurStoryReveal();
})();

// Find Your Moment 시간대 선택
(() => {
  const section = document.querySelector("[data-moment-ritual]");
  if (!section) return;
  const visual = section.querySelector(".moment-visual");
  const images = [...section.querySelectorAll(".moment-image")];
  const buttons = [...section.querySelectorAll("[data-moment]")];
  const descriptions = ["햇살과 인센스가 머무는 공간", "아침 햇살이 스며드는 침실", "차와 책이 놓인 오후의 공간", "노을과 조명이 비추는 저녁의 공간"];
  let selected = 0;
  let request = 0;
  const compact = window.matchMedia("(max-width: 1024px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const track = document.createElement("div");
  track.className = "moment-track is-instant";
  track.setAttribute("aria-hidden", "true");
  [3, 1, 2, 3, 1].forEach((index) => {
    const image = images[index].cloneNode();
    image.removeAttribute("class");
    image.loading = "eager";
    image.draggable = false;
    track.append(image);
  });
  visual.append(track);
  let position = 1;
  let moving = false;
  let timer = 0;
  let finishTimer = 0;
  let inView = false;
  let drag = null;

  // 현재 슬라이드와 드래그 거리를 하나의 트랙 이동값에 반영합니다.
  function placeTrack(instant = false, offset = 0) {
    track.classList.toggle("is-instant", instant);
    track.style.transform = `translate3d(calc(${-position * 100}% + ${offset}px), 0, 0)`;
    if (instant) void track.offsetWidth;
  }

  // 화면에 보이는 패드·모바일 슬라이더만 5초 간격으로 자동 재생합니다.
  function scheduleMomentAutoplay() {
    window.clearTimeout(timer);
    if (!compact.matches || !inView || document.hidden || drag || moving) return;
    timer = window.setTimeout(() => moveMoment(1), 5000);
  }

  // 끝의 복제 이미지를 같은 원본 위치로 되돌려 양방향 루프를 연결합니다.
  function finishMomentMove() {
    if (!moving) return;
    window.clearTimeout(finishTimer);
    position = ((position - 1 + 3) % 3) + 1;
    moving = false;
    placeTrack(true);
    scheduleMomentAutoplay();
  }

  // 자동 재생과 터치 조작 모두 같은 거리와 속도로 한 장씩 이동합니다.
  function moveMoment(direction) {
    window.clearTimeout(timer);
    if (!compact.matches || moving) return;
    position += direction;
    moving = true;
    visual.setAttribute("aria-label", descriptions[((position - 1 + 3) % 3) + 1]);
    placeTrack();
    finishTimer = window.setTimeout(finishMomentMove, reducedMotion.matches ? 30 : 1280);
  }

  // 이미지 위의 한 손가락 조작을 기록하고 자동 재생을 잠시 멈춥니다.
  function startMomentDrag(event) {
    if (!compact.matches || moving || drag || !event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, axis: "" };
    window.clearTimeout(timer);
  }

  // 세로 스크롤은 허용하고 가로 스와이프만 트랙에 직접 반영합니다.
  function dragMoment(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
      drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (drag.axis === "x") visual.setPointerCapture(event.pointerId);
    }
    if (drag.axis !== "x") return;
    drag.dx = Math.max(-visual.clientWidth, Math.min(visual.clientWidth, dx));
    placeTrack(true, drag.dx);
  }

  // 스와이프 방향으로 이동하거나 원위치로 복귀하고 자동 재생을 초기화합니다.
  function endMomentDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { dx, axis } = drag;
    drag = null;
    if (visual.hasPointerCapture(event.pointerId)) visual.releasePointerCapture(event.pointerId);
    if (event.type !== "pointercancel" && axis === "x" && Math.abs(dx) > Math.min(70, visual.clientWidth * .15)) {
      moveMoment(dx < 0 ? 1 : -1);
    } else if (axis === "x") {
      moving = true;
      placeTrack();
      finishTimer = window.setTimeout(finishMomentMove, reducedMotion.matches ? 30 : 1280);
    } else scheduleMomentAutoplay();
  }

  // 선택한 원본 이미지의 로딩이 끝나면 부드럽게 전환하고 버튼 상태를 동기화합니다.
  async function selectMoment(index) {
    const currentRequest = ++request;
    try {
      await images[index].decode();
    } catch {
      return;
    }
    if (currentRequest !== request) return;
    selected = index;
    images.forEach((image, imageIndex) => image.classList.toggle("is-visible", imageIndex === index));
    buttons.forEach((button) => button.setAttribute("aria-pressed", String(Number(button.dataset.moment) === index)));
    visual.setAttribute("aria-label", descriptions[index]);
  }

  // 클릭 또는 키보드 활성화로 시간대 이미지를 선택합니다.
  function handleMomentClick(event) {
    selectMoment(Number(event.currentTarget.dataset.moment));
  }

  // 화면 모드 변경 시 이동을 정리하고 작은 화면은 MORNING 이미지부터 시작합니다.
  function resetCompactView() {
    window.clearTimeout(timer);
    window.clearTimeout(finishTimer);
    drag = null;
    moving = false;
    position = 1;
    placeTrack(true);
    visual.tabIndex = compact.matches ? 0 : -1;
    visual.setAttribute("aria-label", descriptions[compact.matches ? 1 : selected]);
    scheduleMomentAutoplay();
  }

  buttons.forEach((button) => button.addEventListener("click", handleMomentClick));
  visual.addEventListener("pointerdown", startMomentDrag);
  visual.addEventListener("pointermove", dragMoment);
  visual.addEventListener("pointerup", endMomentDrag);
  visual.addEventListener("pointercancel", endMomentDrag);
  visual.addEventListener("lostpointercapture", endMomentDrag);
  // 키보드로도 패드·모바일 이미지의 앞뒤 순서를 선택합니다.
  visual.addEventListener("keydown", (event) => {
    if (!compact.matches || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    moveMoment(event.key === "ArrowRight" ? 1 : -1);
  });
  // 트랙 이동이 끝난 경우에만 무한 순환 위치를 보정합니다.
  track.addEventListener("transitionend", (event) => {
    if (event.target === track && event.propertyName === "transform") finishMomentMove();
  });
  compact.addEventListener("change", resetCompactView);
  document.addEventListener("visibilitychange", scheduleMomentAutoplay);
  // 화면 밖에서는 자동 재생을 멈추고 다시 보이면 5초 후 재개합니다.
  new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting;
    scheduleMomentAutoplay();
  }, { threshold: .1 }).observe(visual);
  resetCompactView();
})();
