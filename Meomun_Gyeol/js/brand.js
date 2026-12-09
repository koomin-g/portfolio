// Brand Intro 영역별 스크롤 등장
(() => {
  const intro = document.querySelector("[data-brand-intro]");
  if (!intro || !("IntersectionObserver" in window)) return;

  const regions = [...intro.querySelectorAll("[data-intro-reveal]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let observer;

  // 화면에 들어온 영역을 표시하고, 화면 아래로 벗어난 영역은 다음 등장을 준비합니다.
  function revealRegions(entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
      else if (entry.boundingClientRect.top >= entry.rootBounds.bottom) entry.target.classList.remove("is-visible");
    });
  }

  // 모션 설정에 맞춰 스크롤 관찰을 시작하거나 모든 문구를 즉시 표시합니다.
  function configureReveal() {
    observer?.disconnect();
    intro.classList.toggle("is-reveal-ready", !reducedMotion.matches);
    if (reducedMotion.matches) return;

    observer = new IntersectionObserver(revealRegions, {
      rootMargin: "0px 0px -12% 0px",
      threshold: 0.15
    });
    regions.forEach((region) => observer.observe(region));
  }

  reducedMotion.addEventListener("change", configureReveal);
  configureReveal();
})();

// Brand Story 그림과 글 묶음의 좌우 스크롤 등장
(() => {
  const story = document.querySelector("[data-brand-story]");
  if (!story || !("IntersectionObserver" in window)) return;

  const rows = [...story.querySelectorAll("[data-story-reveal]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let observer;
  let resetFrame = 0;

  // 맨 위로 바로 이동한 경우에도 화면 아래의 묶음을 재등장 상태로 되돌립니다.
  function resetStoryRowsBelowViewport() {
    resetFrame = 0;
    rows.forEach((row) => {
      if (row.getBoundingClientRect().top >= window.innerHeight) row.classList.remove("is-visible");
    });
  }

  // 스크롤 중 재등장 확인을 화면 갱신당 한 번으로 제한합니다.
  function scheduleStoryReset() {
    if (reducedMotion.matches || resetFrame) return;
    resetFrame = window.requestAnimationFrame(resetStoryRowsBelowViewport);
  }

  // 그림과 글을 함께 표시하고, 화면 아래로 돌아간 묶음은 재등장을 준비합니다.
  function revealStoryRows(entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
      else if (entry.rootBounds && entry.boundingClientRect.top >= entry.rootBounds.bottom) entry.target.classList.remove("is-visible");
    });
  }

  // 모션 설정에 맞춰 두 스토리 묶음의 관찰을 시작하거나 효과를 해제합니다.
  function configureStoryReveal() {
    observer?.disconnect();
    story.classList.toggle("is-reveal-ready", !reducedMotion.matches);
    if (reducedMotion.matches) return;

    observer = new IntersectionObserver(revealStoryRows, {
      rootMargin: "0px 0px -10% 0px",
      threshold: 0.12
    });
    rows.forEach((row) => observer.observe(row));
  }

  reducedMotion.addEventListener("change", configureStoryReveal);
  window.addEventListener("scroll", scheduleStoryReset, { passive: true });
  configureStoryReveal();
})();

