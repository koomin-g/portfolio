// Ritual 질문 데이터와 한 화면씩 진행하는 체험
(() => {
  const start = document.querySelector("[data-ritual-start]");
  const screen = document.querySelector("[data-ritual-question]");
  if (!start || !screen) return;

  const hero = document.querySelector(".ritual-hero");
  const header = document.querySelector("[data-header]");
  const intro = document.querySelector(".ritual-intro");
  const welcome = document.querySelector("[data-ritual-welcome]");
  const welcomeHeading = welcome.querySelector("h2");
  const begin = welcome.querySelector("[data-ritual-begin]");
  const result = document.querySelector("[data-ritual-result]");
  const resultHeading = result.querySelector("h2");
  const restart = result.querySelector("[data-ritual-restart]");
  const heading = screen.querySelector("h2");
  const progress = screen.querySelector("[data-ritual-progress]");
  const prompt = screen.querySelector("[data-ritual-prompt]");
  const viewport = screen.querySelector("[data-ritual-viewport]");
  const options = screen.querySelector("[data-ritual-options]");
  const layout = screen.querySelector(".ritual-question-layout");
  const progressTrack = screen.querySelector("[data-ritual-test-progress]");
  const progressFill = screen.querySelector("[data-ritual-test-progress-fill]");
  const progressStatus = screen.querySelector(".ritual-test-status");
  const back = screen.querySelector("[data-ritual-back]");
  const exit = screen.querySelector("[data-ritual-exit]");
  const mobile = window.matchMedia("(max-width: 600px)");
  const steps = [
    {
      key: "time", title: "Time", prompt: ["오늘은 어떤 시간에", "머물고 있나요?"],
      choices: [
        ["morning", "아침", "하루를 천천히 시작하는 시간", "test_time_1.png"],
        ["afternoon", "점심", "잠시 여유를 되찾는 시간", "test_time_2.png"],
        ["evening", "저녁", "하루를 차분히 마무리하는 시간", "test_time_3.png"]
      ]
    },
    {
      key: "weather", title: "Weather", prompt: ["오늘의 날씨처럼,", "어떤 분위기가 끌리나요?"],
      choices: [
        ["clear", "맑은 날", "가볍고 산뜻한 분위기", "test_weather_1.png"],
        ["cloudy", "흐린 날", "고요하고 차분한 분위기", "test_weather_2.png"],
        ["rainy", "비 오는 날", "포근하고 깊이 있는 분위기", "test_weather_3.png"]
      ]
    },
    {
      key: "mood", title: "Mood", prompt: ["어떤 순간으로", "채우고 싶나요?"],
      choices: [
        ["refresh", "기분전환", "새로운 에너지가 필요한 순간", "test_mood_1.png"],
        ["rest", "차분한 휴식", "복잡한 생각을 내려놓고 싶은 순간", "test_mood_2.png"],
        ["focus", "집중", "온전히 나에게 몰입하고 싶은 순간", "test_mood_3.png"]
      ]
    },
    // Ritual 06-1 기분전환 Moment
    {
      key: "moment-refresh", answerKey: "moment", title: "Moment",
      prompt: ["오늘은", "어떤 새로운 바람이", "불어오길 바라나요?"],
      choices: [
        ["light-refresh", "가벼운 환기", "", "test_moment_04-1_1.png"],
        ["new-energy", "새로운 활력", "", "test_moment_04-1_2.png"],
        ["sensory-stimulation", "감각의 자극", "", "test_moment_04-1_3.png"]
      ]
    },
    // Ritual 06-2 차분한 휴식 Moment
    {
      key: "moment-rest", answerKey: "moment", title: "Moment",
      prompt: ["지금 내 마음에는", "어떤 쉼이 필요한가요?"],
      choices: [
        ["clear-thoughts", "복잡한 생각의 비움", "", "test_moment_04-2_1.png"],
        ["relaxation", "몸과 마음의 이완", "", "test_moment_04-2_2.png"],
        ["complete-rest", "온전한 쉼", "", "test_moment_04-2_3.png"]
      ]
    },
    // Ritual 06-3 집중 Moment
    {
      key: "moment-focus", answerKey: "moment", title: "Moment",
      prompt: ["어떤 생각에", "천천히 잠겨보고 싶나요?"],
      choices: [
        ["organize-thoughts", "생각의 정리", "", "test_moment_04-3_1.png"],
        ["deep-focus", "깊은 집중", "", "test_moment_04-3_2.png"],
        ["quiet-reflection", "고요한 사색", "", "test_moment_04-3_3.png"]
      ]
    }
  ];
  // Mood의 선택값과 표시할 Moment 화면을 연결합니다.
  const momentBranches = { refresh: 3, rest: 4, focus: 5 };
  let answers = {};
  let current = -1;
  let scrollFrame = 0;
  let activeChoice = 0;
  let carouselMode = mobile.matches;
  let autoplayTimer = 0;
  let settleTimer = 0;
  let pointerActive = false;
  let hoveringChoice = false;
  let cancelLoading = null;
  let keyboardNavigation = false;
  let autoplayFinished = false;
  let autoplayNextIndex = 1;
  let autoplayEpoch = 0;
  let dragState = null;
  let suppressDragClick = false;

  // 키보드로 질문을 전환할 때 제목의 포커스 표시를 유지합니다.
  function recordKeyboardNavigation() {
    keyboardNavigation = true;
  }

  // 마우스·터치로 질문에 진입할 때 제목의 기본 포커스 테두리를 숨깁니다.
  function recordPointerNavigation() {
    keyboardNavigation = false;
  }

  // 결과 헤더의 호버·스크롤 상태를 공통 헤더 효과 클래스에 연결합니다.
  function updateResultHeader() {
    if (!header) return;
    const hovering = current === -3 && window.matchMedia("(hover: hover)").matches && header.matches(":hover");
    header.classList.toggle("is-scrolled", window.scrollY > 0 || hovering);
  }

  // 기존 3열 배치를 유지하고 실제 가로 넘침이 있는 큰 화면에만 스크롤을 허용합니다.
  function syncCarouselViewport() {
    viewport.classList.remove("is-carousel-scrollable");
    viewport.classList.toggle("is-carousel-scrollable", !mobile.matches && viewport.scrollWidth > viewport.clientWidth + 1);
  }

  // 모바일 또는 가로 넘침이 있는 화면에서만 슬라이드를 이동합니다.
  function carouselCanScroll() {
    return mobile.matches || viewport.classList.contains("is-carousel-scrollable");
  }

  // 질문의 자동재생을 영구 종료하고 남아 있는 자동 이동 예약을 취소합니다.
  function completeCarouselAutoplay() {
    autoplayFinished = true;
    window.clearTimeout(autoplayTimer);
    autoplayTimer = 0;
  }

  // 드래그 중 임시로 바꾼 선택·스냅 설정과 포인터 캡처를 복원합니다.
  function resetCarouselDrag() {
    if (!dragState) return;
    const previous = dragState;
    dragState = null;
    viewport.style.scrollSnapType = previous.scrollSnapType;
    viewport.style.userSelect = previous.userSelect;
    if (viewport.hasPointerCapture?.(previous.pointerId)) viewport.releasePointerCapture(previous.pointerId);
  }

  // 클릭은 유지하고 스크롤 가능한 영역에서만 마우스 드래그를 준비합니다.
  function beginCarouselPointer(event) {
    if (current < 0 || (event.pointerType === "mouse" && event.button !== 0)) return;
    suppressDragClick = false;
    pointerActive = true;
    stopCarousel();
    if (event.pointerType !== "mouse" || !carouselCanScroll()) return;
    dragState = {
      pointerId: event.pointerId, startX: event.clientX, startScroll: viewport.scrollLeft,
      scrollSnapType: viewport.style.scrollSnapType, userSelect: viewport.style.userSelect, moved: false
    };
  }

  // 실제 드래그일 때만 스크롤하며 CSS 축소 비율과 양끝 경계를 반영합니다.
  function moveCarouselPointer(event) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    const delta = event.clientX - dragState.startX;
    if (!dragState.moved && Math.abs(delta) < 6) return;
    if (!dragState.moved) {
      dragState.moved = true;
      viewport.style.scrollSnapType = "none";
      viewport.style.userSelect = "none";
      viewport.setPointerCapture?.(event.pointerId);
    }
    if (event.cancelable) event.preventDefault();
    const scale = viewport.getBoundingClientRect().width / Math.max(1, viewport.clientWidth);
    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    viewport.scrollLeft = Math.max(0, Math.min(maxScroll, dragState.startScroll - delta / Math.max(.01, scale)));
    requestCenterUpdate();
  }

  // 마우스 드래그 직후 발생한 클릭만 막아 답변이 의도치 않게 선택되지 않도록 합니다.
  function preventCarouselDragClick(event) {
    if (!suppressDragClick || event.detail === 0) return;
    suppressDragClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  // 자동 이동과 스크롤 완료 대기 타이머를 정리합니다.
  function stopCarousel() {
    window.clearTimeout(autoplayTimer);
    window.clearTimeout(settleTimer);
    autoplayTimer = 0;
    settleTimer = 0;
  }

  // 질문별로 1→2→3을 한 번만 재생하고 종료 후 어떤 이벤트로도 다시 예약하지 않습니다.
  function scheduleAutoplay() {
    window.clearTimeout(autoplayTimer);
    autoplayTimer = 0;
    if (autoplayFinished || current < 0 || cancelLoading || !carouselCanScroll() || pointerActive || hoveringChoice || document.hidden || viewport.matches(":focus-within")) return;
    const cards = [...options.children];
    const next = Math.max(autoplayNextIndex, activeChoice + 1);
    if (next >= cards.length) { completeCarouselAutoplay(); return; }
    const epoch = autoplayEpoch;
    autoplayTimer = window.setTimeout(() => {
      if (epoch !== autoplayEpoch) return;
      autoplayTimer = 0;
      if (autoplayFinished || current < 0 || cancelLoading || pointerActive || hoveringChoice || document.hidden || !carouselCanScroll() || viewport.matches(":focus-within")) return;
      autoplayNextIndex = next + 1;
      scrollToCard(cards[next], true);
    }, 3000);
  }

  // 지정한 카드를 중앙으로 이동하며 모션 감소 설정은 즉시 반영합니다.
  function scrollToCard(card, smooth = false) {
    if (!card) return;
    const left = card.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    viewport.scrollTo({ left, behavior: smooth && !reducedMotion ? "smooth" : "instant" });
    if (!smooth || reducedMotion) updateCenteredCard();
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(finishCarouselScroll, smooth && !reducedMotion ? 180 : 0);
  }

  // 스크롤 정착 위치를 기록하며 마지막에 도달한 질문의 자동재생은 다시 시작하지 않습니다.
  function finishCarouselScroll() {
    if (current < 0 || !carouselCanScroll() || pointerActive) return;
    updateCenteredCard();
    scheduleAutoplay();
  }

  // 조작 종료 시 드래그 설정을 복원하고 기존 180ms 정착 대기를 유지합니다.
  function releaseCarousel(event) {
    if (!pointerActive) return;
    if (dragState && event?.pointerId != null && event.pointerId !== dragState.pointerId) return;
    suppressDragClick = Boolean(dragState?.moved);
    pointerActive = false;
    resetCarouselDrag();
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(finishCarouselScroll, 180);
  }

  // 모든 화면에서 원본 카드만 표시해 첫 카드와 마지막 카드 사이의 반복을 막습니다.
  function renderChoices() {
    resetCarouselDrag();
    pointerActive = false;
    hoveringChoice = false;
    carouselMode = mobile.matches;
    const choices = steps[current].choices;
    const cards = choices.map((choice, index) => createChoice(choice, index));
    options.replaceChildren(...cards);
  }

  // 하단 진행 바를 이미지 영역 중앙에 맞추고 모바일은 가운데 카드 너비를 사용합니다.
  function positionProgressBar() {
    const imageArea = viewport.getBoundingClientRect();
    const questionArea = screen.getBoundingClientRect();
    const card = mobile.matches ? options.children[activeChoice] : null;
    const width = card ? card.getBoundingClientRect().width : imageArea.width;
    progressStatus.style.width = `${width}px`;
    progressStatus.style.left = `${imageArea.left + imageArea.width / 2 - questionArea.left}px`;
  }

  // 질문 전체를 화면 안에 맞춰 중앙에 배치합니다.
  function fitQuestionToScreen() {
    if (current < 0) return;
    const screenStyle = window.getComputedStyle(screen);
    const availableHeight = Math.max(1, screen.clientHeight - parseFloat(screenStyle.paddingTop) - parseFloat(screenStyle.paddingBottom));
    // 모바일은 화면 폭을 유지하고 글자와 카드 크기만 세로 공간에 맞춥니다.
    if (mobile.matches) {
      layout.style.transform = "none";
      layout.style.setProperty("--ritual-fit", "1");
      const scale = Math.min(1, availableHeight / Math.max(1, layout.offsetHeight));
      layout.style.setProperty("--ritual-fit", String(scale));
      positionProgressBar();
      return;
    }
    layout.style.removeProperty("--ritual-fit");
    const scale = Math.min(1, availableHeight / layout.offsetHeight,
      screen.clientWidth / layout.scrollWidth);
    layout.style.transform = `scale(${scale})`;
    positionProgressBar();
  }

  // 화면 크기가 바뀌면 질문 크기와 모바일 카드의 중앙 위치를 갱신합니다.
  function resizeQuestion() {
    if (current < 0) return;
    if (carouselMode !== mobile.matches) {
      stopCarousel();
      renderChoices();
    }
    fitQuestionToScreen();
    positionCards();
    scheduleAutoplay();
  }

  // 현재 질문과 선택값을 브라우저 방문 기록에 저장합니다.
  function saveAnswers() {
    history.replaceState({ ...history.state, ritualAnswers: { ...answers } }, "");
  }

  // 가로 스크롤 중앙의 모바일 카드만 원래 크기와 설명으로 표시합니다.
  function updateCenteredCard() {
    scrollFrame = 0;
    const cards = [...options.children];
    const middle = viewport.scrollLeft + viewport.clientWidth / 2;
    let nearest = null;
    let distance = Infinity;
    cards.forEach((card) => {
      const offset = Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle);
      if (offset < distance) { nearest = card; distance = offset; }
    });
    cards.forEach((card) => card.classList.toggle("is-centered", card === nearest));
    if (nearest && carouselCanScroll()) {
      activeChoice = Number(nearest.dataset.index);
      if (activeChoice === cards.length - 1) completeCarouselAutoplay();
    }
  }

  // 스크롤 중 카드 위치 갱신을 화면 프레임당 한 번으로 제한합니다.
  function requestCenterUpdate() {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateCenteredCard);
    if (!carouselCanScroll() || current < 0) return;
    window.clearTimeout(autoplayTimer);
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(finishCarouselScroll, 180);
  }

  // 기존 배치를 유지하며 스크롤 가능한 화면의 현재 카드를 중앙에 배치합니다.
  function positionCards() {
    if (current < 0) return;
    syncCarouselViewport();
    if (!carouselCanScroll()) return;
    const card = options.children[activeChoice];
    if (!card) return;
    viewport.scrollLeft = card.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2;
    updateCenteredCard();
  }

  // 이미지와 제목, 설명 전체를 하나의 선택 버튼으로 만듭니다.
  function createChoice(choice, index) {
    const [value, title, description, image] = choice;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ritual-choice";
    button.dataset.value = value;
    button.dataset.index = String(index);
    button.setAttribute("aria-label", description ? `${title}, ${description}` : title);
    const answerKey = steps[current].answerKey || steps[current].key;
    button.setAttribute("aria-pressed", String(answers[answerKey] === value));
    const picture = document.createElement("img");
    picture.src = `images/${image}`;
    picture.alt = "";
    picture.width = 358;
    picture.height = 450;
    picture.draggable = false;
    const imageFrame = document.createElement("span");
    imageFrame.className = "ritual-choice-image";
    imageFrame.append(picture);
    const name = document.createElement("span");
    name.className = "ritual-choice-title";
    name.textContent = title;
    const detail = document.createElement("span");
    detail.className = "ritual-choice-description";
    detail.textContent = description;
    button.append(imageFrame, name);
    if (description) button.append(detail);
    button.addEventListener("click", () => selectChoice(value));
    // 마우스나 펜을 카드 위에 두면 자동 슬라이드를 멈춥니다.
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch" || !carouselCanScroll()) return;
      hoveringChoice = true;
      stopCarousel();
    });
    // 카드에서 커서가 벗어나면 3초 뒤 자동 슬라이드를 재개합니다.
    button.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "touch") return;
      hoveringChoice = false;
      scheduleAutoplay();
    });
    // 방향키로 카드를 탐색하고 Enter 또는 Space로 선택합니다.
    button.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      stopCarousel();
      const last = steps[current].choices.length - 1;
      const next = event.key === "Home" ? 0 : event.key === "End" ? last
        : Math.max(0, Math.min(last, index + (event.key === "ArrowRight" ? 1 : -1)));
      const card = options.children[next];
      card.focus({ preventScroll: true });
      if (carouselCanScroll()) scrollToCard(card, true);
    });
    return button;
  }

  // 세 가지 Moment 분기를 같은 네 번째 단계로 계산해 상단 진행 바를 갱신합니다.
  function updateTestProgress(index) {
    const stage = index < 0 ? 0 : Math.min(index + 1, 4);
    progressTrack.setAttribute("aria-valuenow", String(stage));
    progressTrack.setAttribute("aria-valuetext", `${stage} / 4`);
    progressFill.style.transform = `scaleX(${stage / 4})`;
  }

  // 질문 하나만 표시하고 화면 위쪽으로 이동해 새 제목에 초점을 맞춥니다.
  function showStep(index, focus = true, preserveLoading = false) {
    if (!preserveLoading) {
      cancelLoading?.();
      cancelLoading = null;
    }
    const wasTesting = current >= 0;
    stopCarousel();
    resetCarouselDrag();
    autoplayEpoch += 1;
    autoplayFinished = false;
    autoplayNextIndex = 1;
    suppressDragClick = false;
    pointerActive = false;
    hoveringChoice = false;
    current = index;
    const fullscreen = index >= 0 || index === -2;
    document.documentElement.classList.toggle("is-ritual-testing", fullscreen);
    document.body.classList.toggle("is-ritual-testing", fullscreen);
    document.body.classList.toggle("is-ritual-result", index === -3);
    updateResultHeader();
    hero.hidden = fullscreen || index === -3;
    intro.hidden = fullscreen || index === -3;
    welcome.hidden = index !== -2;
    result.hidden = index !== -3;
    screen.hidden = index < 0;
    screen.classList.toggle("is-moment", index >= 3);
    // 첫 질문도 진행 바가 0에서 늘어나도록 표시 상태를 먼저 반영합니다.
    if (index >= 0 && !wasTesting) void progressFill.offsetWidth;
    updateTestProgress(index);
    if (index < 0) {
      if (index === -2 && focus) {
        window.scrollTo({ top: 0, behavior: "instant" });
        welcomeHeading.focus({ preventScroll: true });
      }
      if (index === -3 && focus) {
        window.scrollTo({ top: 0, behavior: "instant" });
        resultHeading.focus({ preventScroll: true });
      }
      return;
    }
    const step = steps[index];
    screen.dataset.step = step.key;
    progress.textContent = index < 3 ? `0${index + 1} / 03` : "";
    heading.textContent = step.title;
    prompt.replaceChildren(...step.prompt.map((line) => {
      const span = document.createElement("span");
      span.textContent = line;
      return span;
    }));
    activeChoice = 0;
    renderChoices();
    fitQuestionToScreen();
    positionCards();
    if (focus) {
      window.scrollTo({ top: 0, behavior: "instant" });
      heading.classList.toggle("is-pointer-focus", !keyboardNavigation);
      heading.focus({ preventScroll: true });
    }
    scheduleAutoplay();
  }

  // 새 질문의 주소를 기록해 브라우저 뒤로 가기와 앞으로 가기를 지원합니다.
  function navigateToStep(index) {
    const route = index === -2 ? "#ritual-start" : `#ritual-${steps[index].key}`;
    history.pushState({ ritualAnswers: { ...answers }, ritualPrevious: current }, "", route);
    showStep(index);
  }

  // 이전 질문으로 돌아가며 첫 질문에서는 테스트 시작 안내를 표시합니다.
  function goToPreviousQuestion() {
    if (current < 0) return;
    const previous = current === 0 ? -2 : current >= 3 ? 2 : current - 1;
    if (history.state?.ritualPrevious === previous) {
      history.back();
      return;
    }
    // 질문 주소로 바로 들어온 경우에도 사이트를 벗어나지 않고 이전 화면을 표시합니다.
    const destination = previous === -2 ? "#ritual-start" : `#ritual-${steps[previous].key}`;
    history.replaceState({ ritualAnswers: { ...answers } }, "", destination);
    showStep(previous);
  }

  // 테스트를 종료하고 선택값과 화면 잠금을 정리한 뒤 Ritual 일반 화면의 상단으로 이동합니다.
  function exitRitual() {
    answers = {};
    history.replaceState({ ritualAnswers: {}, ritualScroll: 0 }, "", location.pathname + location.search);
    showStep(-1, false);
    window.scrollTo({ top: 0, behavior: "instant" });
    document.querySelector(".brand-logo")?.focus({ preventScroll: true });
  }

  // Mood는 답변에 맞는 Moment로 진행하고 마지막 답변 선택 후 로딩 화면을 표시합니다.
  function selectChoice(value) {
    const step = steps[current];
    answers[step.answerKey || step.key] = value;
    if (current < 1) delete answers.weather;
    if (current < 2) delete answers.mood;
    if (current < 3) delete answers.moment;
    saveAnswers();
    if (current < 2) navigateToStep(current + 1);
    else if (current === 2) navigateToStep(momentBranches[value]);
    else {
      activeChoice = step.choices.findIndex((choice) => choice[0] === value);
      [...options.children].forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.value === value));
      });
      positionCards();
      stopCarousel();
      cancelLoading = window.showRitualLoading(() => {
        cancelLoading = null;
        resultHeading.focus({ preventScroll: true });
      }, () => {
        history.pushState({ ritualAnswers: { ...answers }, ritualPrevious: current }, "", "#ritual-result");
        showStep(-3, false, true);
        window.scrollTo({ top: 0, behavior: "instant" });
      });
    }
  }

  // 인트로의 체험 버튼을 누르면 기존 선택을 비우고 테스트 시작 안내를 표시합니다.
  function startRitual() {
    history.replaceState({ ...history.state, ritualScroll: window.scrollY }, "");
    answers = {};
    navigateToStep(-2);
  }

  // 안내 화면의 Start 버튼을 누르면 Time 첫 질문으로 이동합니다.
  function beginRitual() {
    answers = {};
    navigateToStep(0);
  }

  // 결과 화면에서 선택값을 비우고 테스트 시작 안내로 돌아갑니다.
  function restartRitual() {
    answers = {};
    navigateToStep(-2);
  }

  // 주소와 방문 기록의 선택값에 맞춰 질문 또는 처음 화면을 복원합니다.
  function restoreRoute(event) {
    answers = { ...(history.state?.ritualAnswers || {}) };
    const index = location.hash === "#ritual-result" ? -3 : location.hash === "#ritual-start" ? -2
      : steps.findIndex((step) => location.hash === `#ritual-${step.key}`);
    showStep(index, Boolean(event));
    if (index === -1 && event) {
      window.scrollTo({ top: history.state?.ritualScroll || 0, behavior: "instant" });
      start.focus({ preventScroll: true });
    }
  }

  start.addEventListener("click", startRitual);
  header?.addEventListener("pointerenter", updateResultHeader);
  header?.addEventListener("pointerleave", updateResultHeader);
  window.addEventListener("scroll", updateResultHeader, { passive: true });
  document.addEventListener("keydown", recordKeyboardNavigation, true);
  document.addEventListener("pointerdown", recordPointerNavigation, true);
  begin.addEventListener("click", beginRitual);
  restart.addEventListener("click", restartRitual);
  back.addEventListener("click", goToPreviousQuestion);
  exit.addEventListener("click", exitRitual);
  viewport.addEventListener("scroll", requestCenterUpdate, { passive: true });
  // 터치는 기본 스와이프를 유지하고 마우스는 드래그와 클릭을 구분합니다.
  viewport.addEventListener("pointerdown", beginCarouselPointer);
  viewport.addEventListener("pointermove", moveCarouselPointer);
  viewport.addEventListener("lostpointercapture", releaseCarousel);
  viewport.addEventListener("click", preventCarouselDragClick, true);
  window.addEventListener("pointerup", releaseCarousel);
  window.addEventListener("pointercancel", releaseCarousel);
  viewport.addEventListener("focusin", stopCarousel);
  viewport.addEventListener("focusout", scheduleAutoplay);
  // 탭 복귀 시에도 종료된 질문은 재생하지 않고 진행 중인 질문만 이어갑니다.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopCarousel();
    else scheduleAutoplay();
  });
  window.addEventListener("resize", resizeQuestion);
  window.addEventListener("popstate", restoreRoute);
  // 웹폰트가 적용되거나 질문의 실제 크기가 바뀌어도 화면 안에 맞춥니다.
  document.fonts?.ready.then(resizeQuestion);
  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(resizeQuestion);
    observer.observe(screen);
    observer.observe(layout);
  }
  restoreRoute();
})();

