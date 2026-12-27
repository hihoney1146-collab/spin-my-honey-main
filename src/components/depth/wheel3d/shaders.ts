/** Shared vertex stage: places the wheel at a pixel position with its own centered perspective. */
export const VERTEX = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
uniform mat4 uModel;
uniform mat4 uLight;
uniform vec4 uPlace; // x scale, y scale, x offset, y offset (clip space)
uniform vec4 uFace;  // cos, sin of this part's own turn on the wheel; or w = 2 and a fixed point in xy
out vec3 vPos;
out vec3 vNormal;
out vec4 vShadow;
out vec2 vFace;
void main() {
  vec4 p = uModel * vec4(aPos, 1.0);
  vPos = p.xyz;
  vNormal = mat3(uModel) * aNormal;
  vShadow = uLight * p;
  vec2 turned = vec2(aPos.x * uFace.x - aPos.y * uFace.y, aPos.x * uFace.y + aPos.y * uFace.x);
  // Backs are plain: they take the color near the rim, so names never show mirrored.
  if (aNormal.z < -0.5) turned = normalize(turned) * 0.97;
  vFace = uFace.w > 1.0 ? uFace.xy : turned;
  float w = 1.0 - p.z / 5.0;
  gl_Position = vec4(p.xy * uPlace.xy + uPlace.zw * w, -0.28 * p.z + 0.68, w);
}`;

/**
 * The real wheel's own picture, lit: straight on it keeps its exact colors, tilted it picks up a clear
 * coat. Sides and edges take the color of the picture right beside them.
 */
export const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vPos;
in vec3 vNormal;
in vec4 vShadow;
in vec2 vFace;
uniform float uGloss;
uniform sampler2DShadow uShadowMap;
uniform sampler2D uPicture;
uniform vec4 uCell;       // which part of the picture holds this wheel: offset, size
uniform float uBlank;     // 1 = this slice has no name yet
uniform vec3 uBlankColor;
uniform float uSolid;     // below 1 the part fades out
uniform float uShadowed;  // 0 = no shadow map was drawn for this part
out vec4 outColor;

float shadow(float slope) {
  vec3 p = vShadow.xyz * 0.5 + 0.5;
  if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) return 1.0;
  float sum = 0.0;
  for (int x = -1; x <= 1; x++)
    for (int y = -1; y <= 1; y++)
      sum += texture(uShadowMap, vec3(p.xy + vec2(x, y) * 1.6 / 1024.0, p.z - 0.0022 - 0.004 * slope));
  return sum / 9.0;
}

vec3 studio(vec3 r) {
  vec3 c = mix(vec3(0.10, 0.12, 0.20), vec3(0.52, 0.58, 0.72), smoothstep(-0.6, 0.9, r.y));
  float box = smoothstep(0.34, 0.24, abs(r.x + 0.32)) * smoothstep(0.30, 0.42, r.y) * smoothstep(0.96, 0.86, r.y);
  float strip = smoothstep(0.10, 0.04, abs(r.x - 0.72)) * smoothstep(-0.5, -0.2, r.y) * smoothstep(0.7, 0.4, r.y);
  return c + vec3(0.8, 0.77, 0.74) * box + vec3(0.7, 0.8, 1.0) * strip;
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vec3(0.0, 0.0, 5.0) - vPos);
  if (dot(n, v) < 0.0) n = -n;
  vec3 l = normalize(vec3(-0.42, 0.72, 0.78));
  float ndl = max(dot(n, l), 0.0);
  float lit = ndl * (uShadowed > 0.5 ? shadow(1.0 - ndl) : 1.0);
  float sky = 0.5 + 0.5 * n.y;
  // In the canvas, the wheel's radius is 232 of 480 units. Stop just inside its thin outline.
  float r = length(vFace);
  vec2 at = vFace * min(1.0, 0.986 / max(r, 0.0001));
  vec3 paint = texture(uPicture, uCell.xy + uCell.zw * (vec2(0.5) + vec2(at.x, -at.y) * (232.0 / 480.0))).rgb;
  paint = mix(paint, uBlankColor, uBlank);
  vec3 diffuse = paint * (mix(vec3(0.34, 0.34, 0.42), vec3(0.62, 0.62, 0.66), sky) + vec3(0.80, 0.78, 0.74) * lit);
  vec3 h = normalize(l + v);
  float fresnel = 0.035 + 0.965 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  float facing = max(dot(n, h), 0.0);
  // A tight highlight on the edges, and a wide soft one that sweeps across the face as it tilts.
  float glint = (pow(facing, 420.0) * 0.16 + pow(facing, 60.0) * 0.03) * lit;
  vec3 c = diffuse + studio(reflect(-v, n)) * fresnel * uGloss + vec3(glint) * uGloss;
  c = c / (1.0 + max(c - 0.9, 0.0) * 0.8);
  outColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0) * uSolid;
}`;

/** The light a wheel throws on what is behind it: its own colors, blurred. On light pages, a soft shadow. */
export const HALO_VERTEX = `#version 300 es
uniform mat4 uModel;
uniform vec4 uPlace;
out vec2 vSpot;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  vSpot = corner * 1.5;
  vec4 p = uModel * vec4(vSpot, -0.2, 1.0);
  float w = 1.0 - p.z / 5.0;
  gl_Position = vec4(p.xy * uPlace.xy + uPlace.zw * w, 0.9 * w, w);
}`;

export const HALO_FRAGMENT = `#version 300 es
precision mediump float;
in vec2 vSpot;
uniform sampler2D uPicture;
uniform float uGlow;    // 1 = colored light, 0 = shadow
uniform float uAmount;
out vec4 outColor;
void main() {
  float r = length(vSpot);
  float a = 1.0 - smoothstep(0.8, 1.48, r);
  a = a * a * uAmount;
  vec2 at = vSpot / max(r, 0.001) * min(r, 0.68);
  vec3 c = pow(textureLod(uPicture, vec2(0.5) + vec2(at.x, -at.y) * (232.0 / 480.0), 6.0).rgb, vec3(1.0 / 2.2));
  // Light only ever brightens the page; a shadow covers it.
  outColor = mix(vec4(0.05, 0.07, 0.16, 1.0), vec4(c, max(c.r, max(c.g, c.b))), uGlow) * a;
}`;

export const SHADOW_VERTEX = `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uModel;
uniform mat4 uLight;
void main() { gl_Position = uLight * uModel * vec4(aPos, 1.0); }`;

export const SHADOW_FRAGMENT = `#version 300 es
precision mediump float;
void main() {}`;
