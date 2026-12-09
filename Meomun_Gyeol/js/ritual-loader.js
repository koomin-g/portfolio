// Ritual 06 답변 선택 후 표시하는 원형 로딩 화면
(() => {
  let activeCancel = null;

  // 로딩 화면을 생성하고 종료 시 기존 질문 화면의 상호작용을 복원합니다.
  window.showRitualLoading = function showRitualLoading(onComplete, onReveal) {
    activeCancel?.();
    const template = document.querySelector("[data-ritual-loader-template]");
    if (!template) {
      onReveal?.();
      onComplete?.();
      return () => {};
    }
    const loader = template.content.firstElementChild.cloneNode(true);
    const ring = loader.querySelector(".ritual-loader-progress");
    const percentage = loader.querySelector("[data-ritual-loading-percent]");
    const surfaces = [...document.querySelectorAll("body > .site-header, body > main, body > .site-footer")];
    const originalInert = surfaces.map((element) => element.inert);
    let finished = false;
    let revealed = false;
    let fallbackTimer = 0;
    let percentageFrame = 0;

    // 원 테두리의 실제 진행량을 읽어 중앙 숫자를 동일한 비율로 갱신합니다.
    function updatePercentage() {
      if (finished) return;
      const offset = Number.parseFloat(window.getComputedStyle(ring).strokeDashoffset);
      const value = Math.min(100, Math.max(0, Math.round(100 - offset)));
      percentage.textContent = `${value}%`;
      percentageFrame = value < 100 ? window.requestAnimationFrame(updatePercentage) : 0;
    }

    // 페이드아웃이 시작될 때 결과 화면을 먼저 준비해 로딩 뒤에서 자연스럽게 드러냅니다.
    function revealResult() {
      if (revealed) return;
      revealed = true;
      onReveal?.();
    }

    // 로딩 화면과 잠금을 정리하며 정상 종료일 때만 완료 콜백을 실행합니다.
    function finishLoading(complete = true) {
      if (finished) return;
      if (complete) revealResult();
      finished = true;
      window.clearTimeout(fallbackTimer);
      window.cancelAnimationFrame(percentageFrame);
      document.documentElement.classList.remove("is-ritual-loading");
      document.body.classList.remove("is-ritual-loading");
      surfaces.forEach((element, index) => { element.inert = originalInert[index]; });
      loader.remove();
      activeCancel = null;
      if (complete) onComplete?.();
    }

    // 원 채우기가 아닌 전체 화면의 페이드아웃 종료를 감지합니다.
    function handleLoaderAnimationEnd(event) {
      if (event.target === loader && event.animationName === "ritual-loader-out") finishLoading();
    }

    // 지연 시간이 지난 뒤 전체 화면의 페이드아웃이 시작되는 시점을 감지합니다.
    function handleLoaderAnimationStart(event) {
      if (event.target === loader && event.animationName === "ritual-loader-out") revealResult();
    }

    document.documentElement.classList.add("is-ritual-loading");
    document.body.classList.add("is-ritual-loading");
    surfaces.forEach((element) => { element.inert = true; });
    loader.addEventListener("animationend", handleLoaderAnimationEnd);
    loader.addEventListener("animationstart", handleLoaderAnimationStart);
    document.body.append(loader);
    percentageFrame = window.requestAnimationFrame(updatePercentage);
    // 이벤트가 누락되어도 로딩 화면이 상호작용을 차단한 채 남지 않게 합니다.
    fallbackTimer = window.setTimeout(finishLoading, 3800);
    activeCancel = () => finishLoading(false);
    return activeCancel;
  };
})();

