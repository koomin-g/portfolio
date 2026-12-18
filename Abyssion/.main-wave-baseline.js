"use strict";

// Main Visual 전용: DOM 파싱 후 다른 섹션/영상 로딩을 기다리지 않고 초기화한다.
// Main Visual 웨이브: PNG 질감의 경로 방향 이류. 전체 이미지 회전/밝기 pulse 없음.
(() => {
  const section = document.querySelector("#main-visual");
  const frame = section?.querySelector(".main-visual-wave-frame");
  const image = frame?.querySelector(".main-visual-wave");
  const path = frame?.querySelector("#main-wave-orbit");
  const back = frame?.querySelector("canvas");
  const front = section?.querySelector(".main-visual-wave-front");
  if (!image || !path || !back || !front) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const width = 1998, height = 787, count = 256, halfBand = 100;
  const layers = [back.getContext("2d"), front.getContext("2d")];
  if (layers.some(context => !context)) return;
  const length = path.getTotalLength();
  const wrap = value => ((value % length) + length) % length;
  const point = distance => path.getPointAtLength(wrap(distance));
  // 조각별 clip으로 만든 atlas를 없애고 원본 PNG의 연속 좌표를 직접 참조한다.
  const resolution = 2048;
  const curve = Array.from({ length: resolution }, (_, index) => {
    const distance = index / resolution * length;
    const p = point(distance), before = point(distance - .5), after = point(distance + .5);
    const angle = Math.atan2(after.y - before.y, after.x - before.x);
    return { x: p.x, y: p.y, nx: -Math.sin(angle), ny: Math.cos(angle) };
  });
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
    const p = point((index + .5) / count * length);
    return { corners: [a[0], b[0], b[1], a[1]], front: index / count > .52 && p.y > 430 };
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
    const active = ready && visible && !document.hidden && !motion.matches;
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
    resize();
    update();
  };
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update(); }).observe(section);
  new ResizeObserver(resize).observe(frame);
  motion.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  image.addEventListener("load", initialize, { once: true });
  if (image.complete) initialize();
})();
