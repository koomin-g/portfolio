"use strict";

// 헤더: 스크롤 상태 및 하나의 전체 펼침형 드롭다운
(() => {
  const header = document.querySelector(".site-header");
  const dropdown = header?.querySelector("#gnb-dropdown");
  if (!header || !dropdown) return;

  const items = [...header.querySelectorAll(".header-menu-item")];
  const triggers = [...header.querySelectorAll(".header-menu-link[aria-controls]")];
  const groups = new Map([...dropdown.querySelectorAll(".header-submenu")]
    .map((group) => [group.getAttribute("aria-labelledby"), group]));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compact = window.matchMedia("(max-width: 1024px)");
  const mobile = window.matchMedia(document.querySelector('link[href="./css/mobile.css"]').media);
  const toggle = header.querySelector(".header-toggle");
  const panel = header.querySelector(".header-nav");
  const groupContainer = dropdown.querySelector(".header-dropdown-groups");
  let isOpen = false;
  let lastTrigger = null;
  let closeTimer = null;
  let pointerInside = false;
  let savedMobileScroll = null;

  const lockMobileScroll = () => {
    if (!mobile.matches || savedMobileScroll !== null) return;
    savedMobileScroll = { x: window.scrollX, y: window.scrollY };
    const root = document.documentElement;
    root.style.setProperty("--mobile-menu-offset", `${-savedMobileScroll.y}px`);
    root.classList.add("is-mobile-menu-open");
  };

  const unlockMobileScroll = () => {
    if (savedMobileScroll === null) return;
    const position = savedMobileScroll;
    savedMobileScroll = null;
    const root = document.documentElement;
    root.classList.remove("is-mobile-menu-open");
    root.style.removeProperty("--mobile-menu-offset");
    window.scrollTo({ left: position.x, top: position.y, behavior: "instant" });
  };

  // ARCHIVE의 빈 열까지 포함해 드롭다운에 대메뉴의 실제 너비를 공유한다.
  const labels = items.map((item) => item.querySelector(".header-menu-link"));
  const updateColumnWidths = () => {
    if (compact.matches) return;
    const columns = labels.map((label) => label.getBoundingClientRect().width + "px").join(" ");
    dropdown.style.setProperty("--header-menu-columns", columns);
  };
  updateColumnWidths();
  if ("ResizeObserver" in window) {
    const columnObserver = new window.ResizeObserver(updateColumnWidths);
    labels.forEach((label) => columnObserver.observe(label));
  }
  window.addEventListener("resize", updateColumnWidths);
  document.fonts?.ready.then(updateColumnWidths);

  const cancelClose = () => {
    window.clearTimeout(closeTimer);
    closeTimer = null;
  };

  // 접근성 설정 변경 시에도 움직임을 줄인다.
  const updateMotion = () => {
    header.style.setProperty("--header-transition", reducedMotion.matches ? "0ms" : "300ms");
  };
  updateMotion();
  reducedMotion.addEventListener("change", updateMotion);

  const setAccordion = (active) => {
    triggers.forEach((control) => {
      const expanded = control === active;
      control.setAttribute("aria-expanded", String(expanded));
      groups.get(control.id).inert = !expanded;
    });
  };

  const setTabletMenu = (open) => {
    if (open) lockMobileScroll();
    else unlockMobileScroll();
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    header.classList.toggle("is-tablet-open", open);
    if (open) panel.scrollTop = 0;
  };

  const closeMenu = () => {
    cancelClose();
    if (header.classList.contains("is-tablet-open")) {
      if (panel.contains(document.activeElement)) toggle.focus({ preventScroll: true });
      setTabletMenu(false);
      setAccordion(null);
    }
    if (!isOpen) return;
    if (dropdown.contains(document.activeElement)) {
      lastTrigger?.focus({ preventScroll: true });
    }
    isOpen = false;
    dropdown.inert = true;
    dropdown.setAttribute("aria-hidden", "true");
    triggers.forEach((trigger) => trigger.setAttribute("aria-expanded", "false"));
    header.classList.remove("is-menu-open");
  };

  const openMenu = (trigger) => {
    if (compact.matches) return;
    cancelClose();
    // ARCHIVE는 닫힌 패널을 열지 않고, 열린 패널에는 영향을 주지 않는다.
    if (!trigger.hasAttribute("aria-controls")) return;
    lastTrigger = trigger;
    if (isOpen) return;
    isOpen = true;
    dropdown.inert = false;
    dropdown.setAttribute("aria-hidden", "false");
    triggers.forEach((control) => control.setAttribute("aria-expanded", "true"));
    header.classList.add("is-menu-open");
  };

  // 같은 링크를 태블릿·모바일에서는 해당 버튼 바로 뒤에 배치해 탭 순서도 맞춘다.
  const syncNavigation = () => {
    closeMenu();
    lastTrigger = null;
    toggle.hidden = !compact.matches;
    triggers.forEach((trigger) => {
      const group = groups.get(trigger.id);
      group.inert = compact.matches;
      trigger.setAttribute("aria-controls", compact.matches ? group.id : dropdown.id);
      if (compact.matches) trigger.after(group);
      else groupContainer.append(group);
    });
    updateColumnWidths();
  };
  if (compact.matches) syncNavigation();
  compact.addEventListener("change", syncNavigation);
  // 600/601px 경계에서도 모바일 잠금을 해제하고 닫힌 메뉴로 전환한다.
  mobile.addEventListener("change", closeMenu);
  toggle.addEventListener("click", () => {
    if (header.classList.contains("is-tablet-open")) closeMenu();
    else setTabletMenu(true);
  });

  items.forEach((item) => {
    const trigger = item.querySelector(".header-menu-link");
    item.addEventListener("pointerenter", () => openMenu(trigger));
    trigger.addEventListener("focus", () => openMenu(trigger));
    trigger.addEventListener("click", () => {
      if (!compact.matches) return openMenu(trigger);
      if (!groups.has(trigger.id)) return;
      const expand = trigger.getAttribute("aria-expanded") !== "true";
      setAccordion(expand ? trigger : null);
      trigger.scrollIntoView({ block: "nearest" });
    });
    trigger.addEventListener("keydown", (event) => {
      const group = groups.get(trigger.id);
      if (compact.matches || event.key !== "ArrowDown" || !group) return;
      event.preventDefault();
      openMenu(trigger);
      group.querySelector(".header-submenu-link").focus();
    });
  });

  dropdown.addEventListener("focusin", (event) => {
    const group = event.target.closest(".header-submenu");
    if (group) lastTrigger = triggers.find((trigger) => trigger.id === group.getAttribute("aria-labelledby"));
  });

  // 개별 메뉴 대신 헤더 본체와 전체 너비 패널을 하나의 유지 영역으로 처리한다.
  header.addEventListener("pointerenter", () => {
    pointerInside = true;
    cancelClose();
  });
  header.addEventListener("pointerleave", () => {
    pointerInside = false;
    if (compact.matches) return;
    cancelClose();
    closeTimer = window.setTimeout(closeMenu, 150);
  });

  header.addEventListener("focusout", (event) => {
    if (compact.matches && event.relatedTarget && !header.contains(event.relatedTarget)) closeMenu();
    // 패널 빈 공간 클릭으로 포커스가 해제되어도 포인터가 내부에 있으면 유지한다.
    if (!event.relatedTarget && pointerInside) return;
    if (isOpen && !header.contains(event.relatedTarget)) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("is-tablet-open")) {
      toggle.focus({ preventScroll: true });
      closeMenu();
      return;
    }
    if (event.key !== "Escape" || !isOpen) return;
    event.preventDefault();
    lastTrigger?.focus({ preventScroll: true });
    closeMenu();
  });

  document.addEventListener("pointerdown", (event) => {
    if (!header.contains(event.target)) closeMenu();
  });

  const updateScroll = () => header.classList.toggle("is-scrolled", !abyssionCapture && (savedMobileScroll?.y ?? window.scrollY) > 0);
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
      lastTrigger?.focus({ preventScroll: true });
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
  const floorGuide = document.querySelector("#floor-guide");
  if (!button || !mainVisual || abyssionCapture) return;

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

  const updateButton = () => {
    pendingFrame = null;
    const bounds = mainVisual.getBoundingClientRect();
    // 버튼 하단을 Floor Guide 끝에서 100px 아래에 멈춘다.
    if (floorGuide) {
      const stopY = floorGuide.getBoundingClientRect().bottom + 100;
      const inset = document.documentElement.clientHeight - stopY;
      button.style.setProperty("--floor-guide-bottom-inset", Math.max(0, inset) + "px");
    }
    // 미구현(높이 0) 상태에서 임의 스크롤 기준으로 버튼을 노출하지 않는다.
    setVisible(bounds.height > 0 && window.scrollY > 0 && bounds.bottom <= 0);
  };

  const scheduleUpdate = () => {
    if (pendingFrame === null) {
      pendingFrame = window.requestAnimationFrame(updateButton);
    }
  };

  const updateMotion = () => {
    button.style.setProperty("--top-button-transition", reducedMotion.matches ? "0ms" : "300ms");
  };
  updateMotion();
  reducedMotion.addEventListener("change", updateMotion);

  updateButton();
  button.hidden = false;
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("load", scheduleUpdate);
  window.addEventListener("pageshow", scheduleUpdate);
  if ("ResizeObserver" in window) {
    const observer = new window.ResizeObserver(scheduleUpdate);
    observer.observe(mainVisual);
    if (floorGuide) observer.observe(floorGuide);
    observer.observe(document.body);
  }

  button.addEventListener("click", () => {
    if (!visible) return;
    // 네이티브 스크롤을 사용하여 연속 클릭 시 별도의 애니메이션을 중첩하지 않는다.
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
  });
})();

