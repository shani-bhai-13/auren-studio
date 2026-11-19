export const VERTEX_SHADER = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

/**
 * Raymarched chrome ribbon-torus lit by procedural emerald / lime studio lights.
 * One fullscreen triangle, no geometry or textures, so there is nothing to download.
 */
export const FRAGMENT_SHADER = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uScroll;
uniform float uSteps;
uniform float uTwist;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float map(vec3 p) {
  p.xz *= rot(uTime * 0.22 + uMouse.x * 1.1 + uScroll * 1.4);
  p.yz *= rot(0.75 + uMouse.y * 0.55);
  float a = atan(p.z, p.x);
  vec2 q = vec2(length(p.xz) - 1.0, p.y);
  q *= rot(a * uTwist + uTime * 0.3);
  float d = length(q * vec2(1.0, 1.55)) - 0.27;
  return d * 0.5;
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.0015, -0.0015);
  return normalize(
    e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) +
    e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}

vec3 env(vec3 r) {
  vec3 col = mix(vec3(0.03, 0.045, 0.038), vec3(0.16, 0.22, 0.18), smoothstep(-0.6, 0.9, r.y));
  col += vec3(0.05, 0.62, 0.34) * pow(max(dot(r, normalize(vec3(-0.8, 0.35, 0.5))), 0.0), 7.0) * 1.1;
  col += vec3(0.78, 0.97, 0.42) * pow(max(dot(r, normalize(vec3(0.7, 0.55, 0.45))), 0.0), 28.0) * 2.6;
  col += vec3(0.95, 0.97, 0.92) * pow(max(dot(r, normalize(vec3(0.0, 1.0, -0.2))), 0.0), 40.0) * 1.6;
  col += vec3(0.1, 0.55, 0.38) * smoothstep(0.92, 1.0, sin(r.y * 14.0 + r.x * 3.0)) * 0.35;
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  vec3 ro = vec3(0.0, 0.0, 4.2);
  vec3 rd = normalize(vec3(uv, -0.9));

  float t = 2.4, glow = 0.0, dist = 1.0;
  bool hit = false;
  for (int i = 0; i < 64; i++) {
    if (float(i) > uSteps) break;
    vec3 p = ro + rd * t;
    dist = map(p);
    glow += 0.0065 / (0.05 + dist * dist * 9.0);
    if (dist < 0.0015) { hit = true; break; }
    t += dist;
    if (t > 7.0) break;
  }

  vec3 col = vec3(0.0);
  float alpha = 0.0;
  if (hit) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 r = reflect(rd, n);
    float fres = pow(1.0 - max(dot(-rd, n), 0.0), 3.0);
    col = env(r) * (1.15 + 1.1 * fres);
    col += vec3(0.1, 0.8, 0.45) * fres * 0.5;
    col = pow(col, vec3(0.92));
    alpha = 1.0;
  }
  vec3 glowCol = vec3(0.12, 0.85, 0.5) * glow * 0.12;
  col += glowCol * (1.0 - alpha * 0.6);
  alpha = clamp(max(alpha, dot(glowCol, vec3(0.33))), 0.0, 1.0);
  float vig = smoothstep(0.62, 0.3, length(uv));
  gl_FragColor = vec4(col * vig, alpha * vig);
}
`