// Brand Visit 자동 재생과 드래그 순환 슬라이더
(() => {
  const section = document.querySelector("[data-brand-visit]");
  const gallery = section?.querySelector("[data-visit-gallery]");
  if (!gallery) return;

  const track = gallery.querySelector(".brand-visit-track");
  const originals = [...track.children];
  const count = originals.length;
  const paginationButtons = [...gallery.querySelectorAll("[data-visit-index]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const duration = 1600;
  let current = window.matchMedia("(max-width: 600px)").matches ? 1 : 0;
  let position = current + 1;
  let width = 0;
  let pointer = null;
  let moving = false;
  let hovering = false;
  let inView = false;
  let autoplayTimer;
  let transitionTimer;

  // 트랙 양끝에 순환용 사진을 복제하고 보조 기술에서는 숨깁니다.
  function createLoopSlides() {
    const before = originals[count - 1].cloneNode(true);
    const after = originals[0].cloneNode(true);
    before.setAttribute("aria-hidden", "true");
    after.setAttribute("aria-hidden", "true");
    track.prepend(before);
    track.append(after);
  }

  // 현재 위치를 즉시 또는 느린 애니메이션으로 표시합니다.
  function renderTrack(offset, animate = false) {
    track.style.transition = animate && !reducedMotion.matches ? `transform ${duration}ms cubic-bezier(.42, 0, .58, 1)` : "none";
    track.style.transform = `translate3d(${offset}px, 0, 0)`;
  }

  // 현재 사진 번호와 접근성 상태를 갱신합니다.
  function updateGalleryState() {
    gallery.dataset.current = String(current + 1);
    originals.forEach((slide, index) => slide.setAttribute("aria-hidden", String(index !== current)));
    paginationButtons.forEach((button, index) => button.setAttribute("aria-current", String(index === current)));
  }

  // 예약된 자동 재생을 취소합니다.
  function stopAutoplay() { window.clearTimeout(autoplayTimer); }

  // 사진이 보이고 조작하지 않는 동안 3초 후 다음 사진을 표시합니다.
  function scheduleAutoplay() {
    stopAutoplay();
    if (!inView || hovering || pointer || moving || document.hidden || reducedMotion.matches || gallery.matches(":focus-visible") || gallery.querySelector(":focus-visible")) return;
    autoplayTimer = window.setTimeout(() => moveGallery(1), 3000);
  }

  // 순환 경계의 복제 사진을 동일한 원본 위치로 보정합니다.
  function finishGalleryMove() {
    window.clearTimeout(transitionTimer);
    moving = false;
    position = current + 1;
    renderTrack(-position * width);
    scheduleAutoplay();
  }

  // 자동 재생과 드래그, 방향키가 같은 방식으로 사진을 넘깁니다.
  function moveGallery(direction) {
    if (moving || !width) return;
    stopAutoplay();
    position += direction;
    current = (current + direction + count) % count;
    updateGalleryState();
    if (reducedMotion.matches) { finishGalleryMove(); return; }
    moving = true;
    renderTrack(-position * width, true);
    transitionTimer = window.setTimeout(finishGalleryMove, duration + 100);
  }

  // 이미지 너비가 달라지면 현재 사진에 맞춰 트랙과 드래그 상태를 정렬합니다.
  function measureGallery() {
    const nextWidth = gallery.getBoundingClientRect().width;
    if (Math.abs(nextWidth - width) < .1) return;
    const previousPointer = pointer;
    pointer = null;
    if (previousPointer && gallery.hasPointerCapture(previousPointer.id)) gallery.releasePointerCapture(previousPointer.id);
    gallery.classList.remove("is-dragging");
    width = nextWidth;
    updateGalleryState();
    finishGalleryMove();
  }

  // 사진을 누르면 자동 재생을 멈추고 드래그 시작 위치를 보관합니다.
  function startGalleryDrag(event) {
    if (moving || !event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    if (event.target.closest("button")) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, horizontal: false };
    gallery.setPointerCapture(event.pointerId);
    stopAutoplay();
  }

  // 가로로 끄는 만큼 사진을 이동하고 터치의 세로 스크롤은 유지합니다.
  function dragGallery(event) {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.horizontal && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) pointer.horizontal = true;
    if (!pointer.horizontal) return;
    event.preventDefault();
    pointer.dx = Math.max(-width, Math.min(width, dx));
    gallery.classList.add("is-dragging");
    renderTrack(-position * width + pointer.dx);
  }

  // 드래그 거리에 따라 앞뒤 사진으로 이동하거나 제자리로 돌아갑니다.
  function endGalleryDrag(event) {
    if (!pointer || pointer.id !== event.pointerId) return;
    const distance = event.type === "pointercancel" ? 0 : pointer.dx;
    pointer = null;
    if (gallery.hasPointerCapture(event.pointerId)) gallery.releasePointerCapture(event.pointerId);
    gallery.classList.remove("is-dragging");
    moveGallery(Math.abs(distance) > Math.min(70, width * .14) ? (distance < 0 ? 1 : -1) : 0);
  }

  // 마우스를 올린 동안 사진을 멈춰 충분히 보고 잡을 수 있게 합니다.
  function pauseGalleryOnHover(event) {
    if (event.pointerType !== "mouse") return;
    hovering = true;
    stopAutoplay();
  }

  // 마우스가 벗어나면 자동 재생을 다시 예약합니다.
  function resumeGalleryOnLeave(event) {
    if (event.pointerType !== "mouse") return;
    hovering = false;
    scheduleAutoplay();
  }

  // 버튼에서 포커스가 완전히 빠진 뒤 자동 재생을 다시 예약합니다.
  function resumeGalleryAfterFocus() { window.requestAnimationFrame(scheduleAutoplay); }

  // 좌우 방향키로 사진을 넘깁니다.
  function handleGalleryKey(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    moveGallery(event.key === "ArrowRight" ? 1 : -1);
  }

  // 하단 바를 누르면 선택한 사진으로 이동합니다.
  function handleGalleryControls(event) {
    const button = event.target.closest("button[data-visit-index]");
    if (!button || !gallery.contains(button)) return;
    const direction = Number(button.dataset.visitIndex) - current;
    if (direction) moveGallery(direction);
  }

  // 트랙 이동이 끝났을 때만 순환 위치를 보정합니다.
  function handleGalleryTransition(event) {
    if (event.target === track && event.propertyName === "transform" && moving) finishGalleryMove();
  }

  // 매장이 화면에 보이는 동안에만 자동 재생을 예약합니다.
  function updateGalleryVisibility(entries) {
    inView = entries[0].isIntersecting;
    if (inView) track.querySelectorAll("img").forEach((image) => { image.loading = "eager"; });
    scheduleAutoplay();
  }

  // 운영체제의 모션 설정 변경에 맞춰 전환과 자동 재생을 갱신합니다.
  function updateGalleryMotion() { finishGalleryMove(); }

  // 브라우저 기본 이미지 끌기를 막고 갤러리 드래그만 사용합니다.
  function preventImageDrag(event) { event.preventDefault(); }

  createLoopSlides();
  gallery.addEventListener("pointerdown", startGalleryDrag);
  gallery.addEventListener("pointermove", dragGallery);
  gallery.addEventListener("pointerup", endGalleryDrag);
  gallery.addEventListener("pointercancel", endGalleryDrag);
  gallery.addEventListener("lostpointercapture", endGalleryDrag);
  gallery.addEventListener("pointerenter", pauseGalleryOnHover);
  gallery.addEventListener("pointerleave", resumeGalleryOnLeave);
  gallery.addEventListener("keydown", handleGalleryKey);
  gallery.addEventListener("click", handleGalleryControls);
  gallery.addEventListener("dragstart", preventImageDrag);
  gallery.addEventListener("focusin", stopAutoplay);
  gallery.addEventListener("focusout", resumeGalleryAfterFocus);
  track.addEventListener("transitionend", handleGalleryTransition);
  document.addEventListener("visibilitychange", scheduleAutoplay);
  reducedMotion.addEventListener("change", updateGalleryMotion);
  new ResizeObserver(measureGallery).observe(gallery);
  new IntersectionObserver(updateGalleryVisibility, { threshold: .1 }).observe(gallery);
  measureGallery();
})();
