// 공통 헤더·푸터·탑 버튼 HTML
(() => {
  // 고정 마크업을 파싱하고 페이지 슬롯의 속성과 추가 요소를 실제 DOM에 반영합니다.
  function mountSharedMarkup(slot, marker, markup, prepare) {
    const template = document.createElement("template");
    template.innerHTML = markup;
    const element = template.content.firstElementChild;
    for (const name of slot.getAttributeNames()) {
      if (name !== marker) element.setAttribute(name, slot.getAttribute(name));
    }
    element.append(slot.content);
    prepare?.(element);
    slot.replaceWith(element);
  }

  // 세 슬롯을 동기적으로 교체하여 아래 공통 이벤트와 후속 defer 스크립트가 바로 사용할 수 있게 합니다.
  function mountSharedPage() {
    const headerSlot = document.querySelector("template[data-common-header]");
    const footerSlot = document.querySelector("template[data-common-footer]");
    const scrollTopSlot = document.querySelector("template[data-common-scroll-top]");
    if (headerSlot) mountSharedMarkup(headerSlot, "data-common-header", `
    <header class="site-header" data-header>
      <div class="header-inner">
        <button class="menu-toggle" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="main-navigation"><span></span><span></span><span></span></button>
        <a class="brand-logo" href="index.html" aria-label="머문결 홈">
          <!-- 브랜드 로고: PNG 원본 -->
          <img class="brand-logo-image" src="logo/logo_h_header.png" alt="머문결 Meomun Gyeol" width="932" height="204"></a>
        <!-- 내비게이션 -->
        <nav class="main-navigation" id="main-navigation" aria-label="메인 메뉴">
          <ul class="navigation-list">
            <li class="navigation-item">
              <button class="navigation-link" type="button" aria-expanded="false" aria-controls="brand-submenu">BRAND</button>
              <ul class="submenu" id="brand-submenu"><li><a href="brand.html#brand-top">Story</a></li><li><a href="brand.html#brand-visit-heading">Visit</a></li></ul>
            </li>
            <li class="navigation-item">
              <button class="navigation-link" type="button" aria-expanded="false" aria-controls="shop-submenu">SHOP</button>
              <ul class="submenu" id="shop-submenu"><li><a href="shop.html#incense">Incense</a></li><li><a href="shop.html#tea">Tea</a></li><li><a href="shop.html#coffee">Coffee</a></li></ul>
            </li>
            <li class="navigation-item"><a class="navigation-link" href="ritual.html">RITUAL</a></li>
            <!-- Community 공통 메뉴 및 섹션별 서브메뉴 -->
            <li class="navigation-item">
              <button class="navigation-link" type="button" aria-expanded="false" aria-controls="community-submenu">COMMUNITY</button>
              <ul class="submenu" id="community-submenu"><li><a href="community.html#notice">Notice</a></li><li><a href="community.html#experience">Experience</a></li><li><a href="community.html#moments">Moments</a></li></ul>
            </li>
          </ul>
          <div class="mobile-login-cart"><a href="login.html">LOGIN</a><a href="cart.html">CART</a></div>
        </nav>
        <!-- 헤더 도구 -->
        <div class="header-tools">
          <a class="icon-button search-button" role="link" aria-disabled="true" aria-label="검색"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg></a>
          <a class="icon-button" role="link" aria-disabled="true" aria-label="장바구니"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 6 2-3h10l2 3v15H5V6Z M5 6h14 M9 10v2a3 3 0 0 0 6 0v-2"/></svg></a>
          <a class="icon-button" role="link" aria-disabled="true" aria-label="계정"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="9" r="2.5"/><path d="M7 18v-1a5 4 0 0 1 10 0v1"/></svg></a>
        </div>
      </div>
    </header>
    `);

    if (footerSlot) mountSharedMarkup(footerSlot, "data-common-footer", `
    <footer class="site-footer">
      <div class="footer-inner">
        <div class="footer-top">
          <!-- Footer 브랜드 소개 -->
          <div class="footer-brand">
            <p class="footer-brand-name"><a class="footer-home" href="index.html" aria-label="머문결 메인페이지">머문결<span lang="en">Meomun Gyeol</span></a></p>
            <p class="footer-tagline">천천히, 나에게 머무는 시간</p>
          </div>
          <!-- Footer 메뉴: 준비되지 않은 페이지는 실제 주소 확정 후 연결합니다. -->
          <nav class="footer-navigation" aria-label="사이트 이용 안내">
            <div class="footer-group">
              <h2>CUSTOMER</h2>
              <ul>
                <li><a role="link" aria-disabled="true">고객센터</a></li>
                <li><a role="link" aria-disabled="true">자주 묻는 질문</a></li>
                <li><a role="link" aria-disabled="true">1:1 문의</a></li>
              </ul>
            </div>
            <div class="footer-group">
              <h2>POLICY</h2>
              <ul>
                <li><a role="link" aria-disabled="true">이용약관</a></li>
                <li><a role="link" aria-disabled="true">개인정보처리방침</a></li>
                <li><a role="link" aria-disabled="true">이용안내</a></li>
              </ul>
            </div>
            <div class="footer-group">
              <h2>COMPANY</h2>
              <ul>
                <li><a href="index.html#our-story-heading">브랜드 소개</a></li>
                <li><a href="index.html#visit-store">매장 안내</a></li>
                <li><a role="link" aria-disabled="true">사업자 정보 확인</a></li>
              </ul>
            </div>
          </nav>
        </div>
        <!-- Footer 저작권 -->
        <p class="footer-copyright">© 2026 MEOMUN GYEOL.<span> ALL RIGHTS RESERVED.</span></p>
      </div>
    </footer>
    `, keepLocalFooterLinks);

    if (scrollTopSlot) mountSharedMarkup(scrollTopSlot, "data-common-scroll-top", `
    <button class="scroll-top" type="button" aria-label="페이지 맨 위로 이동" aria-hidden="true" tabindex="-1" data-scroll-top>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7" /></svg>
    </button>
    `);
  }

  // 메인에서는 푸터의 두 섹션 링크를 원래의 현재 문서 링크로 유지합니다.
  function keepLocalFooterLinks(footer) {
    if (!footer.hasAttribute("data-local-footer-links")) return;
    footer.removeAttribute("data-local-footer-links");
    footer.querySelectorAll('a[href^="index.html#"]').forEach((link) => {
      link.setAttribute("href", link.getAttribute("href").slice("index.html".length));
    });
  }

  mountSharedPage();
})();

