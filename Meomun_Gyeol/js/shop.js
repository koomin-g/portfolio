// Shop New In 및 Best Seller 자동·수동 무한 상품 슬라이더
// 상품 앞뒤에 같은 목록을 연결해 양방향으로 한 상품씩 끊김 없이 이동합니다.
function initializeShopCarousel(section) {
  const viewport = section.querySelector(".shop-products-viewport");
  const track = section.querySelector(".shop-products-track");
  const originals = [...track.children];
  const previous = section.querySelector("[data-shop-prev]");
  const next = section.querySelector("[data-shop-next]");
  const status = section.querySelector("[data-shop-status]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const count = originals.length;
  const pending = [];
  let current = 0;
  let position = count;
  let step = 0;
  let visible = 0;
  let moving = false;

  // 앞뒤 복제 목록에 상품 번호를 유지하고 이미지를 미리 준비합니다.
  function cloneShopProduct(card) {
    const clone = card.cloneNode(true);
    clone.dataset.shopClone = "true";
    clone.querySelector("img").loading = "eager";
    return clone;
  }

  originals.forEach((card, index) => { card.dataset.shopProduct = String(index); });
  track.prepend(...originals.map(cloneShopProduct));
  track.append(...originals.map(cloneShopProduct));
  const cards = [...track.children];

  // 화면에 보이는 실제 카드만 접근성 목록에 노출하고 상품 순서를 안내합니다.
  function updateShopProductStatus() {
    cards.forEach((card, index) => {
      card.setAttribute("aria-hidden", String(index < position || index >= position + visible));
    });
    const numbers = Array.from({ length: Math.min(visible, count) }, (_, index) => (current + index) % count + 1);
    status.textContent = `${count}개 상품 중 ${numbers.join(", ")}번째 상품`;
    previous.disabled = next.disabled = count <= visible;
  }

  // 같은 상품이 놓인 가운데 목록으로 화면 변화 없이 좌표를 정리합니다.
  function normalizeShopPosition() {
    position = count + current;
    track.style.transition = "none";
    track.style.transform = `translateX(${-position * step}px)`;
    void track.offsetWidth;
    track.style.transition = "";
    updateShopProductStatus();
  }

  // 연속 클릭을 순서대로 처리하며 매번 한 카드 거리만 이동합니다.
  function playNextShopMove() {
    if (moving || !pending.length || !step) return;
    const direction = pending.shift();
    current = (current + direction + count) % count;
    position += direction;
    moving = true;
    track.style.transform = `translateX(${-position * step}px)`;
    updateShopProductStatus();
    if (reducedMotion.matches) finishShopMove();
  }

  // 이동이 끝나면 복제 구간을 정리하고 다음 클릭을 처리합니다.
  function finishShopMove() {
    if (!moving) return;
    moving = false;
    normalizeShopPosition();
    playNextShopMove();
  }

  // 상품 트랙 자체의 이동이 완료된 경우에만 다음 동작을 시작합니다.
  function handleShopTransitionEnd(event) {
    if (event.target === track && event.propertyName === "transform") finishShopMove();
  }

  // 이전 상품 한 개를 요청하며 처음 상품 앞에도 마지막 상품이 이어집니다.
  function showPreviousShopProduct() {
    pending.push(-1);
    playNextShopMove();
  }

  // 다음 상품 한 개를 요청하며 마지막 상품 뒤에도 첫 상품이 이어집니다.
  function showNextShopProduct() {
    pending.push(1);
    playNextShopMove();
  }

  // 페이지가 보이고 이전 전환이 끝났을 때 4초마다 한 상품씩 자동 이동합니다.
  function advanceShopProducts() {
    if (document.hidden || reducedMotion.matches || moving || pending.length) return;
    showNextShopProduct();
  }

  // 화면 크기가 바뀌면 현재 상품을 유지한 채 카드 폭과 표시 개수를 다시 계산합니다.
  function resizeShopProducts() {
    visible = Number(getComputedStyle(section).getPropertyValue("--shop-visible"));
    step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
    moving = false;
    normalizeShopPosition();
    playNextShopMove();
  }

  previous.addEventListener("click", showPreviousShopProduct);
  next.addEventListener("click", showNextShopProduct);
  track.addEventListener("transitionend", handleShopTransitionEnd);
  new ResizeObserver(resizeShopProducts).observe(viewport);
  resizeShopProducts();
  window.setInterval(advanceShopProducts, 4000);
}

document.querySelectorAll("[data-shop-carousel]").forEach(initializeShopCarousel);

// Shop Category 고정 스크롤·태블릿 배경 이동·More
// 화면 크기에 따라 상품 목록 노출과 스크롤 방식을 연결합니다.
function initializeShopCategory(section) {
  if (!section) return;
  const stage = section.querySelector(".category-stage");
  const visualScroll = section.querySelector(".category-visual-scroll");
  const visual = section.querySelector(".category-visual");
  const viewport = section.querySelector(".category-products-viewport");
  const grid = section.querySelector(".category-grid");
  const items = [...grid.children];
  const more = section.querySelector(".category-more");
  const status = section.querySelector("[data-category-status]");
  const compact = window.matchMedia("(max-width: 1024px)");
  const mobile = window.matchMedia("(max-width: 600px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let expanded = false;
  let pinStart = 0;
  let scrollDistance = 0;
  let tabletImageDistance = 0;
  let tabletStageTop = 0;
  let desktopStageTop = 0;
  let headerHeight = 0;
  let layoutFrame = 0;
  let scrollFrame = 0;
  let productAnchorFrame = 0;

  // PC에서는 상품을 이동하고 태블릿에서는 박스와 목록을 유지한 채 배경 사진만 움직입니다.
  function updateCategoryScroll() {
    scrollFrame = 0;
    if (!compact.matches) {
      pinStart = section.getBoundingClientRect().top + window.scrollY + parseFloat(getComputedStyle(section).paddingTop) - desktopStageTop;
      const progress = Math.max(0, Math.min(scrollDistance, window.scrollY - pinStart));
      grid.style.transform = `translateY(${-progress}px)`;
      section.classList.toggle("is-scrolling", progress > 1);
      visual.style.removeProperty("--category-parallax-y");
    } else {
      grid.style.removeProperty("transform");
      section.classList.remove("is-scrolling");
      if (mobile.matches) {
        visual.style.removeProperty("--category-parallax-y");
        return;
      }
      const start = section.getBoundingClientRect().top + window.scrollY + parseFloat(getComputedStyle(section).paddingTop) - tabletStageTop;
      const progress = Math.max(0, Math.min(tabletImageDistance, window.scrollY - start));
      visual.style.setProperty("--category-parallax-y", `${-progress}px`);
    }
  }

  // 스크롤 이벤트를 화면 갱신당 한 번으로 모아 처리합니다.
  function requestCategoryScroll() {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateCategoryScroll);
  }

  // PC 목록 전체와 태블릿 4개·모바일 2개의 초기 상품을 구분해 배치합니다.
  function updateCategoryLayout() {
    layoutFrame = 0;
    headerHeight = parseFloat(getComputedStyle(document.body).getPropertyValue("--header-height"));
    const limit = mobile.matches ? 2 : 4;
    items.forEach((item, index) => { item.hidden = compact.matches && !expanded && index >= limit; });
    more.hidden = !compact.matches || expanded || items.length <= limit;
    more.setAttribute("aria-expanded", String(expanded));
    section.classList.add("is-category-ready");

    if (compact.matches) {
      section.style.removeProperty("--category-desktop-top");
      section.style.removeProperty("--category-viewport-height");
      section.style.removeProperty("--category-end-space");
      scrollDistance = 0;
      tabletImageDistance = mobile.matches ? 0 : Math.max(0, visual.clientWidth * Number(section.dataset.backgroundRatio || 1) - visual.clientHeight);
      visualScroll.style.removeProperty("height");
      if (mobile.matches) {
        section.style.removeProperty("height");
        section.style.removeProperty("--category-tablet-top");
      } else {
        // 제목이 헤더 아래에 보이는 위치에서 배경 스크롤 구간을 시작합니다.
        tabletStageTop = headerHeight + 24;
        section.style.setProperty("--category-tablet-top", `${tabletStageTop}px`);
        const style = getComputedStyle(section);
        section.style.height = `${Math.ceil(stage.offsetHeight + tabletImageDistance + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom))}px`;
      }
    } else {
      visualScroll.style.removeProperty("height");
      section.style.removeProperty("--category-tablet-top");
      const height = visual.getBoundingClientRect().height;
      section.style.setProperty("--category-viewport-height", `${height}px`);
      scrollDistance = Math.max(0, grid.getBoundingClientRect().height - viewport.clientHeight);
      // PC 카테고리 이미지는 헤더 아래의 위·아래 여백이 같아지는 위치에 고정합니다.
      const imageOffset = visual.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      const imageTop = headerHeight + (window.innerHeight - headerHeight - height) / 2;
      desktopStageTop = imageTop - imageOffset;
      section.style.setProperty("--category-desktop-top", `${desktopStageTop}px`);
      section.style.setProperty("--category-end-space", `${Math.max(112, window.innerHeight - desktopStageTop - stage.offsetHeight)}px`);
      const style = getComputedStyle(section);
      const paddingTop = parseFloat(style.paddingTop);
      const paddingBottom = parseFloat(style.paddingBottom);
      section.style.height = `${Math.ceil(stage.offsetHeight + scrollDistance + paddingTop + paddingBottom)}px`;
      pinStart = section.getBoundingClientRect().top + window.scrollY + paddingTop - desktopStageTop;
    }
    updateCategoryScroll();
  }

  // 레이아웃 변화와 글꼴 로딩으로 생기는 중복 측정을 한 프레임으로 모읍니다.
  function requestCategoryLayout() {
    if (!layoutFrame) layoutFrame = window.requestAnimationFrame(updateCategoryLayout);
  }

  // More를 누르면 남은 상품을 모두 펼치고 새로 드러난 첫 상품으로 포커스를 옮깁니다.
  function revealRemainingCategory() {
    const firstHidden = items.find((item) => item.hidden);
    expanded = true;
    updateCategoryLayout();
    status.textContent = `${items.length}개 상품을 모두 표시했습니다.`;
    if (firstHidden) {
      firstHidden.tabIndex = -1;
      firstHidden.focus({ preventScroll: true });
    }
    window.dispatchEvent(new Event("shop:category-layout"));
  }

  // 상품 링크로 들어온 경우에만 MORE 뒤 상품을 펼치고 기존 고정 스크롤 구간을 반영합니다.
  function positionCategoryProduct() {
    productAnchorFrame = 0;
    let id;
    try { id = decodeURIComponent(window.location.hash.slice(1)); }
    catch { return; }
    const target = items.find((item) => item.id === id);
    if (!target) return;
    if (compact.matches && target.hidden) revealRemainingCategory();
    updateCategoryLayout();
    viewport.scrollTop = 0;
    viewport.scrollLeft = 0;
    const targetBounds = target.getBoundingClientRect();
    let top;
    if (!compact.matches) {
      const rowOffset = targetBounds.top - grid.getBoundingClientRect().top;
      top = pinStart + Math.min(scrollDistance, Math.max(0, rowOffset));
    } else if (!mobile.matches) {
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      const targetOffset = targetBounds.top - stage.getBoundingClientRect().top;
      top = sectionTop + parseFloat(getComputedStyle(section).paddingTop) + tabletImageDistance + targetOffset - headerHeight - 24;
    } else top = targetBounds.top + window.scrollY - headerHeight - 24;
    window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
    updateCategoryScroll();
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }

  // 전체 카테고리 측정과 글꼴 배치가 끝난 다음 상품 앵커를 정렬합니다.
  function requestCategoryProductAnchor() {
    window.cancelAnimationFrame(productAnchorFrame);
    productAnchorFrame = window.requestAnimationFrame(() => {
      productAnchorFrame = window.requestAnimationFrame(positionCategoryProduct);
    });
  }

  window.addEventListener("hashchange", requestCategoryProductAnchor);
  window.addEventListener("load", requestCategoryProductAnchor);
  document.fonts.ready.then(requestCategoryProductAnchor);
  more.addEventListener("click", revealRemainingCategory);
  window.addEventListener("scroll", requestCategoryScroll, { passive: true });
  window.addEventListener("resize", requestCategoryLayout);
  window.addEventListener("shop:category-layout", requestCategoryLayout);
  compact.addEventListener("change", requestCategoryLayout);
  mobile.addEventListener("change", requestCategoryLayout);
  reducedMotion.addEventListener("change", requestCategoryScroll);
  const observer = new ResizeObserver(requestCategoryLayout);
  observer.observe(stage);
  observer.observe(visual);
  observer.observe(grid);
  document.fonts.ready.then(requestCategoryLayout);
  updateCategoryLayout();
}

document.querySelectorAll("[data-shop-category]").forEach(initializeShopCategory);

// Shop Ritual 배너·Incense·Tea·Coffee 영상 및 기존 이미지 대체 표시
// 첫 영상 프레임이 준비되면 표시하고 로딩 또는 재생 실패 시 기존 이미지를 유지합니다.
function initializeShopVideo(video) {
  if (!video) return;

  // 실제로 출력할 수 있는 프레임이 있을 때만 영상 레이어를 표시합니다.
  function revealShopVideoFrame() {
    if (!video.error && video.readyState >= 2) video.classList.add("is-playing");
  }

  // 첫 프레임이 화면에 제출될 때까지 poster와 아래쪽 대체 이미지를 유지합니다.
  function showShopVideo() {
    if (typeof video.requestVideoFrameCallback === "function") {
      video.requestVideoFrameCallback(revealShopVideoFrame);
    } else revealShopVideoFrame();
  }

  // 영상이 비워지거나 재생에 실패하면 아래에 유지된 기존 이미지를 보여줍니다.
  function showShopVideoFallback() {
    video.classList.remove("is-playing");
  }

  video.muted = true;
  video.addEventListener("playing", showShopVideo);
  video.addEventListener("error", showShopVideoFallback);
  video.addEventListener("emptied", showShopVideoFallback);
  video.querySelector("source")?.addEventListener("error", showShopVideoFallback);
  if (!video.paused && video.readyState >= 2) showShopVideo();
  else video.play().catch(showShopVideoFallback);
}

document.querySelectorAll(".shop-banner-video, .shop-incense-video, .shop-tea-video, .shop-coffee-video").forEach(initializeShopVideo);

