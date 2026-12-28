"use strict";

const mobileVideoViewport = matchMedia("(max-width: 600px)");
const getDeferredVideoSource = video =>
  (mobileVideoViewport.matches && video.dataset.mobileSrc) || video.dataset.src;

// 같은 경로의 WebP가 실패했을 때만 대체본을 요청한다. picture의 기기별 분기는 유지한다.
const imageAlternates = new Map();
const pictureSource = image => [...(image.closest("picture")?.querySelectorAll("source") || [])]
  .find(item => !item.media || matchMedia(item.media).matches);
const imageURL = image => {
  if (image instanceof SVGImageElement) return image.getAttribute("href");
  const source = pictureSource(image);
  return source ? new URL(source.srcset, document.baseURI).href : image.src;
};
const useAlternate = image => {
  const url = imageURL(image);
  if (!url || !/\/images\/[\w-]+\.webp$/.test(url)) return false;
  const key = new URL(url, document.baseURI).href;
  const alternate = key.endsWith("/Abyssion_silver_wave-mobile.webp")
    ? key.replace("-mobile.webp", ".png")
    : key.endsWith("/main-mobile.webp") ? key.replace("-mobile.webp", ".jpg")
    : key.replace(/\.webp$/, /\/archive_(p|panel)_0[123]\.webp$/.test(key) ? ".png" : ".jpg");
  imageAlternates.set(key, alternate);
  if (image instanceof SVGImageElement) {
    image.setAttribute("href", alternate);
  } else {
    const source = pictureSource(image);
    if (source) {
      source.srcset = alternate;
      source.removeAttribute("type");
    } else if (image.src === key) {
      image.src = alternate;
    } else return false;
  }
  return true;
};
document.addEventListener("error", ({ target }) => {
  if (target instanceof HTMLImageElement || target instanceof SVGImageElement) useAlternate(target);
}, true);
// defer 스크립트 실행 전에 실패한 즉시 로드 이미지도 처리한다.
for (const image of document.images) {
  if (image.complete && !image.naturalWidth && image.src) useAlternate(image);
}

const resolvedImage = url => imageAlternates.get(new URL(url, document.baseURI).href) || url;
const decodeImage = async image => {
  const original = imageURL(image);
  try {
    await image.decode();
  } catch (error) {
    // error 이벤트가 먼저 대체 경로를 적용한 경우에도 그 디코딩까지 기다린다.
    if (original === imageURL(image) && !useAlternate(image)) throw error;
    // picture가 변경된 source를 다시 선택한 뒤 디코딩한다.
    if (pictureSource(image)) await new Promise(resolve => requestAnimationFrame(resolve));
    await image.decode();
  }
};
const preloadImage = async url => {
  const image = new Image();
  image.src = resolvedImage(url);
  await decodeImage(image);
  return image.src;
};

// defer 순서상 가장 먼저 실행된다. 일반 페이지에서는 캡처 스크립트를 요청하지 않는다.
const abyssionCapture = new URLSearchParams(location.search).get("capture") === "1"
  ? { title: document.title } : null;
if (abyssionCapture) {
  document.documentElement.dataset.capture = "loading";
  document.title = "[캡처 준비 중] " + abyssionCapture.title;
  document.addEventListener("DOMContentLoaded", () => {
    const script = document.createElement("script");
    script.src = "./js/capture.js";
    script.onerror = () => {
      document.documentElement.dataset.capture = "error";
      document.title = "[캡처 준비 실패] " + abyssionCapture.title;
    };
    document.head.append(script);
  }, { once: true });
}

