"use strict";

// 기존 PNG를 한 장의 연속된 메시로 표시한다. 외부 라이브러리/새 에셋을 사용하지 않는다.
window.AbyssionWhaleMesh = (() => {
  const smooth = value => value * value * (3 - 2 * value);
  const regionWeight = (x, y, settings, width, height) => {
    const ax = settings.axisStart[0] * width;
    const ay = settings.axisStart[1] * height;
    const dx = (settings.axisEnd[0] - settings.axisStart[0]) * width;
    const dy = (settings.axisEnd[1] - settings.axisStart[1]) * height;
    const progress = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    const positions = settings.zonePositions;
    const strengths = settings.zoneStrengths;
    if (progress <= positions[0]) return strengths[0];
    for (let i = 0; i < positions.length - 1; i += 1) {
      if (progress <= positions[i + 1]) {
        const blend = smooth((progress - positions[i]) / (positions[i + 1] - positions[i]));
        return strengths[i] + (strengths[i + 1] - strengths[i]) * blend;
      }
    }
    return strengths[strengths.length - 1];
  };

  // GPU와 같은 식을 경계 검사와 수치 검증에도 사용한다.
  const deformPoint = (point, turnX, turnY, settings, width, height) => {
    const weight = regionWeight(point[0], point[1], settings, width, height);
    const angle = (turnX * settings.headYawDegrees + turnY * settings.headTiltDegrees) * weight * Math.PI / 180;
    const pivotX = width * settings.neckX;
    const pivotY = height * settings.neckY;
    const x = point[0] - pivotX;
    const y = point[1] - pivotY;
    return [
      pivotX + x * Math.cos(angle) - y * Math.sin(angle) + turnX * width * settings.headShiftX * weight,
      pivotY + x * Math.sin(angle) + y * Math.cos(angle) + turnY * height * settings.headShiftY * weight,
    ];
  };

  const vertexSource = `
    precision highp float;
    attribute vec2 a_uv;
    varying vec2 v_uv;
    uniform vec2 u_image;
    uniform vec2 u_padding;
    uniform vec2 u_turn;
    uniform vec2 u_axis_start;
    uniform vec2 u_axis_end;
    uniform vec2 u_neck;
    uniform vec2 u_angles;
    uniform vec2 u_shift;
    uniform float u_positions[5];
    uniform float u_strengths[5];
    void main() {
      vec2 point = a_uv * u_image;
      vec2 axis = (u_axis_end - u_axis_start) * u_image;
      float progress = clamp(dot(point - u_axis_start * u_image, axis) / dot(axis, axis), 0.0, 1.0);
      float weight = u_strengths[0];
      for (int i = 0; i < 4; i++) {
        float blend = smoothstep(u_positions[i], u_positions[i + 1], progress);
        weight += (u_strengths[i + 1] - u_strengths[i]) * blend;
      }
      float angle = radians(dot(u_turn, u_angles) * weight);
      vec2 relative = point - u_neck * u_image;
      vec2 deformed = vec2(relative.x * cos(angle) - relative.y * sin(angle), relative.x * sin(angle) + relative.y * cos(angle));
      deformed += u_neck * u_image + u_turn * u_shift * u_image * weight;
      vec2 clip = (deformed + u_padding) / (u_image + 2.0 * u_padding);
      gl_Position = vec4(clip.x * 2.0 - 1.0, 1.0 - clip.y * 2.0, 0.0, 1.0);
      v_uv = a_uv;
    }
  `;
  const fragmentSource = `
    precision mediump float;
    varying vec2 v_uv;
    uniform sampler2D u_texture;
    void main() { gl_FragColor = texture2D(u_texture, v_uv); }
  `;

  const create = ({ image, anchor, settings }) => {
    const canvas = document.createElement("canvas");
    canvas.className = "vr-whale-mesh";
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl", {
      alpha: true, premultipliedAlpha: true, antialias: true, depth: false, stencil: false,
    });
    if (!gl) return null;
    let program = null;
    let texture = null;
    let vertices = null;
    let indices = null;
    let active = false;
    let disposed = false;
    let indexCount = 0;
    let turnLocation = null;
    const shaders = [];
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error("Whale mesh shader unavailable");
      return shader;
    };
    const onLost = () => {
      active = false;
      anchor.classList.remove("is-mesh-active");
    };
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      active = false;
      canvas.removeEventListener("webglcontextlost", onLost);
      anchor.classList.remove("is-mesh-active");
      canvas.remove();
      if (!gl.isContextLost()) {
        if (texture) gl.deleteTexture(texture);
        if (vertices) gl.deleteBuffer(vertices);
        if (indices) gl.deleteBuffer(indices);
        if (program) gl.deleteProgram(program);
        shaders.forEach(shader => gl.deleteShader(shader));
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    };
    const resize = () => {
      if (!active || disposed) return;
      const scale = anchor.clientWidth / width;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      const targetWidth = Math.max(1, Math.round((width + settings.paddingX * 2) * scale * density));
      const targetHeight = Math.max(1, Math.round((height + settings.paddingY * 2) * scale * density));
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        gl.viewport(0, 0, targetWidth, targetHeight);
      }
    };
    const render = (turnX, turnY) => {
      if (!active || disposed || gl.isContextLost()) return false;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(turnLocation, turnX, turnY);
      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
      return true;
    };
    try {
      program = gl.createProgram();
      gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Whale mesh program unavailable");
      gl.useProgram(program);
      const uv = [];
      const triangles = [];
      for (let row = 0; row <= settings.rows; row += 1) {
        for (let column = 0; column <= settings.columns; column += 1) uv.push(column / settings.columns, row / settings.rows);
      }
      for (let row = 0; row < settings.rows; row += 1) {
        for (let column = 0; column < settings.columns; column += 1) {
          const a = row * (settings.columns + 1) + column;
          const b = a + settings.columns + 1;
          triangles.push(a, b, a + 1, a + 1, b, b + 1);
        }
      }
      vertices = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, "a_uv");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      indices = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW);
      indexCount = triangles.length;
      texture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const vector = (name, x, y) => gl.uniform2f(gl.getUniformLocation(program, name), x, y);
      vector("u_image", width, height);
      vector("u_padding", settings.paddingX, settings.paddingY);
      vector("u_axis_start", ...settings.axisStart);
      vector("u_axis_end", ...settings.axisEnd);
      vector("u_neck", settings.neckX, settings.neckY);
      vector("u_angles", settings.headYawDegrees, settings.headTiltDegrees);
      vector("u_shift", settings.headShiftX, settings.headShiftY);
      gl.uniform1fv(gl.getUniformLocation(program, "u_positions[0]"), new Float32Array(settings.zonePositions));
      gl.uniform1fv(gl.getUniformLocation(program, "u_strengths[0]"), new Float32Array(settings.zoneStrengths));
      gl.uniform1i(gl.getUniformLocation(program, "u_texture"), 0);
      turnLocation = gl.getUniformLocation(program, "u_turn");
      gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      canvas.style.left = `${-settings.paddingX / width * 100}%`;
      canvas.style.top = `${-settings.paddingY / height * 100}%`;
      canvas.style.width = `${(width + settings.paddingX * 2) / width * 100}%`;
      canvas.style.height = `${(height + settings.paddingY * 2) / height * 100}%`;
      canvas.addEventListener("webglcontextlost", onLost);
      anchor.append(canvas);
      active = true;
      resize();
      render(0, 0);
      if (gl.getError() !== gl.NO_ERROR) throw new Error("Whale mesh rendering unavailable");
      anchor.classList.add("is-mesh-active");
      return { canvas, render, resize, dispose, get active() { return active && !disposed; } };
    } catch {
      dispose();
      return null;
    }
  };
  return Object.freeze({ create, deformPoint });
})();
