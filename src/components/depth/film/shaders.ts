/**
 * One camera for everything. `uBody` turns and builds an object around its own centre; `uPlace` then puts
 * it on the stage (position, size), so shadows can be worked out in the object's own space.
 */
export const VERTEX = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
uniform mat4 uBody;
uniform mat4 uLight;
uniform vec4 uPlace;
uniform vec2 uLens;
uniform vec4 uFace;  // cos, sin of this part's own turn on the wheel; or w = 2 and a fixed point in xy
out vec3 vPos;
out vec3 vNormal;
out vec4 vShadow;
out vec2 vFace;
void main() {
  vec4 local = uBody * vec4(aPos, 1.0);
  vec3 p = uPlace.xyz + uPlace.w * local.xyz;
  vPos = p;
  vNormal = mat3(uBody) * aNormal;
  vShadow = uLight * local;
  vec2 turned = vec2(aPos.x * uFace.x - aPos.y * uFace.y, aPos.x * uFace.y + aPos.y * uFace.x);
  // Backs are plain: they take the color near the rim, so names never show mirrored.
  if (aNormal.z < -0.5) turned = normalize(turned + vec2(0.0001)) * 0.97;
  vFace = uFace.w > 1.0 ? uFace.xy : turned;
  gl_Position = vec4(p.xy * uLens, -p.z * 1.0005 - 0.1, -p.z);
}`;

/** The real wheel's own picture, lit. Sides and edges take the color of the picture right beside them. */
export const FRAGMENT = `#version 300 es
precision highp float;
precision mediump sampler2DShadow;
in vec3 vPos;
in vec3 vNormal;
in vec4 vShadow;
in vec2 vFace;
uniform sampler2DShadow uShadowMap;
uniform sampler2D uPicture;
uniform vec4 uCell;       // which part of the picture holds this wheel: offset, size
uniform vec4 uPaint;      // a plain color, and how much of it covers the picture
uniform vec4 uFog;        // the color of the page behind, and how far this object has faded into it
uniform float uSolid;
uniform float uShadowed;  // 0 = nothing on this object can throw a shadow on the rest of it
out vec4 outColor;

float shadow(float slope) {
  vec3 p = vShadow.xyz * 0.5 + 0.5;
  if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) return 1.0;
  float z = p.z - 0.0022 - 0.004 * slope;
  const float s = 1.1 / 1024.0;
  return 0.25 * (texture(uShadowMap, vec3(p.xy + vec2(s, s), z)) + texture(uShadowMap, vec3(p.xy + vec2(-s, s), z))
    + texture(uShadowMap, vec3(p.xy + vec2(s, -s), z)) + texture(uShadowMap, vec3(p.xy - vec2(s, s), z)));
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(-vPos);
  if (dot(n, v) < 0.0) n = -n;
  const vec3 l = vec3(-0.3678, 0.6305, 0.6831);
  float ndl = max(dot(n, l), 0.0);
  float lit = uShadowed > 0.5 ? ndl * shadow(1.0 - ndl) : ndl;
  // In the canvas, the wheel's radius is 232 of 480 units. Stop just inside its thin outline.
  float r = length(vFace);
  vec2 at = vFace * min(1.0, 0.986 / max(r, 0.0001));
  vec3 paint = texture(uPicture, uCell.xy + uCell.zw * (vec2(0.5) + vec2(at.x, -at.y) * (232.0 / 480.0))).rgb;
  paint = mix(paint, uPaint.rgb, uPaint.a);
  vec3 c = paint * (mix(vec3(0.34, 0.33, 0.36), vec3(0.58, 0.57, 0.56), 0.5 + 0.5 * n.y) + vec3(0.74, 0.71, 0.66) * lit);
  // A soft box of light overhead, seen in the lacquer.
  vec3 m = reflect(-v, n);
  float box = smoothstep(0.42, 0.22, abs(m.x + 0.25)) * smoothstep(0.28, 0.46, m.y) * smoothstep(0.98, 0.8, m.y);
  float rim = 1.0 - max(dot(n, v), 0.0);
  float fresnel = 0.03 + 0.55 * rim * rim * rim * rim;
  c += vec3(1.0, 0.95, 0.86) * (box * fresnel * 2.2 + fresnel * 0.12);
  c = pow(clamp(c / (1.0 + max(c - 0.9, 0.0) * 0.8), 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(mix(c, uFog.rgb, uFog.a), 1.0) * uSolid;
}`;

/** The soft shadow under a wheel on light pages, or the light it throws on dark ones. */
export const HALO_VERTEX = `#version 300 es
uniform mat4 uBody;
uniform vec4 uPlace;
uniform vec2 uLens;
out vec2 vSpot;
void main() {
  vSpot = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0) * 1.5;
  vec3 p = uPlace.xyz + uPlace.w * (uBody * vec4(vSpot, -0.2, 1.0)).xyz;
  gl_Position = vec4(p.xy * uLens, -p.z * 0.99, -p.z);
}`;

export const HALO_FRAGMENT = `#version 300 es
precision mediump float;
in vec2 vSpot;
uniform sampler2D uPicture;
uniform float uGlow;    // 1 = colored light, 0 = shadow
uniform float uAmount;
uniform vec3 uShade;
out vec4 outColor;
void main() {
  float r = length(vSpot);
  float a = 1.0 - smoothstep(0.8, 1.48, r);
  a = a * a * uAmount;
  if (a < 0.004) discard;
  vec2 at = vSpot / max(r, 0.001) * min(r, 0.68);
  vec3 c = pow(textureLod(uPicture, vec2(0.5) + vec2(at.x, -at.y) * (232.0 / 480.0), 6.0).rgb, vec3(1.0 / 2.2));
  // Light only ever brightens the page; a shadow covers it.
  outColor = mix(vec4(uShade, 1.0), vec4(c, max(c.r, max(c.g, c.b))), uGlow) * a;
}`;

/** The rays behind the tool: a fan of flat triangles, straight in screen space. */
export const RAYS_VERTEX = `#version 300 es
uniform vec4 uCentre;  // centre in clip space, aspect, turn
void main() {
  int corner = gl_VertexID % 3;
  float a = uCentre.w + (float(gl_VertexID / 3) + (corner == 2 ? 0.5 : 0.0)) * 0.5235988;
  vec2 p = corner == 0 ? vec2(0.0) : vec2(cos(a), sin(a)) * 9.0;
  gl_Position = vec4(uCentre.xy + p * vec2(1.0 / uCentre.z, 1.0), 0.999, 1.0);
}`;

export const RAYS_FRAGMENT = `#version 300 es
precision mediump float;
uniform vec4 uColor;
out vec4 outColor;
void main() { outColor = vec4(uColor.rgb, 1.0) * uColor.a; }`;

export const SHADOW_VERTEX = `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uBody;
uniform mat4 uLight;
void main() { gl_Position = uLight * uBody * vec4(aPos, 1.0); }`;

export const SHADOW_FRAGMENT = `#version 300 es
precision mediump float;
void main() {}`;
