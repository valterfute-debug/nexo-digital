{
  const c = document.querySelector("canvas"),
    ctx = c.getContext("2d"),
    { sin, cos, PI, abs, max, min, pow } = Math,
    T = 2 * PI;
  let W = 0,
    buf,
    Z,
    ang = 0.06,
    tilt = -0.21,
    roll = 0.33,
    play = !reduce,
    drag = false,
    visible = true,
    last = 0,
    dx,
    dy,
    hue = 0;
  const N = 260,
    M = 64,
    P = new Float32Array(N * M * 4),
    Q = new Float32Array(N * 3);
  function pt(t) {
    return [
      sin(t) + 2 * sin(2 * t),
      cos(t) - 2 * cos(2 * t),
      -1.13 * sin(3 * t),
    ];
  }
  function triangle(a, b, d) {
    let x = P[a],
      y = P[a + 1],
      z = P[a + 2],
      u = P[b] - x,
      v = P[b + 1] - y,
      r = P[d] - x,
      s = P[d + 1] - y,
      det = u * s - v * r;
    if (det <= 0) return;
    let x0 = max(1, Math.ceil(x + min(0, u, r))),
      x1 = min(W - 2, x + max(0, u, r)),
      y0 = max(1, Math.ceil(y + min(0, v, s))),
      y1 = min(W - 2, y + max(0, v, s));
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        let f = ((i - x) * s - (j - y) * r) / det,
          g = ((j - y) * u - (i - x) * v) / det;
        if (f >= -0.00001 && g >= -0.00001 && f + g <= 1.00001) {
          let k = j * W + i,
            h = z + f * (P[b + 2] - z) + g * (P[d + 2] - z);
          if (h > Z[k]) Z[k] = h;
        }
      }
  }
  function draw() {
    let size = Math.round(
      min(
        innerWidth < 700 ? 490 : 780,
        c.clientWidth * min(1.55, devicePixelRatio + 0.25),
      ),
    );
    if (!size) return;
    if (W !== size) {
      W = c.width = c.height = size;
      buf = ctx.createImageData(W, W);
      Z = new Float32Array(W * W);
    }
    let pix = buf.data;
    pix.fill(0);
    Z.fill(-W);
    let x0 = 10,
      x1 = -10,
      y0 = 10,
      y1 = -10;
    for (let j = 0; j < N; j++) {
      let [x, y, z] = pt((j * T) / N),
        u = x * cos(ang) + z * sin(ang),
        v = z * cos(ang) - x * sin(ang),
        r = y * cos(tilt) - v * sin(tilt);
      let X = (Q[j * 3] = u * cos(roll) - r * sin(roll)),
        Y = (Q[j * 3 + 1] = r * cos(roll) + u * sin(roll));
      Q[j * 3 + 2] = v * cos(tilt) + y * sin(tilt);
      x0 = min(x0, X);
      x1 = max(x1, X);
      y0 = min(y0, Y);
      y1 = max(y1, Y);
    }
    let R = 0.765,
      S = W / (max(x1 - x0, y1 - y0) + 2 * R + 0.28);
    for (let j = 0; j < N; j++) {
      let a = ((j + N - 1) % N) * 3,
        b = ((j + 1) % N) * 3,
        x = Q[b] - Q[a],
        y = Q[b + 1] - Q[a + 1],
        z = Q[b + 2] - Q[a + 2],
        l = Math.hypot(x, y) || 0.001,
        h = Math.hypot(l, z);
      for (let i = 0; i < M; i++) {
        let k = (j * M + i) * 4,
          u = R * cos((i * T) / M),
          v = R * sin((i * T) / M);
        P[k] =
          W / 2 +
          S *
            (Q[3 * j] - (x0 + x1) / 2 - (y / l) * u - ((x * z) / (l * h)) * v);
        P[k + 1] =
          W / 2 +
          S *
            (Q[3 * j + 1] -
              (y0 + y1) / 2 +
              (x / l) * u -
              ((y * z) / (l * h)) * v);
        P[k + 2] = S * (Q[3 * j + 2] + (l / h) * v);
      }
    }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < M; i++) {
        let a = (j * M + i) * 4,
          b = (j * M + ((i + 1) % M)) * 4,
          d = (a + M * 4) % P.length,
          e = (b + M * 4) % P.length;
        triangle(a, b, d);
        triangle(b, e, d);
      }
    for (let k = W; k < W * W - W; k++) {
      let z = Z[k];
      if (z === -W) continue;
      let x = (Z[k - 1] - Z[k + 1]) / 2,
        y = (Z[k - W] - Z[k + W]) / 2,
        l = 1 / Math.sqrt(1 + x * x + y * y);
      x *= l;
      y *= l;
      let u = 2 * l * x,
        v = 2 * l * y,
        w = 2 * l * l - 1,
        t = v + 0.35 * u + 0.23 * w + 0.14 * u * u;
      let light =
        0.45 - 0.27 * y + 0.14 * x + (0.17 * z) / S + 0.17 * sin(t * 5 + u * 2);
      let rim = (1 - l) ** 3,
        band = 1 / (1 + 120 * (t + 0.55) ** 2),
        soft = 1 / (1 + 15 * (u - 0.66) ** 2 + 9 * (v + 0.37) ** 2),
        line = 1 / (1 + 1600 * (t - 0.33) ** 2);
      let f = max(0, min(1, light + 0.34 * soft + 0.42 * band + 0.32 * rim)),
        spec =
          band ** 3 * 0.69 +
          soft ** 3 * 0.86 +
          line * 0.4 +
          rim * 0.88 +
          (1 / (1 + 850 * (u + 0.81) ** 2)) * 0.38;
      let a = 4 * k,
        g = 14 + f * f * 79 + spec * 200,
        r = 34 + f * f * 102 + spec * 172,
        b = 83 + f * 181 + spec * 87;
      pix[a] = hue === 1 ? g : hue === 2 ? b : r;
      pix[a + 1] = hue === 1 ? r * 1.53 : hue === 2 ? g : g;
      pix[a + 2] = hue === 2 ? r * 0.79 : b;
      pix[a + 3] = 255;
    }
    ctx.putImageData(buf, 0, 0);
  }
  function loop(t) {
    if (
      play &&
      visible &&
      !drag &&
      !document.querySelector("dialog[open]") &&
      !document.hidden &&
      !dlg.open &&
      t - last > 45
    ) {
      let d = min(60, t - last);
      last = t;
      ang += d * 0.00023;
      roll += d * 0.00012;
      draw();
    }
    requestAnimationFrame(loop);
  }
  new IntersectionObserver((e) => (visible = e[0].isIntersecting)).observe(c);
  new ResizeObserver(draw).observe(c);
  function toggle(v) {
    play = v;
    pause.textContent = v ? "Ⅱ  Pausar" : "▷  Girar";
    pause.setAttribute("aria-pressed", String(v));
  }
  toggle(play);
  pause.onclick = () => toggle(!play);
  c.onpointerdown = (e) => {
    drag = true;
    dx = e.clientX;
    dy = e.clientY;
    c.setPointerCapture(e.pointerId);
  };
  c.onpointermove = (e) => {
    if (!drag) return;
    ang += (e.clientX - dx) * 0.012;
    tilt -= (e.clientY - dy) * 0.012;
    dx = e.clientX;
    dy = e.clientY;
    draw();
  };
  c.onlostpointercapture = () => (drag = false);
  c.onkeydown = (e) => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      ang += e.key === "ArrowLeft" ? -0.18 : e.key === "ArrowRight" ? 0.18 : 0;
      tilt += e.key === "ArrowUp" ? 0.18 : e.key === "ArrowDown" ? -0.18 : 0;
      draw();
    }
  };
  document.querySelectorAll(".dot").forEach(
    (b, i) =>
      (b.onclick = () => {
        hue = i;
        document.querySelector(".dot.active").classList.remove("active");
        b.classList.add("active");
        draw();
      }),
  );
  draw();
  requestAnimationFrame(loop);
}
