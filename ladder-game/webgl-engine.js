(function (global) {
  "use strict";

  // ============================================================================
  // Minimal Column-Major Math Utilities (Zero external dependencies)
  // ============================================================================
  const Mat4 = {
    create() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },

    perspective(out, fovyRad, aspect, near, far) {
      const f = 1.0 / Math.tan(fovyRad * 0.5);
      const nf = 1.0 / (near - far);
      out.fill(0);
      out[0] = f / aspect;
      out[5] = f;
      out[10] = (far + near) * nf;
      out[11] = -1;
      out[14] = 2 * far * near * nf;
      return out;
    },

    lookAt(out, eye, target, up) {
      let zx = eye[0] - target[0];
      let zy = eye[1] - target[1];
      let zz = eye[2] - target[2];
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;

      let xx = up[1] * zz - up[2] * zy;
      let xy = up[2] * zx - up[0] * zz;
      let xz = up[0] * zy - up[1] * zx;
      len = Math.hypot(xx, xy, xz);
      if (len < 1e-6) {
        xx = 1; xy = 0; xz = 0;
      } else {
        xx /= len; xy /= len; xz /= len;
      }

      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;

      out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
      out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
      out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
      out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      out[15] = 1;
      return out;
    },

    multiply(out, a, b) {
      for (let col = 0; col < 4; col++) {
        const b0 = b[col * 4];
        const b1 = b[col * 4 + 1];
        const b2 = b[col * 4 + 2];
        const b3 = b[col * 4 + 3];
        out[col * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
        out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
        out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
        out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
      }
      return out;
    },

    fromTRS(out, px, py, pz, qx, qy, qz, qw, sx, sy, sz) {
      const x2 = qx + qx, y2 = qy + qy, z2 = qz + qz;
      const xx = qx * x2, xy = qx * y2, xz = qx * z2;
      const yy = qy * y2, yz = qy * z2, zz = qz * z2;
      const wx = qw * x2, wy = qw * y2, wz = qw * z2;

      out[0] = (1 - (yy + zz)) * sx;
      out[1] = (xy + wz) * sx;
      out[2] = (xz - wy) * sx;
      out[3] = 0;

      out[4] = (xy - wz) * sy;
      out[5] = (1 - (xx + zz)) * sy;
      out[6] = (yz + wx) * sy;
      out[7] = 0;

      out[8] = (xz + wy) * sz;
      out[9] = (yz - wx) * sz;
      out[10] = (1 - (xx + yy)) * sz;
      out[11] = 0;

      out[12] = px;
      out[13] = py;
      out[14] = pz;
      out[15] = 1;
      return out;
    },

    fromEulerY(out, px, py, pz, angleY, sx, sy, sz) {
      const c = Math.cos(angleY);
      const s = Math.sin(angleY);
      out[0] = c * sx;  out[1] = 0;  out[2] = -s * sx; out[3] = 0;
      out[4] = 0;       out[5] = sy; out[6] = 0;       out[7] = 0;
      out[8] = s * sz;  out[9] = 0;  out[10] = c * sz; out[11] = 0;
      out[12] = px;     out[13] = py; out[14] = pz;    out[15] = 1;
      return out;
    },

    fromEulerZ(out, px, py, pz, angleZ, sx, sy, sz) {
      const c = Math.cos(angleZ);
      const s = Math.sin(angleZ);
      out[0] = c * sx;  out[1] = s * sx;  out[2] = 0;  out[3] = 0;
      out[4] = -s * sy; out[5] = c * sy;  out[6] = 0;  out[7] = 0;
      out[8] = 0;       out[9] = 0;       out[10] = sz; out[11] = 0;
      out[12] = px;     out[13] = py;     out[14] = pz; out[15] = 1;
      return out;
    },

    project(worldX, worldY, worldZ, vp, width, height) {
      const cx = vp[0] * worldX + vp[4] * worldY + vp[8]  * worldZ + vp[12];
      const cy = vp[1] * worldX + vp[5] * worldY + vp[9]  * worldZ + vp[13];
      const cz = vp[2] * worldX + vp[6] * worldY + vp[10] * worldZ + vp[14];
      const cw = vp[3] * worldX + vp[7] * worldY + vp[11] * worldZ + vp[15];
      if (cw <= 0.01) return { visible: false, x: 0, y: 0, depth: 1 };
      const ndcX = cx / cw;
      const ndcY = cy / cw;
      const ndcZ = cz / cw;
      return {
        visible: ndcX >= -1.15 && ndcX <= 1.15 && ndcY >= -1.15 && ndcY <= 1.15 && ndcZ >= -1 && ndcZ <= 1,
        x: (ndcX * 0.5 + 0.5) * width,
        y: (1 - (ndcY * 0.5 + 0.5)) * height,
        depth: cw
      };
    }
  };

  // Cryptographically secure random float [0, 1)
  function secureRandom() {
    if (global.crypto && global.crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      global.crypto.getRandomValues(buf);
      return buf[0] / 4294967296;
    }
    return Math.random();
  }

  function hslToRgb(h, s, l) {
    h = ((h % 1) + 1) % 1;
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    if (s === 0) return [l, l, l];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return [hue2rgb(p, q, h + 1 / 3), hue2rgb(p, q, h), hue2rgb(p, q, h - 1 / 3)];
  }

  function rgbToCss(rgb, alpha = 1) {
    const r = Math.round(rgb[0] * 255);
    const g = Math.round(rgb[1] * 255);
    const b = Math.round(rgb[2] * 255);
    return alpha < 1 ? `rgba(${r},${g},${b},${alpha})` : `rgb(${r},${g},${b})`;
  }

  // ============================================================================
  // Procedural 3D Geometry Builders
  // ============================================================================
  function buildSphere(radius = 1, segU = 28, segV = 20) {
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    for (let v = 0; v <= segV; v++) {
      const phi = (v / segV) * Math.PI;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      for (let u = 0; u <= segU; u++) {
        const theta = (u / segU) * Math.PI * 2;
        const nx = sinP * Math.cos(theta);
        const ny = cosP;
        const nz = sinP * Math.sin(theta);
        positions.push(nx * radius, ny * radius, nz * radius);
        normals.push(nx, ny, nz);
        uvs.push(u / segU, v / segV);
      }
    }

    const row = segU + 1;
    for (let v = 0; v < segV; v++) {
      for (let u = 0; u < segU; u++) {
        const a = v * row + u;
        const b = a + row;
        indices.push(a, b, a + 1);
        indices.push(b, b + 1, a + 1);
      }
    }
    return { positions, normals, uvs, indices };
  }

  function buildCylinder(rTop, rBot, height, segs = 40, openEnded = true) {
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    const halfH = height * 0.5;
    const slope = (rBot - rTop) / height;

    for (let yIdx = 0; yIdx <= 1; yIdx++) {
      const y = yIdx === 0 ? halfH : -halfH;
      const r = yIdx === 0 ? rTop : rBot;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const angle = t * Math.PI * 2;
        const cx = Math.cos(angle);
        const cz = Math.sin(angle);
        positions.push(cx * r, y, cz * r);
        const nLen = Math.hypot(1, slope) || 1;
        normals.push(cx / nLen, slope / nLen, cz / nLen);
        uvs.push(t, yIdx);
      }
    }

    const row = segs + 1;
    for (let i = 0; i < segs; i++) {
      const a = i;
      const b = i + row;
      indices.push(a, b, a + 1);
      indices.push(b, b + 1, a + 1);
    }

    if (!openEnded) {
      // Top cap
      const topCenterIdx = positions.length / 3;
      positions.push(0, halfH, 0);
      normals.push(0, 1, 0);
      uvs.push(0.5, 0.5);
      for (let i = 0; i <= segs; i++) {
        const angle = (i / segs) * Math.PI * 2;
        positions.push(Math.cos(angle) * rTop, halfH, Math.sin(angle) * rTop);
        normals.push(0, 1, 0);
        uvs.push(0.5 + 0.5 * Math.cos(angle), 0.5 + 0.5 * Math.sin(angle));
      }
      for (let i = 0; i < segs; i++) {
        indices.push(topCenterIdx, topCenterIdx + 1 + i + 1, topCenterIdx + 1 + i);
      }

      // Bottom cap
      const botCenterIdx = positions.length / 3;
      positions.push(0, -halfH, 0);
      normals.push(0, -1, 0);
      uvs.push(0.5, 0.5);
      for (let i = 0; i <= segs; i++) {
        const angle = (i / segs) * Math.PI * 2;
        positions.push(Math.cos(angle) * rBot, -halfH, Math.sin(angle) * rBot);
        normals.push(0, -1, 0);
        uvs.push(0.5 + 0.5 * Math.cos(angle), 0.5 + 0.5 * Math.sin(angle));
      }
      for (let i = 0; i < segs; i++) {
        indices.push(botCenterIdx, botCenterIdx + 1 + i, botCenterIdx + 1 + i + 1);
      }
    }
    return { positions, normals, uvs, indices };
  }

  function buildTorus(majorR = 1, minorR = 0.14, segMajor = 48, segMinor = 16) {
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    for (let j = 0; j <= segMajor; j++) {
      const u = (j / segMajor) * Math.PI * 2;
      const cosU = Math.cos(u);
      const sinU = Math.sin(u);
      for (let i = 0; i <= segMinor; i++) {
        const v = (i / segMinor) * Math.PI * 2;
        const cosV = Math.cos(v);
        const sinV = Math.sin(v);
        const r = majorR + minorR * cosV;
        positions.push(r * cosU, minorR * sinV, r * sinU);
        normals.push(cosV * cosU, sinV, cosV * sinU);
        uvs.push(j / segMajor, i / segMinor);
      }
    }
    const row = segMinor + 1;
    for (let j = 0; j < segMajor; j++) {
      for (let i = 0; i < segMinor; i++) {
        const a = j * row + i;
        const b = a + row;
        indices.push(a, b, a + 1);
        indices.push(b, b + 1, a + 1);
      }
    }
    return { positions, normals, uvs, indices };
  }

  function buildBox(w = 1, h = 1, d = 1) {
    const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
    const faces = [
      { n: [0, 0, 1],  v: [[-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd]] },
      { n: [0, 0, -1], v: [[hw, -hh, -hd], [-hw, -hh, -hd], [-hw, hh, -hd], [hw, hh, -hd]] },
      { n: [0, 1, 0],  v: [[-hw, hh, hd], [hw, hh, hd], [hw, hh, -hd], [-hw, hh, -hd]] },
      { n: [0, -1, 0], v: [[-hw, -hh, -hd], [hw, -hh, -hd], [hw, -hh, hd], [-hw, -hh, hd]] },
      { n: [1, 0, 0],  v: [[hw, -hh, hd], [hw, -hh, -hd], [hw, hh, -hd], [hw, hh, hd]] },
      { n: [-1, 0, 0], v: [[-hw, -hh, -hd], [-hw, -hh, hd], [-hw, hh, hd], [-hw, hh, -hd]] }
    ];
    const positions = [], normals = [], uvs = [], indices = [];
    faces.forEach((f, fi) => {
      const base = fi * 4;
      f.v.forEach((p, vi) => {
        positions.push(p[0], p[1], p[2]);
        normals.push(f.n[0], f.n[1], f.n[2]);
        uvs.push(vi === 1 || vi === 2 ? 1 : 0, vi >= 2 ? 1 : 0);
      });
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
    return { positions, normals, uvs, indices };
  }

  function buildDisc(radius = 1, segs = 40) {
    const positions = [0, 0, 0];
    const normals = [0, 1, 0];
    const uvs = [0.5, 0.5];
    const indices = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      positions.push(Math.cos(a) * radius, 0, Math.sin(a) * radius);
      normals.push(0, 1, 0);
      uvs.push(0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a));
    }
    for (let i = 0; i < segs; i++) {
      indices.push(0, i + 2, i + 1);
    }
    return { positions, normals, uvs, indices };
  }

  // ============================================================================
  // GLSL Shaders (Compatible with WebGL2 & WebGL1)
  // ============================================================================
  const BG_VS = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.999, 1.0);
    }
  `;

  const BG_FS = `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform vec3 uThemeColor;
    uniform float uTension;
    uniform vec2 uResolution;

    void main() {
      vec2 p = vUv - 0.5;
      p.x *= uResolution.x / max(1.0, uResolution.y);
      float dist = length(p);

      vec3 deepBase = vec3(0.022, 0.032, 0.075);
      vec3 midGlow = mix(deepBase, uThemeColor * 0.34, smoothstep(1.05, 0.05, dist));

      // Subtle animated cyber radial sweep
      float angle = atan(p.y, p.x);
      float rays = pow(0.5 + 0.5 * sin(angle * 6.0 - uTime * 0.55), 5.0) * smoothstep(0.95, 0.12, dist);
      vec3 col = midGlow + uThemeColor * rays * (0.09 + uTension * 0.14);

      // Subtle perspective horizon grid at bottom
      float gridY = (0.5 - vUv.y);
      if (gridY > 0.02) {
        vec2 g = vec2(p.x / (gridY + 0.14), 0.45 / (gridY + 0.14) - uTime * 0.45);
        vec2 lines = abs(fract(g * 1.4 - 0.5) - 0.5) / fwidth(g * 1.4 + 0.0001);
        float line = 1.0 - min(min(lines.x, lines.y), 1.0);
        col += uThemeColor * line * 0.08 * smoothstep(0.02, 0.35, gridY) * smoothstep(0.65, 0.18, gridY);
      }

      // Tension heartbeat pulse around screen edges
      float pulse = 0.5 + 0.5 * sin(uTime * 11.0);
      float edge = smoothstep(0.32, 0.95, dist);
      col += uThemeColor * edge * uTension * (0.14 + 0.14 * pulse);

      // Subtle film vignette
      col *= smoothstep(1.38, 0.32, dist);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // Fallback without fwidth for strict WebGL1 compatibility
  const BG_FS_SAFE = `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform vec3 uThemeColor;
    uniform float uTension;
    uniform vec2 uResolution;

    void main() {
      vec2 p = vUv - 0.5;
      p.x *= uResolution.x / max(1.0, uResolution.y);
      float dist = length(p);

      vec3 deepBase = vec3(0.02, 0.03, 0.072);
      vec3 col = mix(deepBase, uThemeColor * 0.36, smoothstep(1.05, 0.06, dist));

      // Subtle volumetric light rays
      float angle = atan(p.y, p.x);
      float rays = pow(0.5 + 0.5 * sin(angle * 6.0 - uTime * 0.45), 4.0) * smoothstep(1.0, 0.15, dist);
      col += uThemeColor * rays * (0.08 + uTension * 0.15);

      // Subtle studio rings
      float ring = smoothstep(0.015, 0.0, abs(fract(dist * 4.5 - uTime * 0.18) - 0.5)) * smoothstep(0.85, 0.15, dist);
      col += uThemeColor * ring * (0.05 + uTension * 0.08);

      // Tension edge vignette pulse
      float pulse = 0.5 + 0.5 * sin(uTime * 10.5);
      float edge = smoothstep(0.36, 0.98, dist);
      col += uThemeColor * edge * uTension * (0.15 + 0.15 * pulse);

      col *= smoothstep(1.42, 0.28, dist);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const MARBLE_VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUv;

    uniform mat4 uModel;
    uniform mat4 uVP;

    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUv;

    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vNormal = normalize(mat3(uModel) * aNorm);
      vUv = aUv;
      gl_Position = uVP * wp;
    }
  `;

  const MARBLE_FS = `
    precision highp float;

    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUv;

    uniform sampler2D uTex;
    uniform vec3 uCamPos;
    uniform vec3 uGateLightColor;
    uniform float uGateLightIntensity;
    uniform float uHighlight;
    uniform float uDim;

    void main() {
      vec3 N = normalize(vNormal);
      vec3 V = normalize(uCamPos - vWorldPos);

      vec3 albedo = texture2D(uTex, vUv).rgb;

      // Key & rim directional studio lights
      vec3 L1 = normalize(vec3(0.55, 0.85, 0.65));
      vec3 L2 = normalize(vec3(-0.7, 0.3, -0.5));
      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0);

      // Specular glass clearcoat
      vec3 H1 = normalize(L1 + V);
      float spec1 = pow(max(dot(N, H1), 0.0), 72.0);
      vec3 H2 = normalize(L2 + V);
      float spec2 = pow(max(dot(N, H2), 0.0), 36.0);

      // Procedural studio softbox environment reflection
      vec3 R = reflect(-V, N);
      float envStrip = smoothstep(0.55, 0.92, R.y) * 0.42 + smoothstep(0.72, 0.96, dot(R, normalize(vec3(0.5, 0.7, 0.5)))) * 0.65;

      // Gate dynamic point light at (0, -7.4, 0)
      vec3 gateVec = vec3(0.0, -7.4, 0.0) - vWorldPos;
      float gateDist = length(gateVec);
      vec3 Lgate = gateVec / max(0.001, gateDist);
      float gateAtten = uGateLightIntensity / (1.0 + 0.14 * gateDist * gateDist);
      float gateDiff = max(dot(N, Lgate), 0.0) * gateAtten;

      // Schlick Fresnel glass rim
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

      vec3 col = albedo * (0.42 + 0.65 * diff1 + 0.28 * diff2);
      col += albedo * uGateLightColor * gateDiff * 0.9;
      col += vec3(1.0) * (spec1 * 0.95 + spec2 * 0.25 + envStrip * (0.22 + 0.55 * fresnel));
      col += mix(vec3(0.55, 0.8, 1.0), uGateLightColor, 0.55) * fresnel * (0.35 + uHighlight * 0.95);

      // Contender glow pulse
      col += uGateLightColor * uHighlight * 0.26;
      col = mix(col, col * 0.32, uDim);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const ARENA_VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUv;

    uniform mat4 uModel;
    uniform mat4 uVP;

    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUv;

    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vNormal = normalize(mat3(uModel) * aNorm);
      vUv = aUv;
      gl_Position = uVP * wp;
    }
  `;

  const ARENA_FS = `
    precision highp float;

    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUv;

    uniform vec3 uCamPos;
    uniform vec3 uColor;
    uniform vec3 uEmissive;
    uniform float uAlpha;
    uniform float uMode; // 0: metallic/neon, 1: translucent glass, 2: vortex disc
    uniform float uTime;
    uniform float uTension;

    void main() {
      vec3 N = normalize(vNormal);
      if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uCamPos - vWorldPos);
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

      if (uMode > 1.5) {
        // Animated Exit Vortex Portal Disc
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float ang = atan(p.y, p.x);
        float spiral = 0.5 + 0.5 * sin(ang * 5.0 - r * 14.0 + uTime * (6.0 + uTension * 8.0));
        float rings = 0.5 + 0.5 * sin(r * 22.0 - uTime * (9.0 + uTension * 7.0));
        float core = smoothstep(0.98, 0.05, r);
        float rim = smoothstep(0.65, 0.96, r) * smoothstep(1.02, 0.94, r);
        vec3 col = mix(uColor * 0.25, uEmissive * 1.5, spiral * 0.65 + rings * 0.35);
        col += vec3(1.0) * (rim * 1.2 + pow(1.0 - min(r, 1.0), 4.0) * (0.4 + uTension * 0.6));
        float a = clamp((core * 0.72 + rim * 0.9) * uAlpha, 0.0, 0.95);
        gl_FragColor = vec4(col, a);
        return;
      }

      if (uMode > 0.5) {
        // Translucent Cyber Glass Wall / Funnel
        float scan = 0.5 + 0.5 * sin(vWorldPos.y * 5.5 - uTime * 2.6);
        float band = pow(scan, 10.0) * 0.22;
        vec3 col = mix(uColor, uEmissive, 0.45 + 0.45 * fresnel);
        col += uEmissive * band * (0.6 + uTension * 0.9);
        float alpha = clamp(uAlpha + fresnel * 0.34 + band * 0.14, 0.03, 0.65);
        gl_FragColor = vec4(col, alpha);
        return;
      }

      // Metallic / Neon Pegs, Rotors, Rails
      vec3 L1 = normalize(vec3(0.5, 0.85, 0.65));
      vec3 L2 = normalize(vec3(-0.6, -0.2, -0.5));
      float diff = max(dot(N, L1), 0.0) * 0.75 + max(dot(N, L2), 0.0) * 0.25;
      vec3 H = normalize(L1 + V);
      float spec = pow(max(dot(N, H), 0.0), 48.0);

      vec3 col = uColor * (0.28 + diff * 0.85) + vec3(1.0) * spec * 0.55 + uEmissive + uEmissive * fresnel * 0.6;
      gl_FragColor = vec4(col, uAlpha);
    }
  `;

  const PARTICLE_VS = `
    attribute vec3 aPos;
    attribute vec4 aColor;
    attribute float aSize;

    uniform mat4 uVP;
    uniform float uPixelScale;

    varying vec4 vColor;

    void main() {
      vec4 clip = uVP * vec4(aPos, 1.0);
      gl_Position = clip;
      gl_PointSize = clamp((aSize * uPixelScale) / max(1.0, clip.w), 2.0, 64.0);
      vColor = aColor;
    }
  `;

  const PARTICLE_FS = `
    precision highp float;
    varying vec4 vColor;

    void main() {
      vec2 p = gl_PointCoord - 0.5;
      float d = length(p);
      if (d > 0.5) discard;
      float glow = pow(1.0 - d * 2.0, 2.2);
      gl_FragColor = vec4(vColor.rgb * (1.0 + glow * 0.5), vColor.a * glow);
    }
  `;

  // ============================================================================
  // Main WebGL Marble Survival Drop Engine
  // ============================================================================
  const SPEED_PRESETS = {
    dramatic: {
      gravity: -11.5,
      bulletScale: 0.18,
      bulletY: -3.2,
      maxDropSec: 20.0,
      rotorScale: 1.1,
      funnelSwirl: 7.4
    },
    normal: {
      gravity: -14.8,
      bulletScale: 0.22,
      bulletY: -3.8,
      maxDropSec: 14.5,
      rotorScale: 1.25,
      funnelSwirl: 7.2
    },
    turbo: {
      gravity: -30.0,
      bulletScale: 0.72,
      bulletY: -5.6,
      maxDropSec: 5.5,
      rotorScale: 1.75,
      funnelSwirl: 9.5
    }
  };

  class MarbleArenaEngine {
    constructor(canvas, overlayCanvas, audio, callbacks = {}) {
      this.canvas = canvas;
      this.overlay = overlayCanvas;
      this.overlayCtx = overlayCanvas ? overlayCanvas.getContext("2d") : null;
      this.audio = audio;
      this.callbacks = callbacks;

      this.gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" })
             || canvas.getContext("webgl", { antialias: true, alpha: false });
      if (!this.gl) {
        throw new Error("이 브라우저에서는 WebGL을 사용할 수 없습니다.");
      }

      // Arena geometry constants
      this.MARBLE_R = 0.48;
      this.TANK_Y = 8.0;
      this.TANK_TOP = 11.4;
      this.TANK_R = 4.65;
      this.TOWER_R = 5.15;
      this.FUNNEL_TOP_Y = -0.4;
      this.FUNNEL_BOT_Y = -7.4;
      this.FUNNEL_R_BOT = 0.86;
      this.CAPTURE_Y = -7.68;

      // State
      this.state = "IDLE"; // IDLE | DROPPING | BULLET_TIME | WINNER_SHOWCASE | UPDRAFT
      this.speedMode = "normal";
      this.themeDay = "day1"; // day1 | day2
      this.themeColor = [0.22, 0.48, 1.0];
      this.targetThemeColor = [0.22, 0.48, 1.0];

      this.time = 0;
      this.timeScale = 1.0;
      this.tension = 0.0;
      this.roundElapsed = 0;
      this.bulletElapsed = 0;
      this.updraftElapsed = 0;
      this.trapdoorOpen = 0; // 0 = closed, 1 = open
      this.cameraShake = 0;

      // Camera spring state
      this.camPos = [0, 3.0, 21.5];
      this.camTarget = [0, 1.5, 0];
      this.orbitAngle = 0.0;
      this.manualOrbitOffset = 0;
      this.projMat = Mat4.create();
      this.viewMat = Mat4.create();
      this.vpMat = Mat4.create();
      this.tmpMat = Mat4.create();

      // Entities
      this.marbles = [];
      this.winnerMarble = null;
      this.pegs = [];
      this.rotors = [
        // Tower multi-blade rotors
        { y: 6.85, blades: 2, halfLen: 4.25, radius: 0.25, angle: 0.3, speed:  1.85, lift: 2.8, accent: [0.22, 0.78, 1.0], flash: 0 },
        { y: 4.65, blades: 3, halfLen: 4.50, radius: 0.24, angle: 1.1, speed: -1.65, lift: 3.1, accent: [1.0, 0.68, 0.18], flash: 0 },
        { y: 2.45, blades: 2, halfLen: 4.60, radius: 0.26, angle: 2.2, speed:  2.55, lift: 3.2, accent: [0.95, 0.28, 0.65], flash: 0 },
        { y: 0.25, blades: 2, halfLen: 4.65, radius: 0.26, angle: 0.8, speed: -2.05, lift: 2.9, accent: [0.22, 0.78, 1.0], flash: 0 },
        // Funnel cyclone & final gatekeeper rotors
        { y: -2.40, blades: 2, halfLen: 3.38, radius: 0.24, angle: 1.7, speed:  2.75, lift: 2.4, accent: [1.0, 0.68, 0.18], flash: 0 },
        { y: -4.90, blades: 1, halfLen: 1.88, radius: 0.22, angle: 0.5, speed: -3.20, lift: 1.9, accent: [1.0, 0.32, 0.38], flash: 0 }
      ];
      this.particles = [];
      this.shockwaves = [];
      this.ambientDust = [];

      // Drag orbit support on canvas
      this.isDragging = false;
      this.lastDragX = 0;
      this._bindPointer();

      this._initGL();
      this._buildArenaObstacles();
      this._initAmbientDust();
      this.resize();

      this._lastFrame = performance.now();
      this._rafId = null;
      this._loop = this._loop.bind(this);
      this._rafId = requestAnimationFrame(this._loop);
    }

    _bindPointer() {
      this.canvas.addEventListener("pointerdown", (e) => {
        this.isDragging = true;
        this.lastDragX = e.clientX;
      });
      window.addEventListener("pointermove", (e) => {
        if (!this.isDragging) return;
        const dx = e.clientX - this.lastDragX;
        this.lastDragX = e.clientX;
        this.manualOrbitOffset += dx * 0.008;
      });
      window.addEventListener("pointerup", () => {
        this.isDragging = false;
      });
    }

    _compileShader(type, src) {
      const gl = this.gl;
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const err = gl.getShaderInfoLog(sh);
        gl.deleteShader(sh);
        throw new Error("Shader compile error: " + err);
      }
      return sh;
    }

    _createProgram(vsSrc, fsSrc) {
      const gl = this.gl;
      const vs = this._compileShader(gl.VERTEX_SHADER, vsSrc);
      const fs = this._compileShader(gl.FRAGMENT_SHADER, fsSrc);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error("Program link error: " + gl.getProgramInfoLog(prog));
      }
      return prog;
    }

    _uploadMesh(data) {
      const gl = this.gl;
      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.positions), gl.STATIC_DRAW);

      const normBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.normals), gl.STATIC_DRAW);

      const uvBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.uvs), gl.STATIC_DRAW);

      const idxBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(data.indices), gl.STATIC_DRAW);

      return { posBuf, normBuf, uvBuf, idxBuf, count: data.indices.length };
    }

    _initGL() {
      const gl = this.gl;

      // Programs
      this.bgProg = this._createProgram(BG_VS, BG_FS_SAFE);
      this.bgLoc = {
        aPos: gl.getAttribLocation(this.bgProg, "aPos"),
        uTime: gl.getUniformLocation(this.bgProg, "uTime"),
        uThemeColor: gl.getUniformLocation(this.bgProg, "uThemeColor"),
        uTension: gl.getUniformLocation(this.bgProg, "uTension"),
        uResolution: gl.getUniformLocation(this.bgProg, "uResolution")
      };

      this.marbleProg = this._createProgram(MARBLE_VS, MARBLE_FS);
      this.marbleLoc = {
        aPos: gl.getAttribLocation(this.marbleProg, "aPos"),
        aNorm: gl.getAttribLocation(this.marbleProg, "aNorm"),
        aUv: gl.getAttribLocation(this.marbleProg, "aUv"),
        uModel: gl.getUniformLocation(this.marbleProg, "uModel"),
        uVP: gl.getUniformLocation(this.marbleProg, "uVP"),
        uTex: gl.getUniformLocation(this.marbleProg, "uTex"),
        uCamPos: gl.getUniformLocation(this.marbleProg, "uCamPos"),
        uGateLightColor: gl.getUniformLocation(this.marbleProg, "uGateLightColor"),
        uGateLightIntensity: gl.getUniformLocation(this.marbleProg, "uGateLightIntensity"),
        uHighlight: gl.getUniformLocation(this.marbleProg, "uHighlight"),
        uDim: gl.getUniformLocation(this.marbleProg, "uDim")
      };

      this.arenaProg = this._createProgram(ARENA_VS, ARENA_FS);
      this.arenaLoc = {
        aPos: gl.getAttribLocation(this.arenaProg, "aPos"),
        aNorm: gl.getAttribLocation(this.arenaProg, "aNorm"),
        aUv: gl.getAttribLocation(this.arenaProg, "aUv"),
        uModel: gl.getUniformLocation(this.arenaProg, "uModel"),
        uVP: gl.getUniformLocation(this.arenaProg, "uVP"),
        uCamPos: gl.getUniformLocation(this.arenaProg, "uCamPos"),
        uColor: gl.getUniformLocation(this.arenaProg, "uColor"),
        uEmissive: gl.getUniformLocation(this.arenaProg, "uEmissive"),
        uAlpha: gl.getUniformLocation(this.arenaProg, "uAlpha"),
        uMode: gl.getUniformLocation(this.arenaProg, "uMode"),
        uTime: gl.getUniformLocation(this.arenaProg, "uTime"),
        uTension: gl.getUniformLocation(this.arenaProg, "uTension")
      };

      this.particleProg = this._createProgram(PARTICLE_VS, PARTICLE_FS);
      this.particleLoc = {
        aPos: gl.getAttribLocation(this.particleProg, "aPos"),
        aColor: gl.getAttribLocation(this.particleProg, "aColor"),
        aSize: gl.getAttribLocation(this.particleProg, "aSize"),
        uVP: gl.getUniformLocation(this.particleProg, "uVP"),
        uPixelScale: gl.getUniformLocation(this.particleProg, "uPixelScale")
      };

      // Fullscreen background quad
      this.bgQuadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bgQuadBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

      // Meshes
      this.meshes = {
        sphere: this._uploadMesh(buildSphere(1, 28, 20)),
        pegSphere: this._uploadMesh(buildSphere(1, 18, 14)),
        towerWall: this._uploadMesh(buildCylinder(this.TOWER_R, this.TOWER_R, 8.4, 48, true)),
        tankWall: this._uploadMesh(buildCylinder(this.TANK_R, this.TANK_R, 3.4, 44, true)),
        funnelWall: this._uploadMesh(buildCylinder(this.TOWER_R, this.FUNNEL_R_BOT, this.FUNNEL_TOP_Y - this.FUNNEL_BOT_Y, 48, true)),
        rail: this._uploadMesh(buildCylinder(0.08, 0.08, 12.2, 10, false)),
        ringBig: this._uploadMesh(buildTorus(this.TOWER_R, 0.11, 52, 14)),
        ringTank: this._uploadMesh(buildTorus(this.TANK_R, 0.10, 48, 14)),
        ringPortal: this._uploadMesh(buildTorus(this.FUNNEL_R_BOT + 0.14, 0.14, 48, 16)),
        ringShock: this._uploadMesh(buildTorus(1.0, 0.055, 40, 10)),
        rotorBar: this._uploadMesh(buildBox(2.0, 0.34, 0.34)),
        rotorHub: this._uploadMesh(buildCylinder(0.45, 0.45, 0.56, 20, false)),
        gateLeaf: this._uploadMesh(buildBox(4.5, 0.16, 4.4)),
        vortexDisc: this._uploadMesh(buildDisc(this.FUNNEL_R_BOT + 0.08, 44))
      };

      // Dynamic particle buffers
      this.maxParticles = 600;
      this.pPosData = new Float32Array(this.maxParticles * 3);
      this.pColData = new Float32Array(this.maxParticles * 4);
      this.pSizeData = new Float32Array(this.maxParticles);

      this.pPosBuf = gl.createBuffer();
      this.pColBuf = gl.createBuffer();
      this.pSizeBuf = gl.createBuffer();
    }

    _buildArenaObstacles() {
      this.pegs = [];
      const addRing = (y, radius, count, angleOffset, pegR = 0.32, orbitSpeed = 0) => {
        for (let i = 0; i < count; i++) {
          const a = angleOffset + (i / count) * Math.PI * 2;
          this.pegs.push({
            x: Math.cos(a) * radius,
            y,
            z: Math.sin(a) * radius,
            orbitR: radius,
            orbitAngle: a,
            orbitSpeed,
            r: pegR,
            flash: 0,
            pulse: 0
          });
        }
      };

      // Staggered tower bumper tiers (with >= 1.05 vertical clearance from all 6 rotors)
      addRing(5.80, 3.60, 8, 0.20, 0.33, 0.55);
      addRing(5.80, 1.65, 4, 0.60, 0.31, -0.75);
      addRing(3.55, 3.75, 8, 0.55, 0.33, -0.65);
      addRing(3.55, 1.75, 4, 0.15, 0.31, 0.85);
      addRing(1.35, 3.75, 8, 0.10, 0.33, 0.70);
      addRing(1.35, 1.65, 4, 0.45, 0.31, -0.90);

      // Orbiting rotating bumpers inside the glass funnel!
      addRing(-1.15, 2.85, 6, 0.25, 0.31, 1.15);
      addRing(-3.65, 1.75, 4, 0.50, 0.29, -1.55);
    }

    _initAmbientDust() {
      this.ambientDust = [];
      for (let i = 0; i < 75; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 6.2 + Math.random() * 11.0;
        this.ambientDust.push({
          x: Math.cos(a) * r,
          y: -10 + Math.random() * 23,
          z: Math.sin(a) * r,
          vy: 0.15 + Math.random() * 0.35,
          size: 2.5 + Math.random() * 4.5,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    _createMarbleTexture(student, rgb) {
      const gl = this.gl;
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 256;
      const ctx = c.getContext("2d");

      // Rich radial/vertical metallic jewel gradient
      const base = rgbToCss(rgb);
      const light = rgbToCss([
        Math.min(1, rgb[0] * 1.35 + 0.18),
        Math.min(1, rgb[1] * 1.35 + 0.18),
        Math.min(1, rgb[2] * 1.35 + 0.18)
      ]);
      const dark = rgbToCss([rgb[0] * 0.42, rgb[1] * 0.42, rgb[2] * 0.42]);

      const grad = ctx.createLinearGradient(0, 0, 0, c.height);
      grad.addColorStop(0, light);
      grad.addColorStop(0.24, base);
      grad.addColorStop(0.5, dark);
      grad.addColorStop(0.76, base);
      grad.addColorStop(1, light);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, c.width, c.height);

      // Sleek dark high-contrast equator label band
      ctx.fillStyle = "rgba(8, 13, 28, 0.78)";
      ctx.fillRect(0, 74, c.width, 108);

      // Metallic trim lines
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.fillRect(0, 71, c.width, 4);
      ctx.fillRect(0, 181, c.width, 4);

      // Accent stripe
      ctx.fillStyle = base;
      ctx.fillRect(0, 64, c.width, 5);
      ctx.fillRect(0, 187, c.width, 5);

      // Render crisp Korean name + student ID on BOTH hemispheres
      const idShort = String(student.id || "");
      const nameStr = String(student.name || "");
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      [128, 384].forEach((cx) => {
        ctx.fillStyle = "#ffffff";
        ctx.font = '800 44px "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
        ctx.fillText(nameStr, cx, 114, 224);

        ctx.fillStyle = "rgba(226, 232, 240, 0.92)";
        ctx.font = '700 22px "Pretendard", ui-monospace, "SF Mono", monospace';
        ctx.fillText(idShort, cx, 156, 224);
      });

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      return tex;
    }

    setSpeedMode(mode) {
      if (SPEED_PRESETS[mode]) this.speedMode = mode;
    }

    setThemeDay(dayId) {
      this.themeDay = dayId === "day2" ? "day2" : "day1";
      this.targetThemeColor = this.themeDay === "day1"
        ? [0.95, 0.26, 0.36]  // Crimson/Cobalt Alert for Day 1 (12월 7일)
        : [0.08, 0.78, 0.72]; // Emerald/Teal Celebration for Day 2 (12월 14일)
    }

    setStudents(studentList) {
      const gl = this.gl;
      this.marbles.forEach((m) => {
        if (m.texture) gl.deleteTexture(m.texture);
      });
      this.marbles = [];
      this.winnerMarble = null;
      this.state = "IDLE";
      this.trapdoorOpen = 0;
      this.tension = 0;
      this.timeScale = 1.0;

      const total = studentList.length;
      studentList.forEach((student, idx) => {
        // Golden-angle hue distribution for 36 visually distinct vibrant marbles
        const hue = (idx * 0.61803398875) % 1;
        const sat = 0.74 + (idx % 3) * 0.08;
        const light = 0.50 + (idx % 2) * 0.06;
        const rgb = hslToRgb(hue, sat, light);
        const cssColor = rgbToCss(rgb);
        const texture = this._createMarbleTexture(student, rgb);

        this.marbles.push({
          student,
          rgb,
          cssColor,
          texture,
          x: 0, y: this.TANK_Y + 1.2, z: 0,
          vx: 0, vy: 0, vz: 0,
          qx: 0, qy: 0, qz: 0, qw: 1,
          wx: 0, wy: 0, wz: 0,
          active: true,
          dim: 0,
          highlight: 0,
          trailTimer: 0
        });
      });

      this._arrangeInTank(true);
    }

    setAssignedIds(assignedIdSet) {
      this.marbles.forEach((m) => {
        m.active = !assignedIdSet.has(m.student.id);
        m.dim = 0;
        m.highlight = 0;
      });
      this.winnerMarble = null;
      this.state = "IDLE";
      this.trapdoorOpen = 0;
      this.tension = 0;
      this.timeScale = 1.0;
      this._arrangeInTank(true);
    }

    _arrangeInTank(shuffle = true) {
      const active = this.marbles.filter((m) => m.active);
      const order = active.slice();
      if (shuffle) {
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(secureRandom() * (i + 1));
          const tmp = order[i];
          order[i] = order[j];
          order[j] = tmp;
        }
      }

      const maxR = this.TANK_R - this.MARBLE_R - 0.35;
      order.forEach((m, idx) => {
        const layer = Math.floor(idx / 12);
        const inLayer = idx % 12;
        const ringR = inLayer === 0 ? 0.25 : Math.min(maxR, 1.35 + (inLayer % 3) * 1.12);
        const angle = (inLayer / 12) * Math.PI * 2 + layer * 0.75 + (secureRandom() - 0.5) * 0.35;
        m.x = Math.cos(angle) * ringR;
        m.z = Math.sin(angle) * ringR;
        m.y = this.TANK_Y + this.MARBLE_R + 0.35 + layer * 1.08 + (secureRandom() - 0.5) * 0.14;
        m.vx = (secureRandom() - 0.5) * 1.4;
        m.vy = 0;
        m.vz = (secureRandom() - 0.5) * 1.4;
        m.wx = (secureRandom() - 0.5) * 2.5;
        m.wy = (secureRandom() - 0.5) * 2.5;
        m.wz = (secureRandom() - 0.5) * 2.5;
        m.dim = 0;
        m.highlight = 0;
      });
    }

    startRound() {
      const active = this.marbles.filter((m) => m.active);
      if (active.length === 0) return false;
      if (this.state === "DROPPING" || this.state === "BULLET_TIME") return false;

      this.winnerMarble = null;
      this._arrangeInTank(true);

      // Randomize rotor phase angles with CSPRNG for fair chaotic deflections
      this.rotors.forEach((r) => {
        r.angle = secureRandom() * Math.PI * 2;
      });

      // Give subtle CSPRNG swirl burst as trapdoor opens
      active.forEach((m) => {
        const angle = Math.atan2(m.z, m.x);
        const tangent = (secureRandom() - 0.5) * 3.2;
        m.vx += -Math.sin(angle) * tangent + (secureRandom() - 0.5) * 1.6;
        m.vz += Math.cos(angle) * tangent + (secureRandom() - 0.5) * 1.6;
        m.vy = -1.2 - secureRandom() * 1.8;
      });

      this.state = "DROPPING";
      this.roundElapsed = 0;
      this.bulletElapsed = 0;
      this.timeScale = 1.0;
      this.tension = 0.25;
      this.trapdoorOpen = 0.01;

      if (this.audio) this.audio.playGateOpen();
      if (this.callbacks.onStateChange) this.callbacks.onStateChange(this.state);
      return true;
    }

    forceFinishCurrentRound() {
      if (this.state !== "DROPPING" && this.state !== "BULLET_TIME") return;
      const active = this.marbles.filter((m) => m.active);
      if (active.length === 0) return;
      active.sort((a, b) => a.y - b.y);
      const leader = active[0];
      leader.x *= 0.2;
      leader.z *= 0.2;
      leader.y = this.CAPTURE_Y - 0.1;
      this._triggerWinner(leader);
    }

    resetForNextRound() {
      if (this.winnerMarble) {
        this.winnerMarble.active = false;
        this.winnerMarble = null;
      }
      const remaining = this.marbles.filter((m) => m.active);
      if (remaining.length === 0) {
        this.state = "IDLE";
        this.trapdoorOpen = 0;
        this.tension = 0;
        if (this.callbacks.onStateChange) this.callbacks.onStateChange("IDLE");
        return;
      }

      this.state = "UPDRAFT";
      this.updraftElapsed = 0;
      this.timeScale = 1.0;
      this.tension = 0.0;
      this.trapdoorOpen = 0.0;
      if (this.audio) this.audio.playUpdraft();

      // Target positions inside upper tank
      const maxR = this.TANK_R - this.MARBLE_R - 0.35;
      remaining.forEach((m, idx) => {
        const layer = Math.floor(idx / 12);
        const inLayer = idx % 12;
        const ringR = inLayer === 0 ? 0.2 : Math.min(maxR, 1.35 + (inLayer % 3) * 1.12);
        const angle = (inLayer / 12) * Math.PI * 2 + layer * 0.75 + (secureRandom() - 0.5) * 0.3;
        m.startX = m.x; m.startY = m.y; m.startZ = m.z;
        m.targetX = Math.cos(angle) * ringR;
        m.targetY = this.TANK_Y + this.MARBLE_R + 0.35 + layer * 1.05;
        m.targetZ = Math.sin(angle) * ringR;
        m.dim = 0;
        m.highlight = 0;
      });

      if (this.callbacks.onStateChange) this.callbacks.onStateChange("UPDRAFT");
    }

    restoreStudent(student) {
      // Used on Undo: re-enable the marble cleanly into the tank
      const existing = this.marbles.find((m) => m.student.id === student.id);
      if (existing) {
        existing.active = true;
        existing.dim = 0;
        existing.highlight = 0;
      }
      this.winnerMarble = null;
      this.state = "IDLE";
      this.trapdoorOpen = 0;
      this.tension = 0;
      this.timeScale = 1.0;
      this._arrangeInTank(false);
    }

    _triggerWinner(marble) {
      this.winnerMarble = marble;
      this.state = "WINNER_SHOWCASE";
      this.timeScale = 1.0;
      this.tension = 0.9;
      this.cameraShake = 0.55;

      // Dim others smoothly
      this.marbles.forEach((m) => {
        if (m !== marble) m.dim = 0.78;
        else m.highlight = 1.0;
      });

      // Spawn celebratory shockwaves & massive sparks at portal
      this.shockwaves.push({ x: 0, y: this.FUNNEL_BOT_Y, z: 0, scale: 0.9, alpha: 1.0, color: marble.rgb });
      this.shockwaves.push({ x: 0, y: this.FUNNEL_BOT_Y, z: 0, scale: 0.5, alpha: 0.9, color: this.themeColor.slice() });
      this._spawnBurst(0, this.FUNNEL_BOT_Y, 0, marble.rgb, 95, 9.5);
      this._spawnBurst(0, this.FUNNEL_BOT_Y, 0, [1, 0.92, 0.55], 55, 11.5);

      if (this.callbacks.onWinner) {
        this.callbacks.onWinner(marble.student, marble.cssColor);
      }
      if (this.callbacks.onStateChange) {
        this.callbacks.onStateChange("WINNER_SHOWCASE");
      }
    }

    _spawnBurst(x, y, z, rgb, count, speed) {
      for (let i = 0; i < count; i++) {
        if (this.particles.length >= this.maxParticles) break;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const v = speed * (0.35 + Math.random() * 0.85);
        this.particles.push({
          x, y, z,
          vx: Math.sin(phi) * Math.cos(theta) * v,
          vy: Math.cos(phi) * v + 1.5,
          vz: Math.sin(phi) * Math.sin(theta) * v,
          r: rgb[0], g: rgb[1], b: rgb[2],
          size: 5 + Math.random() * 11,
          life: 0.45 + Math.random() * 0.75,
          maxLife: 1.2,
          gravity: -9.5
        });
      }
    }

    _spawnTrail(m) {
      if (this.particles.length >= this.maxParticles - 60) return;
      this.particles.push({
        x: m.x + (Math.random() - 0.5) * 0.14,
        y: m.y + (Math.random() - 0.5) * 0.14,
        z: m.z + (Math.random() - 0.5) * 0.14,
        vx: -m.vx * 0.08,
        vy: -m.vy * 0.08,
        vz: -m.vz * 0.08,
        r: m.rgb[0], g: m.rgb[1], b: m.rgb[2],
        size: 7.5 + m.highlight * 4.5,
        life: 0.24,
        maxLife: 0.24,
        gravity: 0
      });
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      if (this.overlay) {
        if (this.overlay.width !== w || this.overlay.height !== h) {
          this.overlay.width = w;
          this.overlay.height = h;
        }
      }
      this.dpr = dpr;
      this.cssWidth = rect.width || 1;
      this.cssHeight = rect.height || 1;
      this.gl.viewport(0, 0, w, h);
    }

    _integrateQuaternion(m, dt) {
      const wx = m.wx, wy = m.wy, wz = m.wz;
      const halfDt = 0.5 * dt;
      const qx = m.qx, qy = m.qy, qz = m.qz, qw = m.qw;
      m.qx += (wx * qw + wy * qz - wz * qy) * halfDt;
      m.qy += (wy * qw + wz * qx - wx * qz) * halfDt;
      m.qz += (wz * qw + wx * qy - wy * qx) * halfDt;
      m.qw += (-wx * qx - wy * qy - wz * qz) * halfDt;
      const inv = 1 / (Math.hypot(m.qx, m.qy, m.qz, m.qw) || 1);
      m.qx *= inv; m.qy *= inv; m.qz *= inv; m.qw *= inv;
    }

    _stepPhysics(rawDt) {
      const preset = SPEED_PRESETS[this.speedMode] || SPEED_PRESETS.normal;
      const active = this.marbles.filter((m) => m.active);

      // Smooth theme color interpolation
      for (let i = 0; i < 3; i++) {
        this.themeColor[i] += (this.targetThemeColor[i] - this.themeColor[i]) * Math.min(1, rawDt * 4.5);
      }

      // Decay obstacle flashes & camera shake
      this.pegs.forEach((p) => {
        p.flash = Math.max(0, p.flash - rawDt * 3.2);
        p.pulse = Math.max(0, p.pulse - rawDt * 5.0);
      });
      this.rotors.forEach((r) => {
        r.flash = Math.max(0, r.flash - rawDt * 3.0);
      });
      this.cameraShake = Math.max(0, this.cameraShake - rawDt * 1.9);

      // Update shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.scale += rawDt * 9.5;
        sw.alpha -= rawDt * 1.45;
        if (sw.alpha <= 0) this.shockwaves.splice(i, 1);
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= rawDt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * rawDt;
        p.x += p.vx * rawDt;
        p.y += p.vy * rawDt;
        p.z += p.vz * rawDt;
      }

      // Ambient dust
      this.ambientDust.forEach((d) => {
        d.y += d.vy * rawDt;
        if (d.y > 13) d.y = -10;
      });

      if (this.state === "IDLE") {
        // Gentle idle orbital agitation in upper tank
        this.tension += (0.0 - this.tension) * Math.min(1, rawDt * 3);
        this.trapdoorOpen = Math.max(0, this.trapdoorOpen - rawDt * 3.5);
        this.rotors.forEach((r) => { r.angle += r.speed * 0.45 * rawDt; });
        this.pegs.forEach((p) => {
          if (p.orbitSpeed) {
            p.orbitAngle += p.orbitSpeed * 0.45 * rawDt;
            p.x = Math.cos(p.orbitAngle) * p.orbitR;
            p.z = Math.sin(p.orbitAngle) * p.orbitR;
          }
        });
        active.forEach((m, idx) => {
          const ang = Math.atan2(m.z, m.x);
          const r = Math.hypot(m.x, m.z);
          if (r > 0.25) {
            const rotSpeed = 0.22 * rawDt;
            const ca = Math.cos(rotSpeed), sa = Math.sin(rotSpeed);
            const nx = m.x * ca - m.z * sa;
            const nz = m.x * sa + m.z * ca;
            m.x = nx; m.z = nz;
          }
          m.wy = 0.8 + (idx % 5) * 0.15;
          m.wx = 0.25;
          this._integrateQuaternion(m, rawDt);
        });
        return;
      }

      if (this.state === "UPDRAFT") {
        this.updraftElapsed += rawDt;
        const t = Math.min(1, this.updraftElapsed / 0.72);
        const ease = 1 - Math.pow(1 - t, 3);
        active.forEach((m) => {
          const prevX = m.x, prevY = m.y, prevZ = m.z;
          m.x = m.startX + (m.targetX - m.startX) * ease;
          m.y = m.startY + (m.targetY - m.startY) * ease + Math.sin(t * Math.PI) * 1.1;
          m.z = m.startZ + (m.targetZ - m.startZ) * ease;
          m.vx = (m.x - prevX) / Math.max(0.001, rawDt);
          m.vy = (m.y - prevY) / Math.max(0.001, rawDt);
          m.vz = (m.z - prevZ) / Math.max(0.001, rawDt);
          this._integrateQuaternion(m, rawDt);
          if (Math.random() < 0.35) this._spawnTrail(m);
        });
        if (t >= 1) {
          this.state = "IDLE";
          if (this.callbacks.onStateChange) this.callbacks.onStateChange("IDLE");
        }
        return;
      }

      if (this.state === "WINNER_SHOWCASE") {
        this.rotors.forEach((r) => { r.angle += r.speed * 0.2 * rawDt; });
        if (this.winnerMarble) {
          const w = this.winnerMarble;
          // Float hero marble smoothly toward center-front showcase spot
          const targetX = Math.sin(this.orbitAngle + this.manualOrbitOffset) * 3.6;
          const targetY = -5.1;
          const targetZ = Math.cos(this.orbitAngle + this.manualOrbitOffset) * 3.6;
          w.x += (targetX - w.x) * Math.min(1, rawDt * 6.0);
          w.y += (targetY - w.y) * Math.min(1, rawDt * 6.0);
          w.z += (targetZ - w.z) * Math.min(1, rawDt * 6.0);
          // Smooth upright rotation showing student's name to camera
          w.wx *= 0.9;
          w.wz *= 0.9;
          w.wy = 1.15;
          this._integrateQuaternion(w, rawDt);
        }
        return;
      }

      // DROPPING or BULLET_TIME
      this.roundElapsed += rawDt;
      this.trapdoorOpen = Math.min(1, this.trapdoorOpen + rawDt * 5.2);

      // Evaluate leaders for bullet time & tension
      active.sort((a, b) => a.y - b.y);
      const leader = active[0];
      const second = active[1];
      const isFinalSolo = active.length === 1;

      const leadProgress = Math.max(0, Math.min(1, (this.TANK_Y - leader.y) / (this.TANK_Y - this.FUNNEL_BOT_Y)));
      const closeBattle = second ? (second.y - leader.y < 3.2) : false;

      const shouldBullet = !isFinalSolo
        && this.speedMode !== "turbo"
        && leader.y < preset.bulletY
        && (closeBattle || leader.y < -5.85)
        && this.bulletElapsed < 4.5;

      if (shouldBullet) {
        if (this.state !== "BULLET_TIME") {
          this.state = "BULLET_TIME";
          if (this.callbacks.onStateChange) this.callbacks.onStateChange("BULLET_TIME");
        }
        this.bulletElapsed += rawDt;
        const proximity = Math.max(0, Math.min(1, (-4.2 - leader.y) / 3.2));
        const targetScale = preset.bulletScale + (1 - proximity) * 0.14;
        this.timeScale += (targetScale - this.timeScale) * Math.min(1, rawDt * 9.0);
        this.tension += (Math.min(1, 0.55 + proximity * 0.45) - this.tension) * Math.min(1, rawDt * 6.0);
        if (this.audio) this.audio.playHeartbeat(0.4 + proximity * 0.6);
      } else {
        if (this.state === "BULLET_TIME") {
          this.state = "DROPPING";
          if (this.callbacks.onStateChange) this.callbacks.onStateChange("DROPPING");
        }
        this.timeScale += (1.0 - this.timeScale) * Math.min(1, rawDt * 7.0);
        this.tension += (leadProgress * 0.7 - this.tension) * Math.min(1, rawDt * 4.0);
      }

      // Highlight top 3 contenders visually
      active.forEach((m, idx) => {
        const want = idx < 3 && m.y < 1.0 ? (1 - idx * 0.25) : 0;
        m.highlight += (want - m.highlight) * Math.min(1, rawDt * 8.0);
      });

      // Physics substeps for zero tunneling
      const simDt = rawDt * this.timeScale;
      const substeps = 4;
      const dt = simDt / substeps;
      const funnelSlope = (this.TOWER_R - this.FUNNEL_R_BOT) / (this.FUNNEL_TOP_Y - this.FUNNEL_BOT_Y);
      const invSlopeNorm = 1 / Math.hypot(1, funnelSlope);

      // Gentle suction ramp if round exceeds 68% of target time (guarantees crisp lively finish)
      const timeRatio = this.roundElapsed / preset.maxDropSec;
      const suction = isFinalSolo ? 9.5 : (timeRatio > 0.68 ? (timeRatio - 0.68) * 26.0 : 0);

      for (let step = 0; step < substeps; step++) {
        // Rotate sweepers & orbiting bumper rings
        this.rotors.forEach((r) => {
          r.angle += r.speed * preset.rotorScale * dt;
        });
        this.pegs.forEach((p) => {
          if (p.orbitSpeed) {
            p.orbitAngle += p.orbitSpeed * preset.rotorScale * dt;
            p.x = Math.cos(p.orbitAngle) * p.orbitR;
            p.z = Math.sin(p.orbitAngle) * p.orbitR;
          }
        });

        // Integrate marble forces
        for (let i = 0; i < active.length; i++) {
          const m = active[i];
          m.vy += preset.gravity * dt;

          // Funnel vortex swirl + subtle anti-stall guidance
          if (m.y < this.FUNNEL_TOP_Y + 0.5) {
            const rho = Math.hypot(m.x, m.z);
            if (rho > 0.08) {
              const ux = m.x / rho;
              const uz = m.z / rho;
              const swirlAcc = preset.funnelSwirl * Math.min(1, rho / 2.5);
              m.vx += (-uz * swirlAcc - ux * (0.9 + suction * 0.5)) * dt;
              m.vz += (ux * swirlAcc - uz * (0.9 + suction * 0.5)) * dt;
            }
            if (suction > 0 && i < 3) {
              m.vy -= suction * 0.6 * dt;
            }
          }

          // Air damping
          const damp = Math.pow(0.992, dt * 60);
          m.vx *= damp;
          m.vy *= damp;
          m.vz *= damp;

          m.x += m.vx * dt;
          m.y += m.vy * dt;
          m.z += m.vz * dt;

          // Update rolling spin from velocity
          m.wx = m.vz / this.MARBLE_R * 0.65;
          m.wz = -m.vx / this.MARBLE_R * 0.65;
          this._integrateQuaternion(m, dt);

          // ---- Boundary Collisions ----
          const rho = Math.hypot(m.x, m.z);
          if (m.y >= this.FUNNEL_TOP_Y) {
            const wallR = m.y > this.TANK_Y ? this.TANK_R : this.TOWER_R;
            const maxRho = wallR - this.MARBLE_R;
            if (rho > maxRho && rho > 1e-5) {
              const nx = -m.x / rho;
              const nz = -m.z / rho;
              m.x = -nx * maxRho;
              m.z = -nz * maxRho;
              const vn = m.vx * nx + m.vz * nz;
              if (vn < 0) {
                m.vx -= 1.55 * vn * nx;
                m.vz -= 1.55 * vn * nz;
              }
            }
          } else if (m.y >= this.FUNNEL_BOT_Y - 0.15) {
            // Inside conical glass funnel
            const yClamped = Math.max(this.FUNNEL_BOT_Y, m.y);
            const rAtY = this.FUNNEL_R_BOT + funnelSlope * (yClamped - this.FUNNEL_BOT_Y);
            const distToWall = (rAtY - rho) * invSlopeNorm;
            if (distToWall < this.MARBLE_R && rho > 1e-5) {
              const ux = m.x / rho;
              const uz = m.z / rho;
              const nx = -ux * invSlopeNorm;
              const ny = funnelSlope * invSlopeNorm;
              const nz = -uz * invSlopeNorm;
              const push = this.MARBLE_R - distToWall;
              m.x += nx * push;
              m.y += ny * push;
              m.z += nz * push;
              const vn = m.vx * nx + m.vy * ny + m.vz * nz;
              if (vn < 0) {
                const restitution = 0.36;
                m.vx -= (1 + restitution) * vn * nx;
                m.vy -= (1 + restitution) * vn * ny;
                m.vz -= (1 + restitution) * vn * nz;
              }
            }
          }

          // Portal Torus Lip collision at y = FUNNEL_BOT_Y (creates thrilling rim teetering!)
          if (m.y < this.FUNNEL_BOT_Y + 0.8 && m.y > this.FUNNEL_BOT_Y - 0.7) {
            const majorR = this.FUNNEL_R_BOT + 0.14;
            const minorR = 0.14;
            const rXZ = Math.hypot(m.x, m.z);
            if (rXZ > 0.001) {
              const ringX = (m.x / rXZ) * majorR;
              const ringZ = (m.z / rXZ) * majorR;
              const dx = m.x - ringX;
              const dy = m.y - this.FUNNEL_BOT_Y;
              const dz = m.z - ringZ;
              const d = Math.hypot(dx, dy, dz);
              const minD = this.MARBLE_R + minorR;
              if (d < minD && d > 1e-5) {
                const nx = dx / d, ny = dy / d, nz = dz / d;
                const overlap = minD - d;
                m.x += nx * overlap;
                m.y += ny * overlap;
                m.z += nz * overlap;
                const vn = m.vx * nx + m.vy * ny + m.vz * nz;
                if (vn < 0) {
                  m.vx -= 1.38 * vn * nx;
                  m.vy -= 1.38 * vn * ny;
                  m.vz -= 1.38 * vn * nz;
                }
              }
            }
          }

          // ---- Peg Collisions (Tower + Orbiting Funnel Bumpers) ----
          if (m.y < 7.2 && m.y > -4.5) {
            for (let pIdx = 0; pIdx < this.pegs.length; pIdx++) {
              const p = this.pegs[pIdx];
              const dy = m.y - p.y;
              if (Math.abs(dy) > 1.0) continue;
              const dx = m.x - p.x;
              const dz = m.z - p.z;
              const distSq = dx * dx + dy * dy + dz * dz;
              const minD = this.MARBLE_R + p.r;
              if (distSq < minD * minD && distSq > 1e-6) {
                const dist = Math.sqrt(distSq);
                let nx = dx / dist, ny = dy / dist, nz = dz / dist;
                // Anti-balance kick if directly on top of a peg
                if (Math.hypot(nx, nz) < 0.18) {
                  const ka = secureRandom() * Math.PI * 2;
                  nx += Math.cos(ka) * 0.48;
                  nz += Math.sin(ka) * 0.48;
                  const nLen = Math.hypot(nx, ny, nz);
                  nx /= nLen; ny /= nLen; nz /= nLen;
                }
                const overlap = minD - dist;
                m.x += nx * overlap;
                m.y += ny * overlap;
                m.z += nz * overlap;

                // Include peg tangential velocity for orbiting bumpers
                const pOmega = (p.orbitSpeed || 0) * preset.rotorScale;
                const pVx = -p.z * pOmega;
                const pVz = p.x * pOmega;
                const vn = (m.vx - pVx) * nx + m.vy * ny + (m.vz - pVz) * nz;
                if (vn < 0) {
                  const impact = -vn;
                  m.vx -= 1.78 * vn * nx;
                  m.vy -= 1.78 * vn * ny;
                  m.vz -= 1.78 * vn * nz;
                  if (ny > 0.35) {
                    m.vy = Math.max(m.vy, 1.85);
                  }
                  if (impact > 1.6) {
                    p.flash = 1.0;
                    p.pulse = 1.0;
                    if (step === 0) {
                      this._spawnBurst(p.x + nx * p.r, p.y + ny * p.r, p.z + nz * p.r, m.rgb, 5, 4.4);
                      if (this.audio) {
                        const depthRatio = Math.max(0, Math.min(1, (7.0 - p.y) / 12.0));
                        this.audio.playPegHit(impact / 9, depthRatio);
                      }
                    }
                  }
                }
              }
            }
          }

          // ---- Multi-Blade Spinning Sweeper Rotor Collisions ----
          for (let rIdx = 0; rIdx < this.rotors.length; rIdx++) {
            const rot = this.rotors[rIdx];
            const dy = m.y - rot.y;
            if (Math.abs(dy) > this.MARBLE_R + rot.radius + 0.2) continue;

            const omega = rot.speed * preset.rotorScale;
            const bladeCount = rot.blades || 1;
            const angleStep = Math.PI / bladeCount;

            for (let b = 0; b < bladeCount; b++) {
              const bladeAngle = rot.angle + b * angleStep;
              const dirX = Math.cos(bladeAngle);
              const dirZ = Math.sin(bladeAngle);
              const proj = Math.max(-rot.halfLen, Math.min(rot.halfLen, m.x * dirX + m.z * dirZ));
              const cx = dirX * proj;
              const cz = dirZ * proj;
              const dx = m.x - cx;
              const dz = m.z - cz;
              const distSq = dx * dx + dy * dy + dz * dz;
              const minD = this.MARBLE_R + rot.radius;

              if (distSq < minD * minD && distSq > 1e-6) {
                const dist = Math.sqrt(distSq);
                let nx = dx / dist, ny = dy / dist, nz = dz / dist;
                // Prevent balancing on center hub
                if (Math.hypot(m.x, m.z) < 0.5 && ny > 0.5) {
                  const ka = bladeAngle + 0.7;
                  nx += Math.cos(ka) * 0.55;
                  nz += Math.sin(ka) * 0.55;
                  const nLen = Math.hypot(nx, ny, nz);
                  nx /= nLen; ny /= nLen; nz /= nLen;
                }
                const overlap = minD - dist;
                m.x += nx * overlap;
                m.y += ny * overlap;
                m.z += nz * overlap;

                // Sweeper tangential velocity at contact point
                const barVx = -dirZ * proj * omega;
                const barVz = dirX * proj * omega;
                const rvx = m.vx - barVx;
                const rvy = m.vy;
                const rvz = m.vz - barVz;
                const vn = rvx * nx + rvy * ny + rvz * nz;
                if (vn < 0) {
                  m.vx -= 1.82 * vn * nx;
                  m.vy -= 1.72 * vn * ny;
                  m.vz -= 1.82 * vn * nz;
                  // Dramatic upward hop & chaotic scatter off spinning blades
                  if (ny > 0.25 && rot.lift) {
                    m.vy = Math.max(m.vy, rot.lift * (0.72 + Math.random() * 0.45));
                  }
                  rot.flash = 1.0;
                  if (step === 0 && -vn > 1.8) {
                    this._spawnBurst(cx, rot.y, cz, rot.accent || this.themeColor, 6, 5.4);
                    if (this.audio) {
                      const depthRatio = Math.max(0, Math.min(1, (7.0 - rot.y) / 13.0));
                      this.audio.playPegHit(0.8, depthRatio);
                    }
                  }
                }
              }
            }
          }
        }

        // ---- Marble-to-Marble 3D Collisions ----
        const minPairD = this.MARBLE_R * 2;
        const minPairDSq = minPairD * minPairD;
        for (let i = 0; i < active.length; i++) {
          const a = active[i];
          for (let j = i + 1; j < active.length; j++) {
            const b = active[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dz = b.z - a.z;
            const distSq = dx * dx + dy * dy + dz * dz;
            if (distSq < minPairDSq && distSq > 1e-7) {
              const dist = Math.sqrt(distSq);
              const nx = dx / dist, ny = dy / dist, nz = dz / dist;
              const overlap = (minPairD - dist) * 0.505;
              a.x -= nx * overlap; a.y -= ny * overlap; a.z -= nz * overlap;
              b.x += nx * overlap; b.y += ny * overlap; b.z += nz * overlap;

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const rvz = b.vz - a.vz;
              const vn = rvx * nx + rvy * ny + rvz * nz;
              if (vn < 0) {
                const jImp = -0.84 * vn;
                a.vx -= jImp * nx; a.vy -= jImp * ny; a.vz -= jImp * nz;
                b.vx += jImp * nx; b.vy += jImp * ny; b.vz += jImp * nz;
                if (step === 0 && -vn > 2.6 && this.audio) {
                  this.audio.playMarbleClack(-vn / 10);
                }
              }
            }
          }
        }

        // ---- Check Portal Capture ----
        for (let i = 0; i < active.length; i++) {
          const m = active[i];
          if (m.y <= this.CAPTURE_Y) {
            this._triggerWinner(m);
            return;
          }
        }
      }

      // Hard watchdog guarantee so no draw ever hangs
      if (this.roundElapsed > preset.maxDropSec + 1.8 && active.length > 0) {
        active.sort((a, b) => a.y - b.y);
        active[0].x = 0;
        active[0].z = 0;
        active[0].y = this.CAPTURE_Y - 0.1;
        this._triggerWinner(active[0]);
        return;
      }

      // Spawn glowing comet trails behind leading/fast marbles
      active.forEach((m, idx) => {
        const speed = Math.hypot(m.vx, m.vy, m.vz);
        if ((idx < 5 && speed > 2.5) || speed > 7.5) {
          m.trailTimer += rawDt;
          if (m.trailTimer > 0.032) {
            m.trailTimer = 0;
            this._spawnTrail(m);
          }
        }
      });

      // Notify UI of top-3 contenders
      if (this.callbacks.onContenders && active.length > 0) {
        this.callbacks.onContenders(
          active.slice(0, 3).map((m) => ({
            student: m.student,
            color: m.cssColor,
            progress: Math.max(0, Math.min(100, Math.round(((this.TANK_Y - m.y) / (this.TANK_Y - this.CAPTURE_Y)) * 100)))
          })),
          this.state === "BULLET_TIME"
        );
      }
    }

    _updateCamera(rawDt) {
      const active = this.marbles.filter((m) => m.active);
      let desiredTargetY = 1.6;
      let desiredCamY = 3.2;
      let desiredDist = 21.8;
      let orbitSpeed = 0.18;

      if (this.state === "IDLE" || this.state === "UPDRAFT") {
        desiredTargetY = 2.4;
        desiredCamY = 4.6;
        desiredDist = 22.5;
        orbitSpeed = 0.16;
      } else if (this.state === "DROPPING" && active.length > 0) {
        active.sort((a, b) => a.y - b.y);
        const topN = active.slice(0, Math.min(4, active.length));
        const avgY = topN.reduce((acc, m) => acc + m.y, 0) / topN.length;
        const leadY = active[0].y;
        desiredTargetY = Math.max(-6.8, Math.min(6.5, leadY * 0.65 + avgY * 0.35));
        const funnelRatio = Math.max(0, Math.min(1, (-0.2 - leadY) / 7.2));
        desiredDist = 20.5 - funnelRatio * 7.8;
        desiredCamY = desiredTargetY + 3.0 - funnelRatio * 2.2;
        orbitSpeed = 0.34 + funnelRatio * 0.28;
      } else if (this.state === "BULLET_TIME" && active.length > 0) {
        active.sort((a, b) => a.y - b.y);
        desiredTargetY = Math.max(-7.2, active[0].y - 0.3);
        desiredCamY = desiredTargetY + 1.4;
        desiredDist = 9.4;
        orbitSpeed = 0.72;
      } else if (this.state === "WINNER_SHOWCASE") {
        desiredTargetY = -5.1;
        desiredCamY = -4.2;
        desiredDist = 8.4;
        orbitSpeed = 0.26;
      }

      this.orbitAngle += orbitSpeed * rawDt;
      const totalAngle = this.orbitAngle + this.manualOrbitOffset;

      const wantCamX = Math.sin(totalAngle) * desiredDist;
      const wantCamZ = Math.cos(totalAngle) * desiredDist;
      const smooth = Math.min(1, rawDt * (this.state === "BULLET_TIME" ? 6.5 : 4.2));

      this.camPos[0] += (wantCamX - this.camPos[0]) * smooth;
      this.camPos[1] += (desiredCamY - this.camPos[1]) * smooth;
      this.camPos[2] += (wantCamZ - this.camPos[2]) * smooth;

      this.camTarget[0] += (0 - this.camTarget[0]) * smooth;
      this.camTarget[1] += (desiredTargetY - this.camTarget[1]) * smooth;
      this.camTarget[2] += (0 - this.camTarget[2]) * smooth;

      // Apply impact screen shake
      let sx = 0, sy = 0;
      if (this.cameraShake > 0.001) {
        sx = (Math.random() - 0.5) * this.cameraShake;
        sy = (Math.random() - 0.5) * this.cameraShake;
      }

      const aspect = this.canvas.width / Math.max(1, this.canvas.height);
      Mat4.perspective(this.projMat, (44 * Math.PI) / 180, aspect, 0.2, 120.0);
      Mat4.lookAt(
        this.viewMat,
        [this.camPos[0] + sx, this.camPos[1] + sy, this.camPos[2]],
        [this.camTarget[0], this.camTarget[1], this.camTarget[2]],
        [0, 1, 0]
      );
      Mat4.multiply(this.vpMat, this.projMat, this.viewMat);
    }

    _bindMeshAttribs(mesh, loc) {
      const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
      gl.enableVertexAttribArray(loc.aPos);
      gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
      gl.enableVertexAttribArray(loc.aNorm);
      gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.uvBuf);
      gl.enableVertexAttribArray(loc.aUv);
      gl.vertexAttribPointer(loc.aUv, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);
    }

    _drawArenaPart(mesh, modelMat, color, emissive, alpha, mode) {
      const gl = this.gl;
      const loc = this.arenaLoc;
      this._bindMeshAttribs(mesh, loc);
      gl.uniformMatrix4fv(loc.uModel, false, modelMat);
      gl.uniform3fv(loc.uColor, color);
      gl.uniform3fv(loc.uEmissive, emissive);
      gl.uniform1f(loc.uAlpha, alpha);
      gl.uniform1f(loc.uMode, mode);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }

    _render3D() {
      const gl = this.gl;
      gl.clearColor(0.02, 0.03, 0.07, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // ---- Pass 0: Procedural Animated Studio Background ----
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.disable(gl.BLEND);
      gl.useProgram(this.bgProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bgQuadBuf);
      gl.enableVertexAttribArray(this.bgLoc.aPos);
      gl.vertexAttribPointer(this.bgLoc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(this.bgLoc.uTime, this.time);
      gl.uniform3fv(this.bgLoc.uThemeColor, this.themeColor);
      gl.uniform1f(this.bgLoc.uTension, this.tension);
      gl.uniform2f(this.bgLoc.uResolution, this.canvas.width, this.canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // ---- Pass 1: Opaque Arena Hardware ----
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.useProgram(this.arenaProg);
      gl.uniformMatrix4fv(this.arenaLoc.uVP, false, this.vpMat);
      gl.uniform3fv(this.arenaLoc.uCamPos, this.camPos);
      gl.uniform1f(this.arenaLoc.uTime, this.time);
      gl.uniform1f(this.arenaLoc.uTension, this.tension);

      const tc = this.themeColor;
      const darkMetal = [0.16, 0.21, 0.30];
      const chromeMetal = [0.55, 0.64, 0.78];

      // 6 vertical neon structural rails around tower
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        Mat4.fromTRS(this.tmpMat, Math.cos(a) * (this.TOWER_R + 0.08), 5.6, Math.sin(a) * (this.TOWER_R + 0.08), 0, 0, 0, 1, 1, 1, 1);
        this._drawArenaPart(this.meshes.rail, this.tmpMat, darkMetal, [tc[0] * 0.25, tc[1] * 0.25, tc[2] * 0.25], 1.0, 0);
      }

      // Arena accent rings
      const rings = [
        { mesh: this.meshes.ringTank, y: this.TANK_TOP, glow: 0.45 },
        { mesh: this.meshes.ringTank, y: this.TANK_Y, glow: 0.65 },
        { mesh: this.meshes.ringBig, y: this.FUNNEL_TOP_Y, glow: 0.55 },
        { mesh: this.meshes.ringPortal, y: this.FUNNEL_BOT_Y, glow: 1.05 + this.tension * 0.9 }
      ];
      rings.forEach((rg) => {
        Mat4.fromTRS(this.tmpMat, 0, rg.y, 0, 0, 0, 0, 1, 1, 1, 1);
        this._drawArenaPart(
          rg.mesh,
          this.tmpMat,
          chromeMetal,
          [tc[0] * rg.glow, tc[1] * rg.glow, tc[2] * rg.glow],
          1.0,
          0
        );
      });

      // Hinged Trapdoor Gates at y = TANK_Y
      const gateAngle = this.trapdoorOpen * 1.25;
      [-1, 1].forEach((side) => {
        const pivotX = side * 4.4;
        const c = Math.cos(side * gateAngle);
        const s = Math.sin(side * gateAngle);
        const offsetX = -side * 2.22;
        const gx = pivotX + offsetX * c;
        const gy = this.TANK_Y + offsetX * s;
        Mat4.fromEulerZ(this.tmpMat, gx, gy, 0, side * gateAngle, 1, 1, 1);
        const gGlow = 0.25 + (1 - this.trapdoorOpen) * 0.35;
        this._drawArenaPart(this.meshes.gateLeaf, this.tmpMat, [0.18, 0.26, 0.38], [tc[0] * gGlow, tc[1] * gGlow, tc[2] * gGlow], 1.0, 0);
      });

      // Neon Bumpers / Pegs
      this.pegs.forEach((p) => {
        const s = p.r * (1 + p.pulse * 0.26);
        Mat4.fromTRS(this.tmpMat, p.x, p.y, p.z, 0, 0, 0, 1, s, s, s);
        const f = p.flash;
        const emissive = [
          tc[0] * (0.28 + f * 0.95) + f * 0.55,
          tc[1] * (0.28 + f * 0.95) + f * 0.55,
          tc[2] * (0.28 + f * 0.95) + f * 0.55
        ];
        this._drawArenaPart(this.meshes.pegSphere, this.tmpMat, [0.35, 0.44, 0.58], emissive, 1.0, 0);
      });

      // Multi-Blade Spinning Sweeper Rotors (with glowing end-caps!)
      this.rotors.forEach((r) => {
        const ac = r.accent || tc;
        const rf = 0.28 + r.flash * 0.95;
        const bladeCount = r.blades || 1;
        const angleStep = Math.PI / bladeCount;

        for (let b = 0; b < bladeCount; b++) {
          const bladeAngle = r.angle + b * angleStep;
          Mat4.fromEulerY(this.tmpMat, 0, r.y, 0, -bladeAngle, r.halfLen, 1.05, 1.05);
          this._drawArenaPart(
            this.meshes.rotorBar,
            this.tmpMat,
            [0.36, 0.45, 0.62],
            [ac[0] * rf, ac[1] * rf, ac[2] * rf],
            1.0,
            0
          );

          // Glowing bumper tips at both ends of each rotating blade
          const tipX = Math.cos(bladeAngle) * r.halfLen;
          const tipZ = Math.sin(bladeAngle) * r.halfLen;
          const tipR = r.radius * 1.15;
          [-1, 1].forEach((sgn) => {
            Mat4.fromTRS(this.tmpMat, tipX * sgn, r.y, tipZ * sgn, 0, 0, 0, 1, tipR, tipR, tipR);
            this._drawArenaPart(
              this.meshes.pegSphere,
              this.tmpMat,
              chromeMetal,
              [ac[0] * (0.65 + r.flash), ac[1] * (0.65 + r.flash), ac[2] * (0.65 + r.flash)],
              1.0,
              0
            );
          });
        }

        const hubScale = r.y < -4.0 ? 0.72 : 1.0;
        Mat4.fromTRS(this.tmpMat, 0, r.y, 0, 0, 0, 0, 1, hubScale, hubScale, hubScale);
        this._drawArenaPart(this.meshes.rotorHub, this.tmpMat, chromeMetal, [ac[0] * 0.45, ac[1] * 0.45, ac[2] * 0.45], 1.0, 0);
      });

      // ---- Pass 1B: Opaque Glossy 3D Marbles ----
      gl.useProgram(this.marbleProg);
      gl.uniformMatrix4fv(this.marbleLoc.uVP, false, this.vpMat);
      gl.uniform3fv(this.marbleLoc.uCamPos, this.camPos);
      gl.uniform3fv(this.marbleLoc.uGateLightColor, this.themeColor);
      gl.uniform1f(this.marbleLoc.uGateLightIntensity, 2.8 + this.tension * 3.8);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(this.marbleLoc.uTex, 0);
      this._bindMeshAttribs(this.meshes.sphere, this.marbleLoc);

      for (let i = 0; i < this.marbles.length; i++) {
        const m = this.marbles[i];
        if (!m.active) continue;
        const scale = (m === this.winnerMarble && this.state === "WINNER_SHOWCASE")
          ? this.MARBLE_R * 2.05
          : this.MARBLE_R;
        Mat4.fromTRS(this.tmpMat, m.x, m.y, m.z, m.qx, m.qy, m.qz, m.qw, scale, scale, scale);
        gl.uniformMatrix4fv(this.marbleLoc.uModel, false, this.tmpMat);
        gl.uniform1f(this.marbleLoc.uHighlight, m.highlight);
        gl.uniform1f(this.marbleLoc.uDim, m.dim);
        gl.bindTexture(gl.TEXTURE_2D, m.texture);
        gl.drawElements(gl.TRIANGLES, this.meshes.sphere.count, gl.UNSIGNED_SHORT, 0);
      }

      // ---- Pass 2: Translucent Glass Walls, Vortex Portal & Shockwaves ----
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.useProgram(this.arenaProg);
      gl.uniformMatrix4fv(this.arenaLoc.uVP, false, this.vpMat);
      gl.uniform3fv(this.arenaLoc.uCamPos, this.camPos);
      gl.uniform1f(this.arenaLoc.uTime, this.time);
      gl.uniform1f(this.arenaLoc.uTension, this.tension);

      // Swirling Exit Vortex Disc
      Mat4.fromTRS(this.tmpMat, 0, this.FUNNEL_BOT_Y - 0.04, 0, 0, 0, 0, 1, 1, 1, 1);
      this._drawArenaPart(this.meshes.vortexDisc, this.tmpMat, [0.1, 0.14, 0.25], tc, 0.92, 2);

      // Translucent Glass Funnel
      const funnelMidY = (this.FUNNEL_TOP_Y + this.FUNNEL_BOT_Y) * 0.5;
      Mat4.fromTRS(this.tmpMat, 0, funnelMidY, 0, 0, 0, 0, 1, 1, 1, 1);
      this._drawArenaPart(this.meshes.funnelWall, this.tmpMat, [0.12, 0.20, 0.34], tc, 0.12 + this.tension * 0.08, 1);

      // Translucent Drop Tower Glass Cylinder
      Mat4.fromTRS(this.tmpMat, 0, 3.8, 0, 0, 0, 0, 1, 1, 1, 1);
      this._drawArenaPart(this.meshes.towerWall, this.tmpMat, [0.10, 0.16, 0.28], tc, 0.06, 1);

      // Translucent Holding Tank Glass Cylinder
      Mat4.fromTRS(this.tmpMat, 0, 9.7, 0, 0, 0, 0, 1, 1, 1, 1);
      this._drawArenaPart(this.meshes.tankWall, this.tmpMat, [0.15, 0.24, 0.38], tc, 0.09, 1);

      // Additive Shockwave Rings
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      this.shockwaves.forEach((sw) => {
        Mat4.fromTRS(this.tmpMat, sw.x, sw.y, sw.z, 0, 0, 0, 1, sw.scale, 1, sw.scale);
        this._drawArenaPart(this.meshes.ringShock, this.tmpMat, sw.color, sw.color, Math.max(0, sw.alpha), 0);
      });

      // ---- Pass 3: Additive Energy Particles & Dust ----
      const totalPts = Math.min(this.maxParticles, this.particles.length + this.ambientDust.length);
      if (totalPts > 0) {
        let idx = 0;
        for (let i = 0; i < this.ambientDust.length && idx < this.maxParticles; i++, idx++) {
          const d = this.ambientDust[i];
          const twinkle = 0.22 + 0.22 * Math.sin(this.time * 2.2 + d.phase);
          this.pPosData[idx * 3] = d.x;
          this.pPosData[idx * 3 + 1] = d.y;
          this.pPosData[idx * 3 + 2] = d.z;
          this.pColData[idx * 4] = tc[0] * 0.8 + 0.2;
          this.pColData[idx * 4 + 1] = tc[1] * 0.8 + 0.2;
          this.pColData[idx * 4 + 2] = tc[2] * 0.8 + 0.2;
          this.pColData[idx * 4 + 3] = twinkle;
          this.pSizeData[idx] = d.size;
        }
        for (let i = 0; i < this.particles.length && idx < this.maxParticles; i++, idx++) {
          const p = this.particles[i];
          const alpha = Math.max(0, p.life / p.maxLife);
          this.pPosData[idx * 3] = p.x;
          this.pPosData[idx * 3 + 1] = p.y;
          this.pPosData[idx * 3 + 2] = p.z;
          this.pColData[idx * 4] = p.r;
          this.pColData[idx * 4 + 1] = p.g;
          this.pColData[idx * 4 + 2] = p.b;
          this.pColData[idx * 4 + 3] = alpha * 0.9;
          this.pSizeData[idx] = p.size * (0.4 + 0.6 * alpha);
        }

        gl.useProgram(this.particleProg);
        gl.uniformMatrix4fv(this.particleLoc.uVP, false, this.vpMat);
        gl.uniform1f(this.particleLoc.uPixelScale, this.canvas.height * 0.045);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.pPosBuf);
        gl.bufferData(gl.ARRAY_BUFFER, this.pPosData.subarray(0, idx * 3), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(this.particleLoc.aPos);
        gl.vertexAttribPointer(this.particleLoc.aPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.pColBuf);
        gl.bufferData(gl.ARRAY_BUFFER, this.pColData.subarray(0, idx * 4), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(this.particleLoc.aColor);
        gl.vertexAttribPointer(this.particleLoc.aColor, 4, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.pSizeBuf);
        gl.bufferData(gl.ARRAY_BUFFER, this.pSizeData.subarray(0, idx), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(this.particleLoc.aSize);
        gl.vertexAttribPointer(this.particleLoc.aSize, 1, gl.FLOAT, false, 0, 0);

        gl.drawArrays(gl.POINTS, 0, idx);
      }

      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

    _render2DOverlay() {
      if (!this.overlayCtx) return;
      const ctx = this.overlayCtx;
      const w = this.overlay.width;
      const h = this.overlay.height;
      const dpr = this.dpr || 1;
      ctx.clearRect(0, 0, w, h);

      // Subtle bullet-time speed vignette & scan reticle
      if (this.state === "BULLET_TIME") {
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.25, w * 0.5, h * 0.5, h * 0.72);
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, this.themeDay === "day1" ? "rgba(220, 38, 38, 0.24)" : "rgba(13, 148, 136, 0.22)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      const active = this.marbles.filter((m) => m.active);
      if (active.length === 0) return;

      // Project floating broadcast nameplates for top contenders during drop & bullet time
      if (this.state === "DROPPING" || this.state === "BULLET_TIME") {
        active.sort((a, b) => a.y - b.y);
        const count = this.state === "BULLET_TIME" ? Math.min(4, active.length) : Math.min(5, active.length);
        const placedBoxes = [];

        for (let i = 0; i < count; i++) {
          const m = active[i];
          const pt = Mat4.project(m.x, m.y + 0.65, m.z, this.vpMat, w, h);
          if (!pt.visible) continue;

          const isLeader = i === 0;
          const fontSize = Math.round((isLeader ? 14 : 12) * dpr);
          ctx.font = `700 ${fontSize}px "Pretendard", "Apple SD Gothic Neo", sans-serif`;
          const label = isLeader
            ? `⚡ ${m.student.name} (${String(m.student.id).slice(-4)})`
            : `${m.student.name}`;

          const textW = ctx.measureText(label).width;
          const padX = 9 * dpr;
          const boxW = textW + padX * 2;
          const boxH = (isLeader ? 26 : 22) * dpr;

          let bx = pt.x - boxW * 0.5;
          let by = pt.y - boxH - 8 * dpr;

          // Simple vertical de-overlap so badges stay crisp and readable
          for (let k = 0; k < placedBoxes.length; k++) {
            const pb = placedBoxes[k];
            if (Math.abs(bx - pb.x) < (boxW + pb.w) * 0.48 && Math.abs(by - pb.y) < boxH + 4 * dpr) {
              by = pb.y - boxH - 5 * dpr;
            }
          }
          bx = Math.max(12 * dpr, Math.min(w - boxW - 12 * dpr, bx));
          by = Math.max(80 * dpr, Math.min(h - boxH - 90 * dpr, by));
          placedBoxes.push({ x: bx, y: by, w: boxW, h: boxH });

          // Leader line to marble
          ctx.strokeStyle = isLeader ? m.cssColor : "rgba(255,255,255,0.45)";
          ctx.lineWidth = (isLeader ? 2 : 1.2) * dpr;
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y + 4 * dpr);
          ctx.lineTo(bx + boxW * 0.5, by + boxH);
          ctx.stroke();

          // Rounded pill
          const r = 7 * dpr;
          ctx.fillStyle = isLeader ? "rgba(15, 23, 42, 0.90)" : "rgba(15, 23, 42, 0.72)";
          ctx.beginPath();
          ctx.roundRect(bx, by, boxW, boxH, r);
          ctx.fill();

          ctx.strokeStyle = isLeader ? m.cssColor : "rgba(148, 163, 184, 0.45)";
          ctx.lineWidth = (isLeader ? 2 : 1) * dpr;
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, bx + boxW * 0.5, by + boxH * 0.52);
        }
      }
    }

    _loop(now) {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - this._lastFrame) / 1000));
      this._lastFrame = now;
      this.time += rawDt;

      this.resize();
      this._stepPhysics(rawDt);
      this._updateCamera(rawDt);
      this._render3D();
      this._render2DOverlay();

      this._rafId = requestAnimationFrame(this._loop);
    }

    destroy() {
      if (this._rafId) cancelAnimationFrame(this._rafId);
    }
  }

  global.MarbleArenaEngine = MarbleArenaEngine;
})(window);
