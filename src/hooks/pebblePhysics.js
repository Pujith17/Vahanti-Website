/* Loose pebbles under gravity: a small rigid body simulation. Each step moves the
   pebbles, pushes overlapping ones apart, and takes their speed from where they ended up. */

const GRAVITY = 2600;
export const TICK = 1 / 120; // seconds in one call to advance()
const STEPS = 4; // small steps keep a pile of stones steady
const GRIP = 0.45; // friction between stones
const TOP_SPEED = 2200;
export const FINGER = 26; // radius of the pointer when it pushes
const SIZES = [46, 32, 38, 27, 42, 24, 35, 30, 49, 26, 40, 33, 29, 44, 25, 37, 31, 47, 28, 36, 41, 34]; // half widths

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/* A pebble is an ellipse, stood in for by five circles along its length for collisions. */
export const makePebble = (i, scale) => {
  const a = SIZES[i % SIZES.length] * scale;
  const b = a * (0.56 + ((i * 7) % 5) * 0.035);
  const end = a - (b * b) / a;
  const mass = a * b;
  return {
    a,
    b,
    circles: [0, -0.55, 0.55, -1, 1].map((t) => ({ at: t * end, r: b * Math.sqrt(1 - (t * end) ** 2 / (a * a - b * b)) })),
    im: 1 / mass,
    ii: 4 / (mass * (a * a + b * b)),
    x: 0, y: 0, turn: 0,
    px: 0, py: 0, pturn: 0,
    vx: 0, vy: 0, spin: 0,
  };
};

const inverseMass = (p, rx, ry, nx, ny) => p.im + (rx * ny - ry * nx) ** 2 * p.ii;

const nudge = (p, rx, ry, dx, dy) => {
  p.x += dx * p.im;
  p.y += dy * p.im;
  p.turn += (rx * dy - ry * dx) * p.ii;
};

/* How far the point (rx, ry) on a pebble has moved in this step. */
const travel = (p, rx, ry) => {
  const turn = p.turn - p.pturn;
  return [p.x - p.px - turn * ry, p.y - p.py + turn * rx];
};

/* Pushes `p` out along the normal (nx, ny) by `depth` at the point (x, y), and `q` the
   other way. Without `q` the other side is a wall. Friction then holds back the slide. */
const separate = (p, q, x, y, nx, ny, depth) => {
  const [rx, ry] = [x - p.x, y - p.y];
  const [qx, qy] = q ? [x - q.x, y - q.y] : [0, 0];
  const push = depth / (inverseMass(p, rx, ry, nx, ny) + (q ? inverseMass(q, qx, qy, nx, ny) : 0));
  nudge(p, rx, ry, nx * push, ny * push);
  if (q) nudge(q, qx, qy, -nx * push, -ny * push);

  const [tx, ty] = [-ny, nx];
  const [mx, my] = travel(p, rx, ry);
  const [ox, oy] = q ? travel(q, qx, qy) : [0, 0];
  const slide = (mx - ox) * tx + (my - oy) * ty;
  const hold = clamp(
    -slide / (inverseMass(p, rx, ry, tx, ty) + (q ? inverseMass(q, qx, qy, tx, ty) : 0)),
    -GRIP * push,
    GRIP * push,
  );
  nudge(p, rx, ry, tx * hold, ty * hold);
  if (q) nudge(q, qx, qy, -tx * hold, -ty * hold);
};

const centre = (p, c) => [p.x + Math.cos(p.turn) * c.at, p.y + Math.sin(p.turn) * c.at];

const collide = (p, q) => {
  if (Math.hypot(p.x - q.x, p.y - q.y) > p.a + q.a) return;
  let deepest = 0;
  let hit;
  const others = q.circles.map((c) => centre(q, c));
  p.circles.forEach((c) => {
    const [x, y] = centre(p, c);
    others.forEach(([ox, oy], j) => {
      const r = q.circles[j].r;
      const gap = Math.hypot(x - ox, y - oy);
      if (c.r + r - gap > deepest) {
        deepest = c.r + r - gap;
        const [nx, ny] = gap > 0.001 ? [(x - ox) / gap, (y - oy) / gap] : [0, -1];
        hit = [ox + nx * r, oy + ny * r, nx, ny];
      }
    });
  });
  if (hit) separate(p, q, ...hit, deepest);
};