// 공통 헤더 스크롤 스타일
(() => {
  const header = document.querySelector("[data-header]");
  if (!header) return;
  // 현재 스크롤 위치에 따라 공통 헤더의 블러·그림자를 갱신합니다.
  function updateHeaderScrollState() {
    header.classList.toggle("is-scrolled", window.scrollY > 0);
  }
  window.addEventListener("scroll", updateHeaderScrollState, { passive: true });
  updateHeaderScrollState();
})();

// 헤더 내비게이션
(() => {
  const header = document.querySelector("[data-header]");
  const toggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".main-navigation");
  const groups = [...document.querySelectorAll(".navigation-item")].filter((item) => item.querySelector(".submenu"));
  const compact = window.matchMedia("(max-width: 1024px)");
  const tablet = window.matchMedia("(min-width: 601px) and (max-width: 1024px)");
  if (!header || !toggle || !navigation) return;

  // 모든 페이지에 동일한 태블릿 전용 딤을 준비합니다.
  const dim = document.createElement("div");
  dim.className = "tablet-menu-dim";
  dim.setAttribute("aria-hidden", "true");
  document.body.append(dim);

  // 메뉴를 닫을 때 배경 요소의 원래 키보드 접근 상태를 복원합니다.
  const backgroundStates = new Map();
  function setBackgroundInert(open) {
    if (open) {
      document.querySelectorAll("body > main, body > .site-footer, body > [data-scroll-top]").forEach((element) => {
        if (!backgroundStates.has(element)) backgroundStates.set(element, element.inert);
        element.inert = true;
      });
    } else {
      backgroundStates.forEach((inert, element) => { element.inert = inert; });
      backgroundStates.clear();
    }
  }

  // 하위 메뉴의 표시 상태와 접근성 속성을 함께 갱신합니다.
  function setSubmenu(item, open) {
    item.classList.toggle("is-open", open);
    item.querySelector("button").setAttribute("aria-expanded", String(open));
  }

  // PC 전체 드롭다운을 열거나 닫습니다.
  function setDesktopOpen(open) {
    if (compact.matches) return;
    header.classList.toggle("is-desktop-open", open);
    groups.forEach((item) => setSubmenu(item, open));
  }

  // 태블릿과 모바일 패널을 전환하고 시안처럼 하위 메뉴를 펼쳐 시작합니다.
  function setMenuOpen(open) {
    const wasOpen = header.classList.contains("is-menu-open");
    header.classList.toggle("is-menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    groups.forEach((item) => setSubmenu(item, open));
    const tabletOpen = open && tablet.matches;
    dim.classList.toggle("is-visible", tabletOpen);
    document.documentElement.classList.toggle("is-compact-menu-open", open && compact.matches);
    setBackgroundInert(open && compact.matches);
    if (!open && wasOpen && (navigation.contains(document.activeElement) || document.activeElement === toggle)) {
      (compact.matches ? toggle : header.querySelector(".brand-logo"))?.focus({ preventScroll: true });
    }
  }

  // 열린 메뉴와 헤더 도구 안에서 Tab·Shift+Tab 포커스를 순환합니다.
  function trapMenuFocus(event) {
    if (event.key !== "Tab" || !compact.matches || !header.classList.contains("is-menu-open")) return;
    const controls = [...header.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')].filter((element) =>
      !element.disabled && element.getAttribute("aria-disabled") !== "true" && element.tabIndex >= 0 &&
      !element.closest("[inert]") && element.getClientRects().length && getComputedStyle(element).visibility === "visible"
    );
    const index = controls.indexOf(document.activeElement);
    if (!controls.length) { event.preventDefault(); return; }
    if (index === -1 || (event.shiftKey ? index === 0 : index === controls.length - 1)) {
      event.preventDefault();
      controls[event.shiftKey ? controls.length - 1 : 0].focus({ preventScroll: true });
    }
  }

  // 스크립트나 브라우저가 포커스를 배경으로 옮겨도 열린 헤더로 복귀합니다.
  function keepMenuFocus(event) {
    if (compact.matches && header.classList.contains("is-menu-open") && !header.contains(event.target)) {
      toggle.focus({ preventScroll: true });
    }
  }

  // 우측 아이콘의 기본 이동을 막고 기존 헤더 클릭의 전파 차단을 유지합니다.
  function handleHeaderClick(event) {
    if (event.target.closest(".header-tools .icon-button")) event.preventDefault();
    event.stopPropagation();
  }

  // 메뉴 버튼으로 패널을 열고 닫습니다.
  function handleToggle() { setMenuOpen(toggle.getAttribute("aria-expanded") !== "true"); }

  // 포인터가 헤더와 서브메뉴 배경 전체를 벗어날 때 PC 드롭다운을 닫습니다.
  function handleHeaderLeave(event) {
    if (!header.contains(event.relatedTarget)) setDesktopOpen(false);
  }

  // 키보드 포커스가 메뉴를 벗어나도 포인터가 헤더 안에 있으면 열린 상태를 유지합니다.
  function handleNavigationFocusOut(event) {
    if (!navigation.contains(event.relatedTarget) && !header.matches(":hover")) setDesktopOpen(false);
  }

  // Escape로 메뉴를 닫고 메뉴 버튼으로 포커스를 복귀합니다.
  function handleEscape(event) {
    if (event.key !== "Escape") return;
    if (compact.matches && toggle.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      toggle.focus();
    } else setDesktopOpen(false);
  }

  // 태블릿과 축소 메뉴 기준이 함께 바뀌어도 같은 구간에서는 한 번만 초기화합니다.
  let wasCompact = compact.matches;
  let wasTablet = tablet.matches;
  function resetNavigation() {
    if (wasCompact === compact.matches && wasTablet === tablet.matches) return;
    wasCompact = compact.matches;
    wasTablet = tablet.matches;
    header.classList.remove("is-desktop-open");
    setMenuOpen(false);
  }

  header.addEventListener("click", handleHeaderClick);
  toggle.addEventListener("click", handleToggle);
  // 오른쪽 딤을 클릭하거나 터치하면 메뉴를 닫고 배경 스크롤을 복구합니다.
  dim.addEventListener("click", (event) => {
    event.stopPropagation();
    setMenuOpen(false);
    toggle.focus({ preventScroll: true });
  });
  navigation.addEventListener("mouseenter", () => setDesktopOpen(true));
  header.addEventListener("mouseleave", handleHeaderLeave);
  navigation.addEventListener("focusin", () => setDesktopOpen(true));
  navigation.addEventListener("focusout", handleNavigationFocusOut);
  groups.forEach((item) => {
    const trigger = item.querySelector("button");
    // BRAND·SHOP·COMMUNITY는 해당 페이지 처음으로 이동하고 메뉴 상태를 정리합니다.
    trigger.addEventListener("click", () => {
      const destination = { "brand-submenu": "brand.html#brand-top", "shop-submenu": "shop.html#shop-top", "community-submenu": "community.html" }[trigger.getAttribute("aria-controls")];
      if (destination) {
        setMenuOpen(false);
        setDesktopOpen(false);
        window.location.assign(destination);
        return;
      }
      if (compact.matches) setSubmenu(item, !item.classList.contains("is-open"));
      else setDesktopOpen(!header.classList.contains("is-desktop-open"));
    });
  });
  // 같은 페이지의 하위 메뉴를 눌러도 헤더를 닫고 선택한 영역을 보여줍니다.
  navigation.addEventListener("click", (event) => {
    if (!event.target.closest(".submenu a")) return;
    setMenuOpen(false);
    setDesktopOpen(false);
  });
  document.addEventListener("click", () => { setMenuOpen(false); setDesktopOpen(false); });
  document.addEventListener("keydown", handleEscape);
  document.addEventListener("keydown", trapMenuFocus);
  document.addEventListener("focusin", keepMenuFocus);
  compact.addEventListener("change", resetNavigation);
  tablet.addEventListener("change", resetNavigation);
})();

