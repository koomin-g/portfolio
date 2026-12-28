"use strict";

// 일반 URL에서는 로드하지 않는다. 준비 표시는 브라우저 탭과 html의 상태값에만 남긴다.
(() => {
  const root = document.documentElement;
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const status = (state, label) => {
    root.dataset.capture = state;
    document.title = `[캡처 ${label}] ${abyssionCapture.title}`;
  };

  // 캡처 중 포인터가 지나가도 메뉴나 카드의 활성 상태를 바꾸지 않는다.
  for (const area of document.querySelectorAll(".site-header, main, .site-footer")) area.inert = true;
  const loadImages = async () => {
    const tasks = [];
    for (const image of document.images) {
      if (image.closest("dialog, .exhibition-card[inert], .floor-scene[aria-hidden=true]") ||
          !image.getAttribute("src") || !image.getClientRects().length) continue;
      image.loading = "eager";
      tasks.push(decodeImage(image));
    }
    for (const image of document.querySelectorAll("main svg image")) {
      if (!image.closest("svg").getClientRects().length) continue;
      const url = image.href.baseVal;
      if (url) tasks.push(image.decode ? decodeImage(image) : preloadImage(url));
    }
    for (const [selector, pseudo] of [[".floor-guide", null], [".archive-stage", "::before"]]) {
      const style = getComputedStyle(document.querySelector(selector), pseudo);
      if (style.display === "none") continue;
      for (const match of style.backgroundImage.matchAll(/url\("([^"]+)"\)/g)) {
        tasks.push(preloadImage(match[1]));
      }
    }
    await Promise.all(tasks);
  };

  // 외부 SVG의 독립적인 CSS 타임라인은 부모 페이지에서 멈출 수 없어 현재 프레임을 그린다.
  // 픽셀 읽기나 내보내기 없이 표시만 하므로 file://에서도 같은 방식으로 동작한다.
  const freezeOrbits = () => {
    for (const image of document.querySelectorAll("img.background-orbit")) {
      if (!image.getClientRects().length) continue;
      const canvas = document.createElement("canvas");
      canvas.className = image.className;
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext("2d").drawImage(image, 0, 0);
      image.replaceWith(canvas);
    }
  };

  const waitFor = (video, event) => new Promise((resolve, reject) => {
    const done = signal => {
      video.removeEventListener(event, done);
      video.removeEventListener("error", done, true);
      if (signal?.type === "error" || video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        reject(new DOMException(video.currentSrc, "NetworkError"));
      }
      else resolve();
    };
    video.addEventListener(event, done);
    // MAIN의 <source> 오류는 video 자체에 버블링되지 않는다.
    video.addEventListener("error", done, true);
    if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) done();
  });
  const freezeVideo = async video => {
    video.autoplay = false;
    video.pause();
    video.preload = "auto";
    const source = getDeferredVideoSource(video);
    if (source) {
      if (video.getAttribute("src") !== source) video.src = source;
    } else {
      const selected = video.querySelector(mobileVideoViewport.matches ? "source[data-mobile]" : "source:last-of-type");
      if ((video.src || video.currentSrc) !== selected.src) video.src = selected.src;
    }
    if (!video.readyState) await waitFor(video, "loadedmetadata");
    const time = video.duration * .35;
    if (Math.abs(video.currentTime - time) > .01 || video.seeking) {
      const sought = waitFor(video, "seeked");
      video.currentTime = time;
      await sought;
    }
    if (video.readyState < 2) await waitFor(video, "loadeddata");
    if (video.matches(".main-visual-video")) video.parentElement.classList.add("has-video-frame");
    else video.closest(".exhibition-card").classList.add("is-playing");
  };

  let version = 0;
  const prepare = async id => {
    await frame();
    const videos = document.querySelectorAll(".main-visual-video, .exhibition-card:not([inert]) video");
    await Promise.all([loadImages(), document.fonts.ready, abyssionCapture.footer, abyssionCapture.floor,
      ...Array.from(videos, async video => {
        try {
          await freezeVideo(video);
        } catch (error) {
          if (error.name !== "NetworkError") throw error;
          video.parentElement.classList.remove("has-video-frame", "is-playing");
        }
      })]);
    if (id !== version) return;
    if (!document.querySelector(".footer-bubbles svg") || [...document.fonts].some(font => font.status === "error")) {
      throw new Error("푸터 SVG 또는 웹폰트 로딩 실패");
    }
    await frame();
    freezeOrbits();
    await frame();
    // 버블 본체와 팝 입자는 같은 시각으로 맞춰야 한다. 기기별 상승 거리와 주기가 다르다.
    const bubbleTime = matchMedia("(max-width: 600px)").matches ? 36250
      : matchMedia("(max-width: 1024px)").matches ? 98750 : 119000;
    for (const element of document.querySelectorAll(".intro-wireframe, .vr-deep-flow, .archive-data-field, .reservation-ticket, .floor-sparkles, .footer-bubbles")) {
      for (const animation of element.getAnimations({ subtree: true })) {
        if (!(animation instanceof CSSAnimation)) continue;
        animation.pause();
        if (element.matches(".footer-bubbles")) {
          animation.currentTime = bubbleTime;
        } else if (animation.animationName === "archive-data-pulse" || animation.animationName === "exhibition-curtain-fall") {
          // 원래 음수 지연에서 입자별 위상을 읽고 소등 구간을 피한다.
          const { delay, duration } = animation.effect.getTiming();
          const phase = -delay / duration;
          const progress = animation.animationName === "archive-data-pulse"
            ? .21 + .48 * phase
            : (.21 + .65 * phase) * (element.matches(".exhibition-intro > .intro-wireframe") ? 320 / (422 * 1.12) : 1);
          animation.currentTime = delay + duration * (1 + progress);
        } else {
          animation.currentTime = 2350;
        }
      }
    }
    await frame();
    if (id === version) status("ready", "준비 완료");
  };
  let timer;
  const schedule = () => {
    const id = ++version;
    status("loading", "준비 중");
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const timeout = setTimeout(() => {
        if (id === version) status("loading", "로딩 지연");
      }, 30000);
      try {
        await prepare(id);
      } catch (error) {
        if (id === version) {
          console.error("캡처 준비 실패", error);
          status("error", "준비 실패");
        }
      } finally {
        clearTimeout(timeout);
      }
    }, 120);
  };
  window.addEventListener("resize", schedule);
  schedule();
})();