/* The pit is a box with rounded lower corners and no lid. */
const contain = (p, { width, height, corner }) => {
  p.circles.forEach((c) => {
    const [x, y] = centre(p, c);
    const bend = Math.max(corner, c.r + 1);
    const cx = clamp(x, bend, width - bend);
    const cy = Math.max(y, height - bend);
    if (y > height - bend && x !== cx) {
      const [dx, dy] = [cx - x, height - bend - y];
      const far = Math.hypot(dx, dy);
      const depth = far - (bend - c.r);
      if (depth > 0) separate(p, null, x - (dx / far) * c.r, y - (dy / far) * c.r, dx / far, dy / far, depth);
      return;
    }
    if (x < c.r) separate(p, null, 0, y, 1, 0, c.r - x);
    else if (x > width - c.r) separate(p, null, width, y, -1, 0, x - width + c.r);
    if (cy > height - c.r) separate(p, null, x, height, 0, -1, y - height + c.r);
  });
};

/**
 * Moves everything on by one TICK. `pit` is { width, height, corner }. `pointer`, if any,
 * goes from (fromX, fromY) to (x, y) and pushes what it meets, or drags `held` by its grip.
 */
export const advance = (pebbles, pit, pointer) => {
  const dt = TICK / STEPS;
  for (let n = 1; n <= STEPS; n += 1) {
    pebbles.forEach((p) => {
      p.vy += GRAVITY * dt;
      [p.px, p.py, p.pturn] = [p.x, p.y, p.turn];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.turn += p.spin * dt;
    });

    if (pointer) {
      const x = pointer.fromX + ((pointer.x - pointer.fromX) * n) / STEPS;
      const y = pointer.fromY + ((pointer.y - pointer.fromY) * n) / STEPS;
      const { held } = pointer;
      if (held) {
        const [cos, sin] = [Math.cos(held.turn), Math.sin(held.turn)];
        const rx = pointer.gripX * cos - pointer.gripY * sin;
        const ry = pointer.gripX * sin + pointer.gripY * cos;
        const [dx, dy] = [x - held.x - rx, y - held.y - ry];
        const far = Math.hypot(dx, dy);
        if (far > 0.01) {
          const pull = (Math.min(far, 14) * 0.35) / inverseMass(held, rx, ry, dx / far, dy / far);
          nudge(held, rx, ry, (dx / far) * pull, (dy / far) * pull);
        }
      } else {
        pebbles.forEach((p) => p.circles.forEach((c) => {
          const [cx, cy] = centre(p, c);
          const gap = Math.hypot(cx - x, cy - y) || 0.001;
          const depth = Math.min(c.r + FINGER - gap, 5);
          if (depth <= 0) return;
          const [nx, ny] = [(cx - x) / gap, (cy - y) / gap];
          pointer.touched = true;
          separate(p, null, cx - nx * c.r, cy - ny * c.r, nx, ny, depth);
        }));
      }
    }

    pebbles.forEach((p, i) => {
      for (let j = i + 1; j < pebbles.length; j += 1) collide(p, pebbles[j]);
    });
    pebbles.forEach((p) => contain(p, pit));

    pebbles.forEach((p) => {
      p.vx = (p.x - p.px) / dt;
      p.vy = (p.y - p.py) / dt;
      p.spin = ((p.turn - p.pturn) / dt) * 0.998;
      const speed = Math.hypot(p.vx, p.vy);
      const slow = (speed > TOP_SPEED ? TOP_SPEED / speed : 1) * 0.9995;
      p.vx *= slow;
      p.vy *= slow;
      p.spin = clamp(p.spin, -20, 20);
    });
  }
};