// Ritual 02 Intro 스크롤 등장
(() => {
  const section = document.querySelector(".ritual-intro");
  if (!section || !("IntersectionObserver" in window)) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let observer;

  // Intro 진입 시 순차 등장을 시작하고 완전히 벗어나면 다시 준비합니다.
  function revealRitualIntro(entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= .12) {
        section.classList.add("is-intro-revealed");
      } else if (!entry.isIntersecting) {
        section.classList.remove("is-intro-revealed");
      }
    });
  }

  // 모션 감소 설정에 맞춰 관찰을 시작하거나 원래 내용을 즉시 표시합니다.
  function configureRitualIntroReveal() {
    observer?.disconnect();
    section.classList.remove("is-intro-revealed");
    section.classList.toggle("is-intro-reveal-ready", !reducedMotion.matches);
    if (reducedMotion.matches) return;
    observer = new IntersectionObserver(revealRitualIntro, { threshold: [0, .12] });
    observer.observe(section);
  }

  reducedMotion.addEventListener("change", configureRitualIntroReveal);
  configureRitualIntroReveal();
})();

// Ritual 07 결과의 구간별 스크롤 등장
(() => {
  const result = document.querySelector("[data-ritual-result]");
  if (!result || !("IntersectionObserver" in window)) return;
  const targets = [...result.querySelectorAll("[data-ritual-reveal]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let observer;
  let sessionActive = false;

  // 화면에 도달한 콘텐츠만 한 번 표시하고 해당 요소의 관찰을 종료합니다.
  function revealResultContent(entries) {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || entry.intersectionRatio < .12) return;
      entry.target.classList.add("is-result-revealed");
      observer?.unobserve(entry.target);
    });
  }

  // 결과 진입 때만 초기화하고 로딩이 끝난 뒤 개별 요소의 관찰을 시작합니다.
  function configureResultReveal() {
    const active = !result.hidden && document.body.classList.contains("is-ritual-result");
    if (!active) {
      observer?.disconnect();
      observer = null;
      sessionActive = false;
      result.classList.remove("is-result-reveal-ready");
      return;
    }
    if (!sessionActive) {
      targets.forEach((target) => target.classList.remove("is-result-revealed"));
      sessionActive = true;
    }
    result.classList.toggle("is-result-reveal-ready", !reducedMotion.matches);
    if (reducedMotion.matches) {
      observer?.disconnect();
      observer = null;
      targets.forEach((target) => target.classList.add("is-result-revealed"));
      return;
    }
    if (document.body.classList.contains("is-ritual-loading")) {
      observer?.disconnect();
      observer = null;
      return;
    }
    if (observer) return;
    observer = new IntersectionObserver(revealResultContent, { threshold: [0, .12], rootMargin: "0px 0px -8% 0px" });
    targets.forEach((target) => {
      if (!target.classList.contains("is-result-revealed")) observer.observe(target);
    });
  }

  // 키보드로 접근하거나 결과 제목에 초점을 옮기면 해당 콘텐츠를 표시합니다.
  function revealFocusedResultContent(event) {
    const target = event.target.closest("[data-ritual-reveal]");
    if (!target || !sessionActive) return;
    target.classList.add("is-result-revealed");
    observer?.unobserve(target);
  }

  // 화면 전환과 로딩 종료를 감지하되 기존 테스트 진행에는 개입하지 않습니다.
  new MutationObserver(configureResultReveal).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  result.addEventListener("focusin", revealFocusedResultContent);
  reducedMotion.addEventListener("change", configureResultReveal);
  configureResultReveal();
})();
