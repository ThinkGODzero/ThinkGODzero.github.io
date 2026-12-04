import { useEffect, useRef } from 'react';

type Point2D = [number, number];

export default function HeroPioneerCanvas() {
  const figureRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const figure = figureRef.current;
    const canvas = canvasRef.current;
    if (!figure || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const css = getComputedStyle(document.documentElement);
    const token = (name: string) => css.getPropertyValue('--' + name).trim();
    const colors = {
      canvas: token('canvas'),
      board: token('board'),
      boardEdge: token('board-edge'),
      blueMetal: token('blue-metal'),
      substrate: token('substrate'),
      substrateEdge: token('substrate-edge'),
      substrateLattice: token('substrate-lattice'),
      copper: token('copper'),
      blue: token('blue'),
      sky: token('sky'),
      ice: token('ice'),
      returnViolet: token('return-violet'),
      violet: token('violet'),
      gold: token('gold'),
      goldCrest: token('gold-crest'),
      accent: token('accent'),
      poleA: token('pole-a'),
      poleB: token('pole-b'),
      poleCore: token('pole-core'),
      rose: token('rose'),
      signal: token('signal'),
      construction: token('construction'),
      caption: token('caption'),
      clear: token('clear') || 'transparent',
    };
    const mono = token('mono') || 'monospace';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const base = document.createElement('canvas');
    const ink = base.getContext('2d');
    if (!ink) return;

    const tau = Math.PI * 2;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let scale = 1;
    let offsetX = 0;
    let offsetY = 0;
    let frame = 0;
    let last = 0;
    let phase = 0;
    let visible = true;

    const project = (x: number, y: number, z: number): Point2D => [
      283 + x * 0.98 - y * 0.87,
      249 + x * 0.32 + y * 0.44 - z,
    ];

    const feed = project(0, 0, 19);

    // Neural network layers (left side of package)
    const layers: Point2D[][] = [
      [
        [-99, 14],
        [-98, 32],
        [-98, 50],
      ],
      [
        [-69, -4],
        [-69, 19],
        [-69, 41],
        [-69, 61],
      ],
      [
        [-38, -1],
        [-38, 25],
        [-38, 49],
      ],
    ].map((layer, k) =>
      layer.map(([x, y], j) => project(x, y, 23 + ((j + k) % 3) * 7))
    );
    layers.push([feed]);

    const edges: { a: Point2D; b: Point2D; layer: number; weight: number }[] = [];
    layers.slice(0, -1).forEach((layer, k) =>
      layer.forEach((a, i) =>
        layers[k + 1].forEach((b, j) => {
          edges.push({ a, b, layer: k, weight: (i + j) % 3 === 0 ? 0.6 : 0.36 });
        })
      )
    );

    // Horizontal gold RF feed branches (right side of package)
    const branches = [0, 0.28, 0.61].map((delay, i) => {
      const y = -65 + i * 42;
      const x = 64 + (i === 1 ? 9 : 0);
      const points: Point2D[] = [
        feed,
        ...[
          [23 + i * 3, 0],
          [38 + i * 3, y + 11],
          [x, y + 11],
        ].map(([u, v]) => project(u, v, 17.3)),
      ];
      const lengths = points
        .slice(1)
        .map(([u, v], k) => Math.hypot(u - points[k][0], v - points[k][1]));
      const total = lengths.reduce((sum, l) => sum + l, 0);
      const stops = [0];
      for (const l of lengths) stops.push(stops[stops.length - 1] + l / total);
      const rim = [
        [x, y],
        [x + 28, y],
        [x + 28, y + 22],
        [x, y + 22],
      ].map(([u, v]) => project(u, v, 19));
      return { x, y, points, stops, rim, delay };
    });

    // Vertical plated vias climbing from the lower hetero-substrate (z = -19) up to the top RF deck (z = 16.5)
    // Placed along the front exposed strata edge and right feed rim so vertical transitions read unmistakably.
    const risingVias = [
      { x: -64, y: 76, z0: -19, z1: 16.5, delay: 0.08 },
      { x: -24, y: 76, z0: -19, z1: 16.5, delay: 0.36 },
      { x: 16, y: 76, z0: -19, z1: 16.5, delay: 0.64 },
      { x: 56, y: 76, z0: -19, z1: 16.5, delay: 0.22 },
      { x: 96, y: 76, z0: -19, z1: 16.5, delay: 0.5 },
      // Primary central/right active signal feed vias visible through stack elevation
      { x: 112, y: 42, z0: -19, z1: 16.5, delay: 0.14 },
      { x: 112, y: 4, z0: -19, z1: 16.5, delay: 0.44 },
      { x: 112, y: -34, z0: -19, z1: 16.5, delay: 0.74 },
    ].map((v) => ({
      ...v,
      bottom: project(v.x, v.y, v.z0),
      mid: project(v.x, v.y, 0),
      top: project(v.x, v.y, v.z1),
    }));

    function drawPath(
      g: CanvasRenderingContext2D,
      points: Point2D[],
      stroke: string | CanvasGradient | null,
      weight = 1,
      opacity = 1,
      fill: string | null = null,
      closed = false
    ) {
      g.globalAlpha = opacity;
      g.beginPath();
      points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (closed) g.closePath();
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = weight;
        g.stroke();
      }
      g.globalAlpha = 1;
    }

    function dot(
      g: CanvasRenderingContext2D,
      point: Point2D,
      r: number,
      color: string,
      opacity = 1
    ) {
      g.globalAlpha = opacity;
      g.fillStyle = color;
      g.beginPath();
      g.arc(point[0], point[1], r, 0, tau);
      g.fill();
      g.globalAlpha = 1;
    }

    function annularPad(
      g: CanvasRenderingContext2D,
      point: Point2D,
      rx: number,
      stroke: string,
      opacity = 0.75,
      fill?: string
    ) {
      g.globalAlpha = opacity;
      g.beginPath();
      g.ellipse(point[0], point[1], rx, rx * 0.45, 0, 0, tau);
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      g.strokeStyle = stroke;
      g.lineWidth = 0.9;
      g.stroke();
      g.globalAlpha = 1;
    }

    function wash(
      g: CanvasRenderingContext2D,
      x: number,
      y: number,
      r: number,
      color: string,
      opacity: number
    ) {
      const gradient = g.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, colors.clear);
      g.globalAlpha = opacity;
      g.fillStyle = gradient;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
      g.globalAlpha = 1;
    }

    function track(points: [number, number][], z: number, color: string, weight = 1, alpha = 1) {
      drawPath(
        ink!,
        points.map(([x, y]) => project(x, y, z)),
        color,
        weight,
        alpha
      );
    }

    function tile(
      x: number,
      y: number,
      w: number,
      h: number,
      z: number,
      color: string,
      edge: string,
      alpha = 1
    ) {
      const points = [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ].map(([a, b]) => project(a, b, z));
      drawPath(ink!, points, edge, 0.8, alpha, color, true);
    }

    function slab(
      x: number,
      y: number,
      w: number,
      h: number,
      z: number,
      thickness: number,
      face: string,
      side: string,
      edge: string
    ) {
      const sides: [[number, number], [number, number]][] = [
        [
          [x + w, y],
          [x + w, y + h],
        ],
        [
          [x + w, y + h],
          [x, y + h],
        ],
      ];
      for (const [a, b] of sides) {
        drawPath(
          ink!,
          [
            project(a[0], a[1], z),
            project(b[0], b[1], z),
            project(b[0], b[1], z - thickness),
            project(a[0], a[1], z - thickness),
          ],
          edge,
          0.65,
          1,
          side,
          true
        );
      }
      tile(x, y, w, h, z, face, edge);
    }

    function baseGeometry() {
      // Lower heterogeneous substrate slab + honeycomb lattice
      slab(-118, -93, 242, 208, -20, 6, colors.substrate, colors.substrate, colors.substrateEdge);
      const r = 7;
      const pitch = r * Math.sqrt(3);
      for (let row = 0; row < 19; row++) {
        for (let col = 0; col < 19; col++) {
          const x = -110 + pitch * (col + (row % 2) / 2);
          const y = -83 + row * r * 1.5;
          const corners = Array.from({ length: 6 }, (_, j) => {
            const a = Math.PI / 6 + (j * tau) / 6;
            return project(x + r * Math.cos(a), y + r * Math.sin(a), -19);
          });
          drawPath(ink!, corners, colors.substrateLattice || colors.violet, 0.65, 0.42, null, true);
          if ((row + col) % 3 === 0) dot(ink!, corners[2], 0.95, colors.substrateLattice || colors.violet, 0.58);
        }
      }

      // Lower strata slabs
      slab(-116, -93, 233, 174, -2, 6, colors.blueMetal, colors.substrate, colors.substrateEdge);
      slab(-116, -93, 233, 174, 6, 4, colors.board, colors.boardEdge, colors.construction);
      slab(-114, -94, 228, 158, 16, 5, colors.board, colors.blueMetal, colors.construction);

      // Static plated vertical via barrels climbing through the exposed stack edges
      for (let x = -105; x <= 110; x += 19) {
        drawPath(ink!, [project(x, 76, -18), project(x, 76, 6)], colors.copper, 1.05, 0.45);
      }
      for (const via of risingVias) {
        // Plated via barrel rising from hetero-substrate to top RF layer
        drawPath(ink!, [via.bottom, via.top], colors.copper, 2.2, 0.72);
        drawPath(ink!, [via.bottom, via.top], colors.gold, 0.85, 0.62);
        annularPad(ink!, via.bottom, 3.1, colors.substrateLattice || colors.violet, 0.68, colors.substrate);
        annularPad(ink!, via.top, 2.9, colors.gold, 0.78, colors.boardEdge);
      }

      for (let i = 0; i < 5; i++) {
        track(
          [
            [-110, -87 + i * 2.8],
            [106, -87 + i * 2.8],
            [106, 57 - i * 2.8],
          ],
          16.5,
          colors.construction,
          0.55,
          0.45
        );
      }

      // Gold lands, branching microstrips, and edge via rows
      for (const { x, y, points } of branches) {
        drawPath(ink!, points, colors.copper, 3.8, 0.85);
        drawPath(ink!, points, colors.gold, 0.8, 0.85);
        slab(x, y, 28, 22, 19, 2, colors.copper, colors.boardEdge, colors.gold);
        tile(x + 3, y + 3, 22, 16, 19.3, colors.copper, colors.gold, 0.52);
      }

      for (let i = 0; i < 26; i++) {
        const x = -105 + i * 8.5;
        dot(ink!, project(x, 59, 17), 1.15, colors.gold, 0.6);
        dot(ink!, project(x, -90, 17), 0.9, colors.signal, 0.42);
      }
      for (let i = 0; i < 16; i++) {
        dot(ink!, project(109, -82 + i * 9, 17), 1, colors.gold, 0.5);
      }

      // Left neural network
      for (const { a, b, weight } of edges) drawPath(ink!, [a, b], colors.blue, 0.9, weight);
      layers
        .slice(0, -1)
        .flat()
        .forEach((p) => {
          wash(ink!, p[0], p[1], 6, colors.blue, 0.18);
          dot(ink!, p, 2.55, colors.blue, 0.79);
          dot(ink!, [p[0] - 0.5, p[1] - 0.5], 0.95, colors.signal, 0.83);
        });

      // Central feed pad
      tile(-10, -8, 19, 16, 18, colors.boardEdge, colors.gold);
      for (const radius of [4, 8, 11]) {
        ink!.beginPath();
        ink!.ellipse(feed[0], feed[1], radius, radius * 0.43, 0, 0, tau);
        ink!.strokeStyle = colors.gold;
        ink!.lineWidth = 0.8;
        ink!.globalAlpha = 0.65;
        ink!.stroke();
      }
      ink!.globalAlpha = 1;
    }

    function prepare(g: CanvasRenderingContext2D) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.translate(offsetX, offsetY);
      g.scale(scale, scale);
      g.lineJoin = 'round';
      g.lineCap = 'round';
    }

    function resize() {
      const rect = figure!.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!width || !height) return;
      scale = Math.min(width / 548, height / 385);
      offsetX = width / 2 - 283 * scale;
      offsetY = height / 2 - 195 * scale;
      canvas!.width = base.width = Math.round(width * dpr);
      canvas!.height = base.height = Math.round(height * dpr);
      prepare(ink!);
      baseGeometry();
      if (fallbackRef.current) fallbackRef.current.setAttribute('hidden', '');
      draw();
    }

    function signalBand(
      a: Point2D,
      b: Point2D,
      start: number,
      end: number,
      center: number,
      spread: number,
      tint: string,
      crest: string,
      weight: number,
      opacity: number
    ) {
      if (center + spread <= start || center - spread >= end) return;
      const pointAt = (distance: number): Point2D => {
        const t = (distance - start) / (end - start);
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      };
      const p0 = pointAt(center - spread);
      const p1 = pointAt(center + spread);
      const gradient = ctx!.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
      gradient.addColorStop(0, colors.clear);
      gradient.addColorStop(0.28, tint);
      gradient.addColorStop(0.5, crest);
      gradient.addColorStop(0.72, tint);
      gradient.addColorStop(1, colors.clear);
      drawPath(ctx!, [a, b], gradient, weight, opacity);
    }

    function excitation(distance: number, spread: number) {
      return (1 + Math.cos(Math.PI * Math.min(1, Math.abs(distance) / spread))) / 2;
    }

    // Continuous forward + backpropagation wave across left neural network
    function neuralPass() {
      const cycle = (phase % 6.4) / 3.2;
      const returning = cycle >= 1;
      const progress = returning ? 2 - cycle : cycle;
      const spread = 0.43;
      const center = progress * (layers.length - 1 + 2 * spread) - spread;
      const tint = returning ? colors.returnViolet : colors.blue;
      const crest = returning ? colors.ice : colors.sky;
      for (const { a, b, layer, weight } of edges) {
        signalBand(a, b, layer, layer + 1, center, spread, tint, crest, 1.6, weight + 0.25);
      }
      layers.forEach((nodes, k) => {
        const level = excitation(k - center, spread);
        if (!level) return;
        for (const p of nodes) {
          wash(ctx!, p[0], p[1], 8, tint, 0.32 * level);
          dot(ctx!, p, 2.6, crest, 0.85 * level);
        }
      });
    }

    // Continuous vertical signal rising through plated vias from lower hetero-substrate to top RF deck
    function viaRise(cycles: number) {
      const spread = 0.24;
      for (const via of risingVias) {
        const elapsed = cycles * 1.15 - via.delay;
        const frac = elapsed - Math.floor(elapsed);
        const center = -spread + frac * (1 + 2 * spread);

        signalBand(
          via.bottom,
          via.top,
          0,
          1,
          center,
          spread,
          colors.gold,
          colors.goldCrest,
          2.35,
          0.92
        );

        // Moving luminous bead climbing vertically up the via barrel
        if (center >= 0 && center <= 1) {
          const px = via.bottom[0] + (via.top[0] - via.bottom[0]) * center;
          const py = via.bottom[1] + (via.top[1] - via.bottom[1]) * center;
          wash(ctx!, px, py, 5.5, colors.gold, 0.32);
          dot(ctx!, [px, py], 1.55, colors.goldCrest, 0.9);
        }

        // Launch glow on lower hetero-substrate pad & landing glow on top RF pad
        const bottomLevel = excitation(center, spread);
        if (bottomLevel > 0.05) {
          annularPad(ctx!, via.bottom, 3.4, colors.substrateLattice || colors.returnViolet, 0.78 * bottomLevel);
        }
        const topLevel = excitation(center - 1, spread);
        if (topLevel > 0.05) {
          wash(ctx!, via.top[0], via.top[1], 7, colors.gold, 0.34 * topLevel);
          annularPad(ctx!, via.top, 3.5, colors.goldCrest, 0.88 * topLevel);
        }
      }
    }

    // Continuous RF signal packets along microstrip traces into feedpoint
    function transmit(cycles: number) {
      const spread = 0.15;
      const arrival = (1 + spread) / (1 + 2 * spread);
      let feedEnergy = 0;
      for (const { points, stops, rim, delay } of branches) {
        const elapsed = cycles - delay + arrival;
        const center = 1 + spread - (elapsed - Math.floor(elapsed)) * (1 + 2 * spread);
        for (let k = 1; k < points.length; k++) {
          signalBand(
            points[k - 1],
            points[k],
            stops[k - 1],
            stops[k],
            center,
            spread,
            colors.gold,
            colors.goldCrest,
            2.4,
            0.94
          );
        }
        drawPath(ctx!, rim, colors.goldCrest, 1.3, 0.74 * excitation(center - 1, spread), null, true);
        feedEnergy += excitation(center, spread);
      }
      return feedEnergy;
    }

    function wavePoint(u: number, a: number): Point2D {
      const radius =
        (3 + 123 * Math.pow(u, 0.79)) * (1 + 0.12 * Math.sin(2 * a + u * 2) + 0.045 * Math.cos(3 * a - u));
      return [
        283 + 24 * u * u + radius * Math.cos(a),
        230 - 164 * u + radius * (0.235 * Math.sin(a) - 0.14 * Math.cos(a)) + 9 * u * u * Math.sin(3 * a + u),
      ];
    }

    function wavefronts(cycles: number, feedEnergy: number) {
      const blend = ctx!.createLinearGradient(0, 224, 0, 86);
      blend.addColorStop(0, colors.poleA || colors.rose);
      blend.addColorStop(0.52, colors.poleCore || colors.ice);
      blend.addColorStop(1, colors.poleB || colors.accent);
      for (const { delay } of branches) {
        for (let i = 0; i < 11; i++) {
          const u = ((i + cycles - delay + 11) % 11) / 11;
          const pts = Array.from({ length: 83 }, (_, j) => wavePoint(u, (j * tau) / 82));
          const main = delay === 0;
          const fade = Math.min(1, u * 24, (1 - u) * 12);
          drawPath(ctx!, pts, blend, main ? 1.15 : 0.62, (main ? 0.74 : 0.27) * fade, null, true);
        }
      }
      for (let i = 0; i < 66; i++) {
        const a = (i * tau) / 66;
        const pts = Array.from({ length: 31 }, (_, j) => wavePoint(j / 30, a + 0.16 * (j / 30)));
        drawPath(ctx!, pts, blend, 0.55, i % 5 === 0 ? 0.28 : 0.115);
      }
      wash(ctx!, feed[0], feed[1], 23, colors.rose, 0.21);
      wash(ctx!, feed[0], feed[1], 9, colors.gold, 0.32 + 0.2 * feedEnergy);
      dot(ctx!, feed, 2, colors.signal, 0.95);
    }

    function label(
      en: string,
      ko: string,
      x: number,
      y: number,
      points: Point2D[],
      align: CanvasTextAlign = 'left'
    ) {
      drawPath(ctx!, points, colors.construction, 0.65, 0.85);
      dot(ctx!, points[0], 1.65, colors.caption, 0.85);
      ctx!.font = `${11 / scale}px ${mono}`;
      ctx!.textAlign = align;
      ctx!.textBaseline = 'middle';
      ctx!.fillStyle = colors.caption;
      const isKo = document.documentElement.dataset.lang === 'ko' || document.documentElement.lang === 'ko';
      const text = isKo ? ko : en;
      const textWidth = ctx!.measureText(text).width;
      const leftEdge = (-offsetX + 6) / scale;
      const rightEdge = (width - offsetX - 6) / scale;
      let labelX = x;
      if (align === 'left') {
        labelX = Math.max(leftEdge, Math.min(x, rightEdge - textWidth));
      } else if (align === 'right') {
        labelX = Math.max(leftEdge + textWidth, Math.min(x, rightEdge));
      }
      ctx!.fillText(text, labelX, y);
    }

    function draw() {
      if (!canvas!.width || !width) return;
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      prepare(ctx!);

      for (let i = -3; i <= 3; i++) {
        drawPath(
          ctx!,
          [project(i * 41, -138, -34), project(i * 41, 142, -34)],
          colors.construction,
          0.55,
          0.25
        );
        drawPath(
          ctx!,
          [project(-168, i * 34, -34), project(168, i * 34, -34)],
          colors.construction,
          0.55,
          0.25
        );
      }

      ctx!.drawImage(base, -offsetX / scale, -offsetY / scale, width / scale, height / scale);
      neuralPass();
      const rfCycles = phase / 3.6;
      viaRise(rfCycles);
      const feedEnergy = transmit(rfCycles);
      wavefronts(rfCycles, feedEnergy);

      label('Wavefront', '파면', 440, 76, [
        [386, 96],
        [407, 76],
        [434, 76],
      ]);
      label('AI model', 'AI 모델', 47, 175, [
        [169, 217],
        [126, 181],
        [48, 181],
      ]);
      label('RF traces', 'RF 배선', 480, 191, [
        [396, 246],
        [450, 191],
        [475, 191],
      ]);
      label('Via', '수직 비아', 470, 290, [
        [379, 267],
        [430, 290],
        [464, 290],
      ]);
      label(
        'Hetero-substrate',
        '이종 기판',
        140,
        332,
        [
          [184, 304],
          [156, 332],
          [145, 332],
        ],
        'right'
      );

      // Compact orientation triad
      const ox = 486;
      const oy = 336;
      ctx!.textAlign = 'left';
      const axes: [number, number, string][] = [
        [16, 6, 'x'],
        [-13, 6.5, 'y'],
        [0, -17, 'z'],
      ];
      for (const [ax, ay, id] of axes) {
        drawPath(ctx!, [[ox, oy], [ox + ax, oy + ay]], colors.construction, 0.85, 0.9);
        ctx!.fillStyle = colors.caption;
        ctx!.fillText(id, ox + ax + (ax < 0 ? -ctx!.measureText(id).width - 2 : 3), oy + ay);
      }
    }

    function tick(now: number) {
      frame = 0;
      if (!visible || document.hidden || reduced.matches) return;
      if (!last || now - last >= 1000 / 30) {
        phase += last ? Math.min((now - last) / 1000, 0.1) : 0;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (reduced.matches) phase = 1.2;
      draw();
      if (visible && !document.hidden && !reduced.matches) {
        frame = requestAnimationFrame(tick);
      }
    }

    const ro = new ResizeObserver(resize);
    ro.observe(figure);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(figure);

    const onVisibility = () => sync();
    const onLang = () => draw();
    const onResize = () => resize();

    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('pioneer:langchange', onLang);
    window.addEventListener('resize', onResize, { passive: true });
    document.fonts?.ready.then(draw);

    resize();
    sync();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('pioneer:langchange', onLang);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <figure
      ref={figureRef}
      className="plate"
      role="img"
      aria-label="Above a heterogeneous substrate with vertical plated vias transmitting signals upward, blue pulses run forward and backpropagate through an AI model while gold RF packets travel along antenna traces to launch electromagnetic wavefronts."
    >
      <div className="field" />
      <svg
        ref={fallbackRef}
        className="fallback drawing"
        viewBox="0 0 580 430"
        aria-hidden="true"
        style={{ color: 'var(--diagram)' }}
      >
        <path className="substrate" d="m90 265 182-65 211 68-183 73Z" />
        <path className="metal" d="m90 249 182-65 211 68-183 73Z" />
        <path className="copper" d="m290 247 93-26 63 22-92 28Z" />
        <ellipse cx="278" cy="239" rx="11" ry="4" opacity=".55" />
        <ellipse cx="281" cy="222" rx="25" ry="8" opacity=".55" />
        <ellipse cx="284" cy="205" rx="39" ry="12" opacity=".55" />
        <ellipse cx="287" cy="188" rx="53" ry="16" opacity=".55" />
        <ellipse cx="290" cy="171" rx="67" ry="20" opacity=".55" />
        <ellipse cx="293" cy="154" rx="81" ry="24" opacity=".55" />
        <ellipse cx="296" cy="137" rx="95" ry="28" opacity=".55" />
        <ellipse cx="299" cy="120" rx="109" ry="32" opacity=".55" />
        <ellipse cx="302" cy="103" rx="123" ry="36" opacity=".55" />
        <path d="m175 251 24-26 27 29-51-3 28 19 23-16 52-15" />
      </svg>
      <canvas ref={canvasRef} aria-hidden="true" />
    </figure>
  );
}