// 푸터 최하단에서 Floor Guide 상단까지 하나의 버블 레이어로 연결한다.
(() => {
  const footer = document.querySelector(".site-footer");
  const layer = footer?.querySelector(".footer-bubbles");
  const guide = document.querySelector("#floor-guide");
  if (!layer || !guide) return;
  const divider = footer.querySelector(".footer-bottom");
  const quickLinksTitle = footer.querySelector("#footer-links-title");
  if (!divider || !quickLinksTitle) return;
  const topButton = document.querySelector(".top-button");
  const mobile = matchMedia("(max-width: 600px)");
  const tablet = matchMedia("(max-width: 1024px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let nearby = false;
  let device;
  let request;
  let localSources;
  let pops = [];
  let popStyle;

  // 가로순 목록을 비슷한 개수의 구간으로 나눠 각 구간에서 하나를 선택한다.
  const spread = (items, count) => Array.from({ length: count }, (_, index) =>
    items[Math.floor((index + .5) * items.length / count)]);

  const alternateSides = ([left, right]) => left.flatMap((item, index) =>
    index < right.length ? [item, right[index]] : [item]).concat(right.slice(left.length));

  const addPop = (bubble, index, start, duration, order) => {
    const name = `footer-pop-rise-${index}`;
    const shell = bubble.ownerDocument.createElementNS(bubble.namespaceURI, "g");
    shell.classList.add("footer-bubble-shell");
    shell.append(...bubble.children);

    const ring = bubble.ownerDocument.createElementNS(bubble.namespaceURI, "circle");
    ring.classList.add("footer-bubble-ring");
    ring.setAttribute("r", shell.querySelector("circle").r.baseVal.value * 1.35);
    const particles = shell.cloneNode(false);
    particles.setAttribute("class", "footer-bubble-particles");
    [18, 20, 22, 24, 26, 28].forEach((distance, direction) => {
      const particle = bubble.ownerDocument.createElementNS(bubble.namespaceURI, "circle");
      const angle = (direction + .5) * 2 * Math.PI / 6;
      particle.setAttribute("r", "1.61");
      particle.style.setProperty("--pop-x", distance * Math.cos(angle) + "px");
      particle.style.setProperty("--pop-y", distance * Math.sin(angle) + "px");
      particles.append(particle);
    });
    bubble.append(shell, ring, particles);
    bubble.style.setProperty("--pop-hold", name + "-hold");
    bubble.style.setProperty("--pop-opacity", name + "-opacity");
    bubble.style.setProperty("--pop-shell", name + "-shell");
    bubble.style.setProperty("--pop-ring", name + "-ring");
    bubble.style.setProperty("--pop-particle", name + "-particle");
    const transforms = bubble.transform.baseVal;
    const scale = transforms.numberOfItems > 2 ? transforms.getItem(2).matrix.a : 1;
    pops.push({ bubble, name, start, duration, order, particles, scale,
      ringRadius: ring.r.baseVal.value });
  };

  // 로컬 파일 미리보기에서는 브라우저가 file:// SVG fetch를 허용하지 않는다.
  const readSource = async (name, signal) => {
    if (location.protocol === "file:") {
      localSources ??= new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "./js/footer-bubbles-data.js";
        script.onload = () => resolve(window.footerBubbleSources);
        script.onerror = reject;
        document.head.append(script);
      });
      return (await localSources)[name];
    }
    const response = await fetch(`./svg/abyssion_bubble_stream_${name}.svg`, { signal });
    if (!response.ok) throw new Error(response.statusText);
    return response.text();
  };

  const fit = () => {
    const box = footer.getBoundingClientRect();
    const top = guide.getBoundingClientRect().top;
    const bottom = box.bottom;
    const height = bottom - top;
    const dividerTop = divider.getBoundingClientRect().top;
    const oldFooterHeight = dividerTop - box.top;
    if (oldFooterHeight <= 0 || height <= 0) return;
    layer.style.top = top - box.top + "px";
    layer.style.height = height + "px";

    const svg = layer.firstElementChild;
    if (svg && box.width) {
      const view = svg.viewBox.baseVal;
      const unitsPerPixel = view.width / box.width;
      view.height = height * unitsPerPixel;
      // 최하단에서 파동과 입자가 잘리지 않는 최소 여백만 둔다.
      const inset = Math.max(32, ...pops.map(pop => 2 * pop.ringRadius * pop.scale / unitsPerPixel + 2));
      const distance = height - inset;
      if (distance <= 0) return;
      const riseScale = distance / oldFooterHeight;
      layer.style.setProperty("--bubble-birth", distance * unitsPerPixel + "px");
      layer.style.setProperty("--rise-scale", riseScale);

      // 팝 중심은 제목의 윗선을 통과한 뒤에만 나타날 수 있다.
      const titleTop = quickLinksTitle.getBoundingClientRect().top;
      const minimumTravel = Math.max(0, bottom - inset - titleTop);
      const travelRange = distance - inset - minimumTravel;
      const bands = [
        pops.filter(pop => pop.start < .5),
        pops.filter(pop => pop.start >= .5),
      ];
      bands.forEach((band, bandIndex) => {
        if (!band.length) return;
        band.sort((a, b) => a.order - b.order);
        const travelTime = pop => (minimumTravel + pop.start * travelRange) * pop.duration / oldFooterHeight;
        const first = band.reduce((earlier, pop) => travelTime(pop) < travelTime(earlier) ? pop : earlier);
        band.splice(band.indexOf(first), 1);
        band.unshift(first);
        const travelTimes = band.map(travelTime);
        const earliest = travelTimes[0];
        const cycle = Math.max(...travelTimes) + .95 + 1.15 * bandIndex;
        band.forEach((pop, index) => {
          const popTime = travelTimes[index];
          const slot = (index + (index % 2 ? .64 : .29)) / band.length * cycle;
          // 양의 지연으로 시작 프레임만 늦춘다. 매 반복은 같은 최하단 위치에서 시작한다.
          const delay = (earliest + slot - popTime + cycle) % cycle;
          pop.timing = { cycle, popTime };
          pop.bubble.style.setProperty("--pop-cycle", cycle + "s");
          pop.bubble.style.setProperty("--pop-delay", delay + "s");
          pop.bubble.style.setProperty("--pop-rise", pop.name + "-rise");
        });
      });
      const rules = pops.map(pop => {
        const { name, duration, particles, scale } = pop;
        const riseCycle = duration * riseScale;
        const { cycle, popTime } = pop.timing;
        const pathStart = 100 * popTime / riseCycle;
        const start = 100 * popTime / cycle;
        const swell = start - 100 * .09 / cycle;
        const peak = start - 100 * .016 / cycle;
        const end = start + 100 * .4 / cycle;
        const travel = popTime / riseCycle * distance * unitsPerPixel;
        const fadeAtPop = pathStart < 6 ? pathStart / 6
          : pathStart < 55 ? 1 - .2 * (pathStart - 6) / 49 : .8 * (100 - pathStart) / 45;
        // 입자 이동 거리를 SVG와 원본 물방울의 배율에 관계없이 CSS px로 유지한다.
        particles.style.scale = unitsPerPixel / scale;
        return `
          @keyframes ${name}-rise {
            from { opacity: 0; }
            ${pathStart > 6 ? `${6 * riseCycle / cycle}% { opacity: var(--strength); }` : ""}
            ${pathStart > 55 ? `${55 * riseCycle / cycle}% { opacity: calc(var(--strength) * .8); }` : ""}
            ${start}% { opacity: calc(var(--strength) * ${fadeAtPop}); }
            to { opacity: 0; }
          }
          @keyframes ${name}-hold {
            from { translate: 0 calc(var(--bubble-birth) - var(--origin-y)); }
            ${start}%, to { translate: 0 calc(var(--bubble-birth) - var(--origin-y) - ${travel}px); }
          }
          @keyframes ${name}-opacity {
            from { opacity: 0; animation-timing-function: step-end; }
            ${start}%, to { opacity: 1; }
          }
          @keyframes ${name}-shell {
            from, ${swell}% { opacity: 1; scale: 1; }
            ${swell}% { animation-timing-function: ease-out; }
            ${peak}% { opacity: 1; scale: 1.35; animation-timing-function: step-end; }
            ${start}%, to { opacity: 0; }
          }
          @keyframes ${name}-ring {
            from { opacity: 0; scale: 1; animation-timing-function: step-end; }
            ${start}% { opacity: .8; scale: 1; animation-timing-function: ease-out; }
            ${end}%, to { opacity: 0; scale: 2; }
          }
          @keyframes ${name}-particle {
            from { opacity: 0; translate: 0 0; fill: #D0F2FF; animation-timing-function: step-end; }
            ${start}% { opacity: 1; translate: 0 0; fill: #D0F2FF; animation-timing-function: ease-out; }
            ${end}%, to { opacity: 0; translate: var(--pop-x) var(--pop-y); fill: #8EDAFF; }
          }`;
      }).join("");
      if (popStyle.textContent !== rules) popStyle.textContent = rules;
    }
  };

  const sync = async () => {
    const running = visible && !document.hidden && !reduced.matches;
    layer.classList.toggle("is-running", running);
    const next = mobile.matches ? "mobile" : tablet.matches ? "tablet" : "pc";
    if (device === next) return;
    request?.abort();
    layer.replaceChildren();
    device = null;
    if (!nearby && !visible) return;

    device = next;
    request = new AbortController();
    const { signal } = request;
    try {
      const source = await readSource(device, signal);
      if (signal.aborted) return;
      const svg = new DOMParser().parseFromString(source, "image/svg+xml").documentElement;
      const originals = [...svg.querySelectorAll('g[id^="bubble-"]')];
      const bubbles = originals.flatMap((bubble, index) => {
        if (index % 2) return [bubble];
        const copy = bubble.cloneNode(true);
        copy.id += "-copy";
        bubble.after(copy);
        return [bubble, copy];
      });
      const popCount = Math.round(bubbles.length * .6);
      const middleCount = Math.round(popCount / 2);
      const readX = bubble => bubble.transform.baseVal.getItem(0).matrix.e;
      const center = svg.viewBox.baseVal.width / 2;
      const sides = [
        bubbles.filter(bubble => readX(bubble) < center).sort((a, b) => readX(a) - readX(b)),
        bubbles.filter(bubble => readX(bubble) >= center).sort((a, b) => readX(b) - readX(a)),
      ];
      const leftPopCount = Math.round(popCount * sides[0].length / bubbles.length);
      const footerBox = footer.getBoundingClientRect();
      const button = topButton?.getBoundingClientRect();
      const targetX = button && footerBox.width
        ? (button.left + button.width / 2 - footerBox.left) * svg.viewBox.baseVal.width / footerBox.width
        : svg.viewBox.baseVal.width * .95;
      // TOP 버튼 가로 구간에 서로 다른 원본 X의 팝 대상을 유지한다.
      const rightByDistance = [...sides[1]].sort((a, b) => Math.abs(readX(a) - targetX) - Math.abs(readX(b) - targetX));
      const usedX = new Set();
      const distinctRight = rightByDistance.filter(bubble => {
        const x = readX(bubble);
        if (usedX.has(x)) return false;
        usedX.add(x);
        return true;
      });
      const lane = new Set(distinctRight.slice(0, 4));
      const baseRight = spread(sides[1], popCount - leftPopCount);
      const otherRight = spread(baseRight.filter(bubble => !lane.has(bubble)), baseRight.length - lane.size);
      const selected = [spread(sides[0], leftPopCount), [...lane, ...otherRight].sort((a, b) => readX(b) - readX(a))];
      const leftMiddleCount = Math.round(middleCount * selected[0].length / popCount);
      const middle = [spread(selected[0], leftMiddleCount), spread(selected[1], middleCount - leftMiddleCount)];
      const middleBubbles = new Set(middle.flat());
      const upper = selected.map(side => side.filter(bubble => !middleBubbles.has(bubble)));
      const middleSlots = new Map(alternateSides(middle).map((bubble, index) => [bubble, index]));
      const upperSlots = new Map(alternateSides(upper).map((bubble, index) => [bubble, index]));
      pops = [];
      popStyle = svg.ownerDocument.createElementNS(svg.namespaceURI, "style");
      svg.append(popStyle);
      bubbles.forEach((bubble, index) => {
        const { e: x, f: y } = bubble.transform.baseVal.getItem(0).matrix;
        const duration = (12 + x % 8) * 2 / 3 / 1.3;
        bubble.style.setProperty("--origin-y", y + "px");
        bubble.style.setProperty("--strength", bubble.getAttribute("opacity"));
        bubble.style.setProperty("--duration", duration + "s");
        bubble.style.setProperty("--delay", ((index * .61803398875) % 1) * 9 + "s");
        if (middleSlots.has(bubble) || upperSlots.has(bubble)) {
          const inMiddle = middleSlots.has(bubble);
          const slot = inMiddle ? middleSlots.get(bubble) : upperSlots.get(bubble);
          const start = (inMiddle ? 0 : .5) + .5 * (((slot + .5) * .61803398875) % 1);
          addPop(bubble, index, start, duration, slot);
        }
      });
      layer.replaceChildren(svg);
      fit();
    } catch (error) {
      if (signal.aborted) return;
      device = null;
      console.warn("Footer 버블 SVG를 불러오지 못했습니다.", error);
    }
  };

  const resize = new ResizeObserver(fit);
  resize.observe(guide);
  resize.observe(footer);
  resize.observe(divider);
  resize.observe(quickLinksTitle);
  fit();
  if (abyssionCapture) {
    nearby = true;
    const prepare = () => { abyssionCapture.footer = sync(); };
    prepare();
    for (const query of [mobile, tablet]) query.addEventListener("change", prepare);
    return;
  }
  // 진입 전에 정지된 첫 화면을 준비하고 실제 교차 시점에만 재생한다.
  new IntersectionObserver(([entry]) => {
    nearby = entry.isIntersecting;
    sync();
  }, { rootMargin: "900px 0px" }).observe(layer);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(layer);
  for (const query of [mobile, tablet, reduced]) query.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
})();

