/**
 * Animated Sun surface: fbm noise turbulence over a hot color ramp,
 * brightened well past 1.0 so the bloom pass blows it into a glow.
 */
export const sunVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const sunFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;

  // Hash-based value noise + fbm — cheap and good enough for plasma
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.1;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vUv * 8.0;
    float t = uTime * 0.15;
    // Domain-warped fbm for roiling plasma cells
    float q = fbm(p + vec2(t, -t * 0.7));
    float n = fbm(p + q * 2.5 + vec2(-t * 0.5, t));

    vec3 deep = vec3(0.95, 0.35, 0.05);
    vec3 mid  = vec3(1.0, 0.65, 0.15);
    vec3 hot  = vec3(1.0, 0.95, 0.75);
    vec3 col = mix(deep, mid, smoothstep(0.2, 0.6, n));
    col = mix(col, hot, smoothstep(0.6, 0.95, n));

    // Limb darkening + rim brightening for the corona edge
    float rim = 1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0)));
    col += vec3(1.0, 0.6, 0.2) * pow(rim, 3.0) * 1.5;

    gl_FragColor = vec4(col * 2.2, 1.0); // >1.0 so bloom picks it up
  }
`;
