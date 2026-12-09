// Community 02 검색어 입력 및 키보드 포커스
(() => {
  const form = document.querySelector('.notice-search');
  if (!form) return;

  // 실제 검색 기능이 연결되기 전에는 Enter와 검색 버튼의 폼 제출만 막습니다.
  function preventSearchSubmit(event) {
    event.preventDefault();
  }

  // Tab 키로 접근할 때 검색 입력 영역의 브랜드 색상 포커스 표시를 켭니다.
  function useKeyboardFocus(event) {
    if (event.key === 'Tab') form.classList.add('is-keyboard-navigation');
  }

  // 마우스 또는 터치로 접근할 때 추가 포커스 테두리를 숨깁니다.
  function usePointerFocus() {
    form.classList.remove('is-keyboard-navigation');
  }

  form.addEventListener('submit', preventSearchSubmit);
  document.addEventListener('keydown', useKeyboardFocus);
  document.addEventListener('pointerdown', usePointerFocus);
})();

// Community 03 Experience 스크롤 등장
(() => {
  const section = document.querySelector('.community-experience');
  if (!section || !('IntersectionObserver' in window)) return;
  const targets = [...section.querySelectorAll('[data-experience-reveal]')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let observer;

  // 각 이미지와 문구가 화면에 진입하면 순차 등장하고 완전히 벗어나면 재등장을 준비합니다.
  function revealExperience(entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= .12) {
        entry.target.classList.add('is-experience-revealed');
      } else if (!entry.isIntersecting) {
        entry.target.classList.remove('is-experience-revealed');
      }
    });
  }

  // 기존 Main·Ritual과 같은 진입 기준을 사용하고 모션 감소 설정에서는 즉시 표시합니다.
  function configureExperienceReveal() {
    observer?.disconnect();
    targets.forEach((target) => target.classList.remove('is-experience-revealed'));
    section.classList.toggle('is-experience-reveal-ready', !reducedMotion.matches);
    if (reducedMotion.matches) return;
    observer = new IntersectionObserver(revealExperience, { threshold: [0, .12] });
    targets.forEach((target) => observer.observe(target));
  }

  reducedMotion.addEventListener('change', configureExperienceReveal);
  configureExperienceReveal();
})();

// Community 04 Moments 터치 활성화
(() => {
  const triggers = [...document.querySelectorAll('.moments-trigger')];
  const touchMode = window.matchMedia('(max-width: 1024px), (hover: none)');
  if (!triggers.length) return;
  let activeTrigger = null;

  // 선택한 사진 하나만 활성화하고 버튼의 접근성 상태를 함께 갱신합니다.
  function setActiveMoment(trigger) {
    triggers.forEach((item) => {
      const active = item === trigger;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    activeTrigger = trigger;
  }

  // 태블릿·모바일에서 같은 사진은 해제하고 다른 사진은 새로 활성화합니다.
  function toggleMoment(event) {
    if (!touchMode.matches) return;
    const trigger = event.currentTarget;
    setActiveMoment(activeTrigger === trigger ? null : trigger);
  }

  // Escape 키를 누르면 터치로 활성화한 사진을 해제합니다.
  function closeMoment(event) {
    if (event.key === 'Escape') setActiveMoment(null);
  }

  // 화면 크기 또는 입력 방식이 바뀌면 이전 사진의 활성 상태를 초기화합니다.
  function resetMoments() {
    setActiveMoment(null);
  }

  triggers.forEach((trigger) => trigger.addEventListener('click', toggleMoment));
  document.addEventListener('keydown', closeMoment);
  touchMode.addEventListener('change', resetMoments);
})();
