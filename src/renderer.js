const VS = `
attribute vec3 aPos, aCol, aVec;
attribute vec2 aSF;
uniform mat3 uR;
uniform float uT, uF, uAsp, uPs, uAlpha, uBias, uHair;
varying vec4 vC;

vec3 flow(vec3 p, float t) {
  return vec3(
    sin(p.y * 1.8 + t * 0.5) + 0.5 * sin(p.z * 2.8 + p.x * 1.2 + t * 0.3),
    sin(p.x * 2.1 + t * 0.42 + 1.5) + 0.5 * sin(p.z * 2.4 - t * 0.35 + p.y * 0.8),
    sin(p.x * 2.6 + p.y * 1.0 + t * 0.38) + 0.5 * sin(p.y * 2.2 - t * 0.45)
  );
}

void main() {
  float s = aSF.x;
  float tip = aSF.y;
  vec3 p = aPos;
  p += 0.04 * flow(p, uT);
  p += 0.01 * flow(p * 3.5 + 3.8, uT * 1.8);
  p += 0.003 * vec3(sin(uT * 2.1 + s * 85.0), cos(uT * 2.7 + s * 65.0), sin(uT * 1.5 + s * 45.0));
  vec3 hv = aVec * uHair * (0.6 + 0.4 * sin(uT * 1.2 + s * 35.0));
  hv += length(aVec) * 0.35 * vec3(sin(uT * 1.9 + s * 55.0), cos(uT * 1.5 + s * 43.0), sin(uT * 1.1 + s * 25.0));
  p += tip * hv;
  vec3 q = uR * p;
  float w = 5.5 - q.z;
  gl_Position = vec4(q.x * uF / uAsp, (q.y + 0.18) * uF, (-q.z * 0.12 - uBias) * w, w);
  gl_PointSize = uPs * 5.5 / w;
  vC = vec4(aCol, uAlpha * (1.0 - 0.4 * tip));
}
`;

const FS = `precision mediump float; varying vec4 vC; void main() { gl_FragColor = vC; }`;

/** Initialize WebGL2 renderer and animation loop for the flower garden scene. */
export function startRenderer(canvas, scene) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: true });
  if (!gl) {
    throw new Error('WebGL2 is not supported in this browser.');
  }

  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(s));
    }
    return s;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog));
  }
  gl.useProgram(prog);

  const loc = {};
  for (const name of ['aPos', 'aCol', 'aVec', 'aSF']) {
    loc[name] = gl.getAttribLocation(prog, name);
  }
  const U = {};
  for (const name of ['uR', 'uT', 'uF', 'uAsp', 'uPs', 'uAlpha', 'uBias', 'uHair']) {
    U[name] = gl.getUniformLocation(prog, name);
  }

  function createBuffer(arr) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    return { b, n: arr.length / 11 };
  }

  const buffers = {
    pts: createBuffer(scene.pts),
    hair: createBuffer(scene.hair),
    conn: createBuffer(scene.conn),
  };

  function bind(o) {
    gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
    const stride = 44;
    gl.enableVertexAttribArray(loc.aPos);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(loc.aCol);
    gl.vertexAttribPointer(loc.aCol, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(loc.aVec);
    gl.vertexAttribPointer(loc.aVec, 3, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(loc.aSF);
    gl.vertexAttribPointer(loc.aSF, 2, gl.FLOAT, false, stride, 36);
  }

  let width = 0;
  let height = 0;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  window.addEventListener('resize', resize);
  resize();

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.tx = (e.clientX / width) * 2 - 1;
    mouse.ty = (e.clientY / height) * 2 - 1;
  });

  let paused = false;
  let t = 0;
  let last = performance.now();
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ') {
      paused = !paused;
      e.preventDefault();
    }
  });

  function frameLoop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!paused) t += dt;

    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    const ay = Math.sin(t * 0.2) * 0.08 + mouse.x * 0.22;
    const ax = Math.sin(t * 0.15 + 1) * 0.03 + mouse.y * 0.12;
    const cy = Math.cos(ay);
    const sy = Math.sin(ay);
    const cx = Math.cos(ax);
    const sx = Math.sin(ax);
    const R = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
    const asp = canvas.width / canvas.height;

    gl.depthMask(true);
    gl.clearColor(0.02, 0.02, 0.08, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    gl.uniformMatrix3fv(U.uR, false, R);
    gl.uniform1f(U.uT, t);
    gl.uniform1f(U.uAsp, asp);
    gl.uniform1f(U.uF, Math.min(5.5 / 2.0, (5.5 * asp) / 1.7));
    gl.uniform1f(U.uPs, Math.max(1.4, (Math.min(canvas.height, canvas.width * 1.1) / 850) * 2.3));
    gl.uniform1f(U.uHair, 1.0 + 0.4 * Math.sin(t * 0.5));

    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.uniform1f(U.uAlpha, 1);
    gl.uniform1f(U.uBias, 0);
    bind(buffers.pts);
    gl.drawArrays(gl.POINTS, 0, buffers.pts.n);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.uniform1f(U.uAlpha, 0.25);
    bind(buffers.conn);
    gl.drawArrays(gl.LINES, 0, buffers.conn.n);

    gl.uniform1f(U.uAlpha, 0.75);
    gl.uniform1f(U.uBias, 0.003);
    bind(buffers.hair);
    gl.drawArrays(gl.LINES, 0, buffers.hair.n);

    requestAnimationFrame(frameLoop);
  }

  requestAnimationFrame(frameLoop);
}
