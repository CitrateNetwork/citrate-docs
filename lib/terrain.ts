// The survey is an illustration. Keep the four subject labels fixed while their
// summits and the dashed route follow the same surface as the contour lines.
export const rows = 68;
export const columns = 94;
export const width = 660;
export const height = 460;
export type Location = { u: number; v: number };
export const topics = [
  { label: "Compute", path: "Compute & AI", u: .51, v: .33, dx: 26, dy: -36 },
  { label: "Agents", path: "Agents", u: .26, v: .54, dx: -26, dy: -48 },
  { label: "Network", path: "Network", u: .81, v: .41, dx: 26, dy: -72 },
  { label: "Apps", path: "Applications", u: .60, v: .75, dx: 33, dy: 52 },
];

export function projectX(u: number, v: number) {
  return 152 + 484*u - 135*v;
}

const hills = [
  [.52,.34,.16,.23,190], [.28,.57,.17,.20,107], [.80,.42,.12,.23,98],
  [.62,.76,.18,.13,70], [.07,.29,.12,.18,38],
];

// Build keyframes occasionally, outside the per-frame interpolation loop.
// No randomness during server rendering or hydration.
export function landscape(random?: () => number) {
  const peaks = random ? hills.map(([u,v,w,h,z], i) => [
    u + (random()-.5)*.10, v + (random()-.5)*.12,
    w * (.68 + random()*.46), h * (.69 + random()*.41),
    z * (.55 + random()*(i === 0 ? .33 : .45)),
  ]) : hills;
  if (random) {
    for (let i = 0; i < 3; i++) {
      peaks.push([.08 + random()*.84, .12 + random()*.72, .09, .15, 20 + 35*random()]);
    }
  }
  function sample(u: number, v: number) {
    let lift = 0;
    for (const [x,y,w,h,z] of peaks) {
      lift += z * Math.exp(-(((u-x)/w)**2 + ((v-y)/h)**2));
    }
    const ripple = 1 + .035*Math.sin(22*u+11*v) + .025*Math.cos(37*u-17*v);
    return Math.max(64, 172 + 85*u + 173*v - lift*ripple);
  }
  // Keep each named peak within reach of its callout. Correct the terrain
  // itself (including nearby samples), never move a pin off its mountain.
  if (random) {
    const limits = [[85,135],[164,216],[200,248],[245,296]];
    topics.forEach(({u,v}, i) => {
      const y = sample(u,v);
      const [min,max] = limits[i];
      const correction = y - Math.min(max, Math.max(min, y));
      if (correction) peaks.push([u,v,.113,.15,correction]);
    });
  }
  const grid = new Float32Array(rows*columns);
  for (let i = 0; i < grid.length; i++) {
    grid[i] = sample((i%columns)/(columns-1), Math.floor(i/columns)/(rows-1));
  }
  return { grid, pins: topics.map(({u,v}) => sample(u,v)) };
}

export type Landscape = ReturnType<typeof landscape>;

export function route(points: string[]) {
  return "M" + [points[1],points[0],points[2],points[3]].join(" L") + " Z";
}

export function contour(row: number, grid: Float32Array, target = grid, blend = 0,
                        cursor?: Location, lift = 0) {
  const v = row/(rows-1);
  let path = "M";
  for (let j = 0; j < columns; j++) {
    const i = row*columns + j;
    const u = j/(columns-1);
    const y = grid[i] + (target[i]-grid[i])*blend - rise(u, v, cursor, lift);
    path += Math.round(projectX(u,v)) + "," + (target === grid ? Math.round(y) : Math.round(y*10)/10) + " ";
  }
  return path + "l0 9 -484 -85Z";
}

export function rise(u: number, v: number, cursor: Location | undefined, lift: number) {
  if (!cursor || Math.abs(v-cursor.v) > .26 || Math.abs(u-cursor.u) > .19) return 0;
  return lift * Math.exp(-(((u-cursor.u)/.067)**2 + ((v-cursor.v)/.095)**2));
}

// Invert an oblique projection by walking the visible cross-sections from
// front to back. Pick the unraised surface so the crest never chases itself.
export function pick(x: number, y: number, a: Landscape, b: Landscape, blend: number) {
  let best: Location | undefined;
  let distance = Infinity;
  for (let row = rows-1; row >= 0; row--) {
    const v = row/(rows-1);
    const u = (x-152+135*v)/484;
    if (u < 0 || u > 1) continue;
    const column = u*(columns-1);
    const j = Math.min(columns-2, Math.floor(column));
    const i = row*columns + j;
    const left = a.grid[i] + (b.grid[i]-a.grid[i])*blend;
    const right = a.grid[i+1] + (b.grid[i+1]-a.grid[i+1])*blend;
    const delta = y - (left + (right-left)*(column-j));
    if (delta >= 0 && delta <= 9) return { u, v };
    if (Math.abs(delta) < distance) {
      best = { u, v };
      distance = Math.abs(delta);
    }
  }
  return best;
}

// In a 4x4 Bayer tile the first eight cells form a checkerboard. Offset each
// tile's progression by distance so the dissolve radiates from the selection.
const bayer = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

export function ditherThresholds(columns: number, rows: number, x: number, y: number) {
  const thresholds = new Uint8Array(columns*rows);
  const cx = x*columns, cy = y*rows;
  const radius = Math.hypot(Math.max(cx,columns-cx), Math.max(cy,rows-cy));
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const distance = Math.hypot(col+.5-cx, row+.5-cy)/radius;
      const rank = bayer[(row%4)*4 + col%4]/16;
      thresholds[row*columns+col] = 1 + Math.floor(254*(.52*distance + .48*rank));
    }
  }
  return thresholds;
}