// 공통 스크롤 등장
// 대상이 12% 보이면 등장시키고 화면을 완전히 벗어나면 다시 준비합니다.
function initializeScrollReveal(section, readyClass, revealedClass, targetSelector) {
  if (!section || !("IntersectionObserver" in window)) return;
  const targets = targetSelector ? section.querySelectorAll(targetSelector) : [section];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const threshold = .12;
  let observer;

  // 진입 기준을 넘거나 화면을 완전히 벗어난 대상의 상태를 갱신합니다.
  function updateReveal(entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
        entry.target.classList.add(revealedClass);
      } else if (!entry.isIntersecting) {
        entry.target.classList.remove(revealedClass);
      }
    });
  }

  // 모션 설정에 맞춰 관찰을 초기화하고 모션 감소 시 내용을 바로 표시합니다.
  function configureReveal() {
    observer?.disconnect();
    targets.forEach((target) => target.classList.remove(revealedClass));
    section.classList.toggle(readyClass, !reducedMotion.matches);
    if (reducedMotion.matches) return;
    observer = new IntersectionObserver(updateReveal, { threshold: [0, threshold] });
    targets.forEach((target) => observer.observe(target));
  }

  reducedMotion.addEventListener("change", configureReveal);
  configureReveal();
}

// Hero 제목 타이핑 및 하단 설명 등장
(() => {
  const hero = document.querySelector("[data-hero-typing]");
  const heading = hero?.querySelector("[data-hero-title]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!heading || hero.dataset.heroTypingReady || reducedMotion.matches || !window.Highlight || !window.CSS?.highlights || !window.Intl?.Segmenter) return;
  hero.dataset.heroTypingReady = "true";

  const descriptions = [...hero.querySelectorAll("[data-hero-description]")];
  const segmenter = new Intl.Segmenter("ko", { granularity: "grapheme" });
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const characters = [];
  let node;
  while ((node = walker.nextNode())) {
    for (const { segment, index } of segmenter.segment(node.data)) {
      if (!segment.trim()) continue;
      characters.push({ node, start: index, end: index + segment.length });
    }
  }
  if (!characters.length) return;

  const hiddenRange = new Range();
  const currentRange = new Range();
  const hidden = new Highlight();
  const current = new Highlight();
  const last = characters[characters.length - 1];
  const interval = 110;
  let frame = 0;
  let startedAt;
  let finished = false;

  // 원본 글자는 변경하지 않고 미표시 구간의 페인트만 숨깁니다.
  function hideRemaining(index) {
    hidden.clear();
    if (index >= characters.length) return;
    hiddenRange.setStart(characters[index].node, characters[index].start);
    hiddenRange.setEnd(last.node, last.end);
    hidden.add(hiddenRange);
  }

  // 완료·페이지 이탈·모션 설정 변경 시 모든 원본 글자와 설명을 복원합니다.
  function finishTyping(animateDescriptions = true) {
    if (finished) return;
    finished = true;
    window.cancelAnimationFrame(frame);
    CSS.highlights.delete("hero-typing-hidden");
    CSS.highlights.delete("hero-typing-current");
    heading.style.removeProperty("--hero-typing-color");
    heading.style.removeProperty("--hero-typing-progress");
    descriptions.forEach((description) => {
      description.classList.remove("is-hero-description-pending");
      if (animateDescriptions && !reducedMotion.matches) description.classList.add("is-hero-description-revealing");
    });
    reducedMotion.removeEventListener("change", handleMotionChange);
    window.removeEventListener("pagehide", handlePageHide);
  }

  // 110ms마다 다음 글자로 이동하고 각 글자를 서서히 선명하게 표시합니다.
  function renderTyping(timestamp) {
    frame = 0;
    if (finished) return;
    if (startedAt === undefined) startedAt = timestamp;
    const elapsed = timestamp - startedAt;
    const index = Math.floor(elapsed / interval);
    if (index >= characters.length) { finishTyping(); return; }
    const character = characters[index];
    hideRemaining(index + 1);
    currentRange.setStart(character.node, character.start);
    currentRange.setEnd(character.node, character.end);
    current.clear();
    current.add(currentRange);
    const progress = Math.min(1, (elapsed % interval) / interval);
    heading.style.setProperty("--hero-typing-progress", `${(1 - (1 - progress) ** 2) * 100}%`);
    frame = window.requestAnimationFrame(renderTyping);
  }

  // 글꼴 로딩이 끝난 뒤 원래 글자색으로 타이핑을 한 번 시작합니다.
  function startTyping() {
    if (finished) return;
    heading.style.setProperty("--hero-typing-color", getComputedStyle(heading).color);
    frame = window.requestAnimationFrame(renderTyping);
  }

  // 실행 중 모션 감소를 선택하면 대기 없이 원문을 표시합니다.
  function handleMotionChange() { if (reducedMotion.matches) finishTyping(false); }

  // 뒤로 가기로 복원되어도 애니메이션을 다시 실행하지 않습니다.
  function handlePageHide() { finishTyping(false); }

  hideRemaining(0);
  CSS.highlights.set("hero-typing-hidden", hidden);
  CSS.highlights.set("hero-typing-current", current);
  descriptions.forEach((description) => description.classList.add("is-hero-description-pending"));
  reducedMotion.addEventListener("change", handleMotionChange);
  window.addEventListener("pagehide", handlePageHide);
  if (document.fonts?.ready) document.fonts.ready.then(startTyping, () => finishTyping(false));
  else startTyping();
})();

// 페이지 맨 위로 이동 버튼
(() => {
  const button = document.querySelector("[data-scroll-top]");
  const visual = document.querySelector(button?.dataset.scrollTopVisual || ".visual-section");
  const region = button?.dataset.scrollTopRegion ? document.querySelector(button.dataset.scrollTopRegion) : null;
  if (!button || !visual) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;

  // 히어로 하단 또는 지정 영역의 시작점에서 300px을 지난 경우 표시하고 숨김 조건을 반영합니다.
  function updateScrollTop() {
    frame = 0;
    const suppressed = Boolean(button.dataset.scrollTopHiddenWhen && document.body.matches(button.dataset.scrollTopHiddenWhen));
    const regionActive = region && !region.hidden;
    const visible = !suppressed && (regionActive ? region.getBoundingClientRect().top <= -300 : !visual.hidden && visual.getBoundingClientRect().bottom <= 0);
    if (!visible && document.activeElement === button) {
      if (suppressed) button.blur();
      else if (regionActive) region.querySelector("h2[tabindex]")?.focus({ preventScroll: true });
      else document.querySelector(".brand-logo")?.focus({ preventScroll: true });
    }
    button.classList.toggle("is-visible", visible);
    button.setAttribute("aria-hidden", String(!visible));
    button.tabIndex = visible ? 0 : -1;
  }

  // 연속 스크롤 이벤트를 화면 갱신 주기에 한 번씩 처리합니다.
  function requestScrollTopUpdate() {
    if (!frame) frame = window.requestAnimationFrame(updateScrollTop);
  }

  // 사용자의 모션 설정에 따라 맨 위로 부드럽게 또는 즉시 이동합니다.
  function scrollToPageTop() {
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
  }

  button.addEventListener("click", scrollToPageTop);
  window.addEventListener("scroll", requestScrollTopUpdate, { passive: true });
  window.addEventListener("resize", requestScrollTopUpdate);
  new ResizeObserver(requestScrollTopUpdate).observe(visual);
  if (region) new ResizeObserver(requestScrollTopUpdate).observe(region);
  // 화면 상태가 바뀌면 스크롤 없이도 버튼의 키보드 접근을 갱신합니다.
  new MutationObserver(requestScrollTopUpdate).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  updateScrollTop();
})();