// Custom Cursor — 포인터 입력만 관찰하며 기존 클릭/포커스/선택 이벤트는 유지한다.
(() => {
  if (abyssionCapture) return;
  const media = matchMedia("(min-width: 1025px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const root = document.documentElement;
  const actionable = 'a[href], button, [role="button"], [role="link"], summary';
  const nativeArea = 'input, textarea, select, option, video[controls], audio[controls], iframe, object, embed';
  let cursor = null;
  let point = null;
  let frame = null;
  let selecting = false;

  const hide = () => {
    root.classList.remove("has-custom-cursor");
    if (!cursor) return;
    if (cursor.hasAttribute("popover") && cursor.matches(":popover-open")) cursor.hidePopover();
    cursor.hidden = true;
  };

  const isActionable = target => {
    const control = target.closest(actionable);
    return Boolean(control && !control.matches(":disabled") && !control.closest('[aria-disabled="true"], [inert]'));
  };

  const onScrollbar = (target, x, y) => {
    if (x >= root.clientWidth || y >= root.clientHeight) return true;
    for (let node = target; node && node !== root; node = node.parentElement) {
      if (!(node instanceof HTMLElement)) continue;
      const style = getComputedStyle(node);
      const borderX = parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
      const borderY = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
      const vertical = node.offsetWidth - node.clientWidth - borderX > 1 && node.scrollHeight > node.clientHeight;
      const horizontal = node.offsetHeight - node.clientHeight - borderY > 1 && node.scrollWidth > node.clientWidth;
      const box = node.getBoundingClientRect();
      if (vertical && x >= box.right - parseFloat(style.borderRightWidth) - (node.offsetWidth - node.clientWidth - borderX)) return true;
      if (horizontal && y >= box.bottom - parseFloat(style.borderBottomWidth) - (node.offsetHeight - node.clientHeight - borderY)) return true;
    }
    return false;
  };

  // 텍스트의 실제 글자 위에서만 네이티브 선택 커서를 사용한다. 링크/버튼은 제외한다.
  const onText = (target, x, y) => {
    if (target.closest(actionable) || getComputedStyle(target).userSelect === "none") return false;
    const caret = document.caretPositionFromPoint?.(x, y);
    const fallback = !caret && document.caretRangeFromPoint?.(x, y);
    const node = caret?.offsetNode || fallback?.startContainer;
    const offset = caret?.offset ?? fallback?.startOffset;
    if (node?.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) return false;
    const range = document.createRange();
    for (const index of [offset, offset - 1]) {
      if (index < 0 || index >= node.length) continue;
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      for (const box of range.getClientRects()) {
        if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) return true;
      }
    }
    return false;
  };

  const render = () => {
    frame = null;
    if (!media.matches || !point || document.hidden) return hide();
    const { x, y } = point;
    const target = document.elementFromPoint(x, y);
    if (!target || x < 0 || y < 0 || x >= innerWidth || y >= innerHeight || selecting ||
        document.getSelection()?.isCollapsed === false || target.closest(nativeArea) || target.isContentEditable ||
        onScrollbar(target, x, y) || onText(target, x, y)) return hide();

    if (!cursor) {
      cursor = document.createElement("div");
      cursor.className = "custom-cursor";
      cursor.setAttribute("aria-hidden", "true");
      if (typeof cursor.showPopover === "function") cursor.setAttribute("popover", "manual");
      for (const name of ["ring", "dot"]) {
        const part = document.createElement("span");
        part.className = `custom-cursor-${name}`;
        cursor.append(part);
      }
    }
    const host = document.fullscreenElement || [...document.querySelectorAll("dialog[open]")].at(-1) || document.body;
    if (cursor.parentElement !== host) host.append(cursor);
    cursor.style.setProperty("--cursor-x", `${x}px`);
    cursor.style.setProperty("--cursor-y", `${y}px`);
    const reservationArrow = Boolean(target.closest(".reservation-choice-arrow"));
    cursor.classList.toggle("is-reservation-arrow", reservationArrow);
    cursor.classList.toggle("is-hover", reservationArrow || isActionable(target) || target.matches("#archive-dialog"));
    cursor.hidden = false;
    if (cursor.hasAttribute("popover") && !cursor.matches(":popover-open")) cursor.showPopover();
    root.classList.add("has-custom-cursor");
  };

  const schedule = () => { if (frame === null) frame = requestAnimationFrame(render); };
  const leave = () => { point = null; selecting = false; hide(); };
  const updateMedia = () => {
    leave();
    cursor?.remove();
    cursor = null;
  };
  document.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return leave();
    if (!media.matches) return;
    point = { x: event.clientX, y: event.clientY };
    schedule();
  }, { passive: true });
  document.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse") return leave();
    if (!media.matches) return;
    selecting = onText(event.target, event.clientX, event.clientY);
    if (selecting) hide();
  }, { passive: true });
  document.addEventListener("pointerup", () => { selecting = false; schedule(); }, { passive: true });
  document.addEventListener("selectionchange", schedule);
  document.addEventListener("scroll", schedule, { passive: true, capture: true });
  document.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  document.addEventListener("visibilitychange", () => { if (document.hidden) leave(); });
  document.addEventListener("fullscreenchange", schedule);
  new MutationObserver(schedule).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
  media.addEventListener("change", updateMedia);
})();