// Main Visual 전용: DOM 파싱 후 다른 섹션/영상 로딩을 기다리지 않고 초기화한다.
// Main Visual 웨이브: PNG 질감의 경로 방향 이류. 전체 이미지 회전/밝기 pulse 없음.
(() => {
  const section = document.querySelector("#main-visual");
  const frame = section?.querySelector(".main-visual-wave-frame");
  const image = frame?.querySelector(".main-visual-wave");
  const back = frame?.querySelector("canvas");
  const front = section?.querySelector(".main-visual-wave-front");
  const geometry = window.AbyssionMainWaveData;
  if (!image || !back || !front || !geometry) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const width = 1998, height = 787, count = 256, halfBand = 100;
  const layers = [back.getContext("2d"), front.getContext("2d")];
  if (layers.some(context => !context)) return;
  // 전처리한 브라우저 SVG double 좌표를 재사용한다. 런타임 경로 조회 없음.
  const resolution = geometry.resolution;
  const curve = geometry.curve;
  const coordinate = (position, normal) => {
    const u = ((position % 1) + 1) % 1 * resolution;
    const index = Math.floor(u), t = u - index;
    const a = curve[index], b = curve[(index + 1) % resolution];
    const nx = a.nx + (b.nx - a.nx) * t, ny = a.ny + (b.ny - a.ny) * t;
    const norm = Math.hypot(nx, ny);
    return { x: a.x + (b.x - a.x) * t + nx / norm * normal,
      y: a.y + (b.y - a.y) * t + ny / norm * normal };
  };
  const vertices = Array.from({ length: count }, (_, index) =>
    [coordinate(index / count, -halfBand), coordinate(index / count, halfBand)]);
  const cells = Array.from({ length: count }, (_, index) => {
    const a = vertices[index], b = vertices[(index + 1) % count];
    return { corners: [a[0], b[0], b[1], a[1]], front: geometry.front[index] };
  });
  let ready = false, visible = false, request = 0, lastTime = null, elapsed = 0, lastPaint = -1;
  let scale = 1;
  const triangle = (context, destination, texture) => {
    const [p, q, r] = texture, [a, b, c] = destination;
    const ux = q.x - p.x, uy = q.y - p.y, vx = r.x - p.x, vy = r.y - p.y;
    const denominator = ux * vy - vx * uy;
    if (Math.abs(denominator) < .001) return;
    const m11 = ((b.x - a.x) * vy - (c.x - a.x) * uy) / denominator;
    const m21 = (ux * (c.x - a.x) - vx * (b.x - a.x)) / denominator;
    const m12 = ((b.y - a.y) * vy - (c.y - a.y) * uy) / denominator;
    const m22 = (ux * (c.y - a.y) - vx * (b.y - a.y)) / denominator;
    context.save();
    context.beginPath();
    destination.forEach((vertex, index) => {
      // 이웃 면과 동일한 꼭짓점을 공유한다. 경계를 확장하거나 중복 덧칠하지 않는다.
      if (index === 0) context.moveTo(vertex.x, vertex.y); else context.lineTo(vertex.x, vertex.y);
    });
    context.closePath();
    context.clip();
    context.setTransform(m11 * scale, m12 * scale, m21 * scale, m22 * scale,
      (a.x - m11 * p.x - m21 * p.y) * scale, (a.y - m12 * p.x - m22 * p.y) * scale);
    context.drawImage(image, 0, 0, width, height);
    context.restore();
  };
  const paint = () => {
    const phase = elapsed / 8000;
    const texture = Array.from({ length: count }, (_, index) =>
      [coordinate(index / count - phase, -halfBand), coordinate(index / count - phase, halfBand)]);
    layers.forEach(context => {
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, width, height);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      // 겹침 여백 없이 연결된 면을 한 번씩만 그려 반투명 경계 누적을 방지한다.
      context.globalCompositeOperation = "source-over";
    });
    cells.forEach((cell, index) => {
      const context = layers[cell.front ? 1 : 0];
      const a = texture[index], b = texture[(index + 1) % count];
      const uv = [a[0], b[0], b[1], a[1]], v = cell.corners;
      triangle(context, [v[0], v[1], v[2]], [uv[0], uv[1], uv[2]]);
      triangle(context, [v[0], v[2], v[3]], [uv[0], uv[2], uv[3]]);
    });
    layers.forEach(context => {
      context.globalCompositeOperation = "destination-in";
      context.drawImage(image, 0, 0, width, height);
      context.globalCompositeOperation = "source-over";
    });
  };
  const resize = () => {
    scale = Math.min(devicePixelRatio || 1, 2) * frame.clientWidth / width;
    [back, front].forEach(canvas => {
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    });
    if (ready) paint();
  };
  const animate = now => {
    request = 0;
    if (lastTime !== null) elapsed = (elapsed + now - lastTime) % 8000;
    lastTime = now;
    if (lastPaint < 0 || now - lastPaint >= 1000 / 30) { paint(); lastPaint = now; }
    request = requestAnimationFrame(animate);
  };
  const update = () => {
    const active = !abyssionCapture && ready && visible && !document.hidden && !motion.matches;
    frame.classList.toggle("is-texture-ready", ready && !motion.matches);
    if (active && !request) request = requestAnimationFrame(animate);
    else if (!active && request) {
      cancelAnimationFrame(request);
      request = 0;
      lastTime = null;
    }
  };
  const initialize = () => {
    if (ready || !image.naturalWidth) return;
    ready = true;
    if (abyssionCapture) elapsed = 2400;
    resize();
    update();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(frame);
  new ResizeObserver(resize).observe(frame);
  motion.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  image.addEventListener("load", initialize, { once: true });
  if (image.complete) initialize();
})();

// 배경 전환은 웨이브 초기화와 별도로 처리한다.
(() => {
  const video = document.querySelector(".main-visual-video");
  if (!video) return;
  if (abyssionCapture) {
    video.autoplay = false;
    video.pause();
    return;
  }

  const media = video.parentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frameId;
  const showFallback = () => {
    if (frameId !== undefined) video.cancelVideoFrameCallback(frameId);
    frameId = undefined;
    media.classList.remove("has-video-frame");
  };
  const reveal = () => {
    frameId = undefined;
    if (!motion.matches && !video.error && !video.paused && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      media.classList.add("has-video-frame");
    }
  };
  const onPlaying = () => {
    if (frameId !== undefined || media.classList.contains("has-video-frame")) return;
    if (video.requestVideoFrameCallback) {
      frameId = video.requestVideoFrameCallback(reveal);
    } else {
      requestAnimationFrame(() => requestAnimationFrame(reveal));
    }
  };

  video.addEventListener("playing", onPlaying);
  for (const event of ["error", "emptied", "pause", "waiting"]) {
    video.addEventListener(event, showFallback);
  }
  for (const source of video.querySelectorAll("source")) source.addEventListener("error", showFallback);
  let visible = true;
  const syncPlayback = () => {
    if (!visible || document.hidden || motion.matches) {
      video.autoplay = false;
      video.pause();
    } else {
      video.autoplay = true;
      if (video.paused) video.play().catch(error => {
        if (error.name !== "AbortError") showFallback();
      });
    }
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(media);
  document.addEventListener("visibilitychange", syncPlayback);
  const reloadVideo = () => {
    showFallback();
    video.load();
    syncPlayback();
  };
  motion.addEventListener("change", reloadVideo);
  mobileVideoViewport.addEventListener("change", reloadVideo);
  if (!video.paused && video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) onPlaying();
})();
