"use strict";

// 헤더: 스크롤 상태 및 키보드·포인터 드롭다운
(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const items = [...header.querySelectorAll(".header-menu-item")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeItem = null;
  let closeTimer = null;
  let pointerInside = false;

  const cancelClose = () => {
    window.clearTimeout(closeTimer);
    closeTimer = null;
  };

  // 접근성 설정 변경 시에도 움직임을 줄인다. 화면 크기 미디어쿼리는 사용하지 않는다.
  const updateMotion = () => {
    header.style.setProperty("--header-transition", reducedMotion.matches ? "0ms" : "300ms");
  };
  updateMotion();
  reducedMotion.addEventListener("change", updateMotion);

  const closeMenu = (keepPanelOpen = false) => {
    cancelClose();
    if (!activeItem) return;
    // 접힌 목록 안의 포커스는 대응하는 대메뉴로 복귀한다.
    const trigger = activeItem.querySelector("[aria-expanded]");
    if (activeItem.querySelector(".header-submenu").contains(document.activeElement)) {
      trigger.focus();
    }
    activeItem.classList.remove("is-open");
    activeItem.querySelector("[aria-expanded]").setAttribute("aria-expanded", "false");
    activeItem.querySelector(".header-submenu").inert = true;
    activeItem = null;
    if (!keepPanelOpen) header.classList.remove("is-menu-open");
  };

  const openMenu = (item) => {
    cancelClose();
    const trigger = item.querySelector("[aria-expanded]");
    // ARCHIVE에는 서브메뉴를 만들지 않고 기존 패널·목록을 그대로 유지한다.
    if (!trigger || activeItem === item) return;
    closeMenu(true);
    activeItem = item;
    item.classList.add("is-open");
    trigger.setAttribute("aria-expanded", "true");
    item.querySelector(".header-submenu").inert = false;
    header.classList.add("is-menu-open");
  };

  items.forEach((item) => {
    const trigger = item.querySelector(".header-menu-link");
    item.addEventListener("pointerenter", () => openMenu(item));
    trigger.addEventListener("focus", () => openMenu(item));
    trigger.addEventListener("click", () => openMenu(item));
    item.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" || !trigger.hasAttribute("aria-expanded")) return;
      event.preventDefault();
      openMenu(item);
      item.querySelector(".header-submenu-link").focus();
    });
  });

  // 개별 메뉴 대신 헤더 본체와 전체 너비 패널을 하나의 유지 영역으로 처리한다.
  header.addEventListener("pointerenter", () => {
    pointerInside = true;
    cancelClose();
  });
  header.addEventListener("pointerleave", () => {
    pointerInside = false;
    cancelClose();
    closeTimer = window.setTimeout(closeMenu, 150);
  });

  header.addEventListener("focusout", (event) => {
    // 패널 빈 공간 클릭으로 포커스가 해제되어도 포인터가 내부에 있으면 유지한다.
    if (!event.relatedTarget && pointerInside) return;
    if (activeItem && !header.contains(event.relatedTarget)) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !activeItem) return;
    event.preventDefault();
    const trigger = activeItem.querySelector("[aria-expanded]");
    trigger.focus();
    closeMenu();
  });

  document.addEventListener("pointerdown", (event) => {
    if (!header.contains(event.target)) closeMenu();
  });

  const updateScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 0);
  updateScroll();
  window.addEventListener("scroll", updateScroll, { passive: true });

  // 헤더 이외의 앵커·직접 진입·뒤로/앞으로 이동에서도 활성 표시를 URL과 맞춘다.
  const sectionLinks = [...header.querySelectorAll('a[href^="#"]')];
  const updateCurrentSection = () => {
    sectionLinks.forEach((link) => {
      if (link.getAttribute("href") === window.location.hash) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };
  updateCurrentSection();
  window.addEventListener("hashchange", updateCurrentSection);

  // 메뉴 이동: 섹션의 scroll-margin-top으로 고정 헤더 높이를 반영한다.
  sectionLinks.forEach((link) => {
    link.addEventListener("click", () => {
      // 접힌 목록 안에 포커스를 남기지 않는다.
      activeItem?.querySelector("[aria-expanded]").focus();
      closeMenu();
    });
  });

  header.querySelector(".header-logo").addEventListener("click", (event) => {
    event.preventDefault();
    closeMenu();
    window.scrollTo({ top: 0, behavior: "instant" });
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    updateCurrentSection();
  });
})();

// TOP 버튼: 실제 Main Visual 경계와 접근성 상태를 함께 관리한다.
(() => {
  const button = document.querySelector(".top-button");
  const mainVisual = document.querySelector("#main-visual");
  if (!button || !mainVisual) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let pendingFrame = null;

  const setVisible = (nextVisible) => {
    if (visible === nextVisible) return;
    visible = nextVisible;
    if (!visible && document.activeElement === button) {
      const logo = document.querySelector(".header-logo");
      if (logo) logo.focus({ preventScroll: true });
      else button.blur();
    }
    button.classList.toggle("is-visible", visible);
    button.inert = !visible;
    button.tabIndex = visible ? 0 : -1;
    button.setAttribute("aria-hidden", String(!visible));
  };

  const updateVisibility = () => {
    pendingFrame = null;
    const bounds = mainVisual.getBoundingClientRect();
    // 미구현(높이 0) 상태에서 임의 스크롤 기준으로 버튼을 노출하지 않는다.
    setVisible(bounds.height > 0 && window.scrollY > 0 && bounds.bottom <= 0);
  };

  const scheduleUpdate = () => {
    if (pendingFrame === null) {
      pendingFrame = window.requestAnimationFrame(updateVisibility);
    }
  };

  const updateMotion = () => {
    button.style.setProperty("--top-button-transition", reducedMotion.matches ? "0ms" : "300ms");
  };
  updateMotion();
  reducedMotion.addEventListener("change", updateMotion);

  updateVisibility();
  button.hidden = false;
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("load", scheduleUpdate);
  window.addEventListener("pageshow", scheduleUpdate);
  if ("ResizeObserver" in window) {
    const observer = new window.ResizeObserver(scheduleUpdate);
    observer.observe(mainVisual);
  }

  button.addEventListener("click", () => {
    if (!visible) return;
    // 네이티브 스크롤을 사용하여 연속 클릭 시 별도의 애니메이션을 중첩하지 않는다.
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
  });
})();
