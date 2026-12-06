/**
 * ThinkingOrb 的零依赖 WebGL 液态丝绸球面着色器：
 * 在球面 3D 坐标上执行双层域扭曲 FBM 云雾流体演算，叠加次表面透光、菲涅尔玻璃边缘与柔和环境辉光。
 */
import type { OrbFluidConfig } from "./thinking-orb-config.js";

const VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uLight;
uniform float uWarp;
uniform float uScale;
uniform float uPulseFreq;
uniform float uPulseAmp;
uniform float uRimGlow;
uniform float uDark;
uniform vec2 uPointer;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = hash(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash(i + vec3(1.0, 1.0, 1.0));
  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);
  return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.52;
  mat3 rot = mat3(
    0.80,  0.60,  0.00,
   -0.60,  0.80,  0.00,
    0.00,  0.00,  1.00
  );
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec3(1.7, 9.2, 4.3);
    a *= 0.5;
  }
  return v;
}

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

void main() {
  float breath = 1.0 + sin(uTime * uPulseFreq * 2.2) * uPulseAmp;
  float orbRadius = 0.84 * breath;
  vec2 p = vUv / orbRadius;
  float r = length(p);

  // 球体外侧柔和环境弥散辉光（与浅色/深色背景自然衔接）
  float aura = exp(-max(r - 0.92, 0.0) * 5.2) * (uDark > 0.5 ? 0.34 : 0.22) * uRimGlow;
  vec3 auraCol = mix(uMid, uLight, 0.35);

  float edgeMask = 1.0 - smoothstep(0.975, 1.006, r);
  if (edgeMask <= 0.001) {
    gl_FragColor = vec4(auraCol * aura, aura);
    return;
  }

  // 真实球面法线与折射曲面映射
  float z = sqrt(max(0.0, 1.0 - min(r * r, 1.0)));
  vec3 nrm = normalize(vec3(p, z));
  vec2 refractUv = p / (0.62 + 0.38 * z);
  vec3 sp = vec3(refractUv, z * 0.85);
  sp.xy = rot2(uTime * 0.22 + r * 0.38) * sp.xy;
  sp.xz = rot2(uTime * 0.16 + uPointer.x * 0.35) * sp.xz;
  sp.yz = rot2(uPointer.y * 0.3) * sp.yz;

  // 双层域扭曲液态丝绸云雾流场
  vec3 sc = sp * uScale;
  vec3 q = vec3(
    fbm(sc + vec3(uTime * 0.24, -uTime * 0.18, 0.0)),
    fbm(sc + vec3(-uTime * 0.2, uTime * 0.22, 3.1)),
    fbm(sc + vec3(uTime * 0.15, 2.4, -uTime * 0.25))
  );
  float flow = fbm(sc + (q - 0.5) * (2.2 * uWarp) + vec3(0.0, uTime * 0.18, -uTime * 0.14));
  float ridge = smoothstep(0.28, 0.82, flow);
  float silk = smoothstep(0.52, 0.92, fbm(sc * 1.15 + q * 1.8 - vec3(uTime * 0.18)));

  // 球体顶部柔光 + 底部大气纵深混合
  float skyBias = clamp(nrm.y * 0.34 + 0.56 - nrm.x * 0.14, 0.0, 1.0);
  vec3 col = mix(uDeep, uMid, smoothstep(0.14, 0.78, ridge * 0.76 + skyBias * 0.36));
  col = mix(col, uLight, smoothstep(0.42, 0.94, silk * 0.82 + skyBias * 0.28));

  // 次表面中心柔光与底部柔和曲面暗部
  float coreBloom = pow(max(z, 0.0), 1.65) * 0.16;
  col += uLight * coreBloom * (0.5 + 0.5 * ridge);
  float bottomShade = smoothstep(-0.1, -0.88, nrm.y) * (uDark > 0.5 ? 0.22 : 0.14);
  col = mix(col, uDeep * 0.72, bottomShade);

  // 柔和光学玻璃顶光与菲涅尔边缘高光
  vec3 lightDir = normalize(vec3(-0.42 + uPointer.x * 0.25, 0.56 - uPointer.y * 0.25, 0.72));
  float spec = pow(max(dot(nrm, lightDir), 0.0), 10.0) * 0.28;
  float fresnel = pow(1.0 - z, 2.7) * uRimGlow;
  col += uLight * spec;
  col = mix(col, mix(uLight, vec3(1.0), 0.55), fresnel * 0.52);

  // 合成预乘透明输出，边缘平滑抗锯齿
  vec3 finalCol = mix(auraCol * aura, col, edgeMask);
  float finalAlpha = max(edgeMask, aura);
  gl_FragColor = vec4(finalCol, finalAlpha);
}
`;

export interface OrbWebGlUniforms {
  uTime: WebGLUniformLocation | null;
  uDeep: WebGLUniformLocation | null;
  uMid: WebGLUniformLocation | null;
  uLight: WebGLUniformLocation | null;
  uWarp: WebGLUniformLocation | null;
  uScale: WebGLUniformLocation | null;
  uPulseFreq: WebGLUniformLocation | null;
  uPulseAmp: WebGLUniformLocation | null;
  uRimGlow: WebGLUniformLocation | null;
  uDark: WebGLUniformLocation | null;
  uPointer: WebGLUniformLocation | null;
}

export interface OrbWebGlEngine {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  uniforms: OrbWebGlUniforms;
}

const compileShader = (
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
};

const createShaderProgram = (gl: WebGLRenderingContext): WebGLProgram | null => {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
};

const readUniforms = (gl: WebGLRenderingContext, program: WebGLProgram): OrbWebGlUniforms => ({
  uTime: gl.getUniformLocation(program, "uTime"),
  uDeep: gl.getUniformLocation(program, "uDeep"),
  uMid: gl.getUniformLocation(program, "uMid"),
  uLight: gl.getUniformLocation(program, "uLight"),
  uWarp: gl.getUniformLocation(program, "uWarp"),
  uScale: gl.getUniformLocation(program, "uScale"),
  uPulseFreq: gl.getUniformLocation(program, "uPulseFreq"),
  uPulseAmp: gl.getUniformLocation(program, "uPulseAmp"),
  uRimGlow: gl.getUniformLocation(program, "uRimGlow"),
  uDark: gl.getUniformLocation(program, "uDark"),
  uPointer: gl.getUniformLocation(program, "uPointer"),
});

export const createOrbWebGlEngine = (canvas: HTMLCanvasElement): OrbWebGlEngine | null => {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: "default",
  });
  if (!gl) return null;
  const program = createShaderProgram(gl);
  const buffer = gl.createBuffer();
  if (!program || !buffer) {
    if (program) gl.deleteProgram(program);
    return null;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);
  return { gl, program, buffer, uniforms: readUniforms(gl, program) };
};

export const renderOrbWebGlFrame = (
  engine: OrbWebGlEngine,
  opts: {
    cfg: OrbFluidConfig;
    time: number;
    isDark: boolean;
    pointer: { x: number; y: number };
  },
) => {
  const { gl, uniforms } = engine;
  const { cfg, time, isDark, pointer } = opts;
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(uniforms.uTime, time);
  gl.uniform3fv(uniforms.uDeep, cfg.deepRgb);
  gl.uniform3fv(uniforms.uMid, cfg.midRgb);
  gl.uniform3fv(uniforms.uLight, cfg.lightRgb);
  gl.uniform1f(uniforms.uWarp, cfg.warp);
  gl.uniform1f(uniforms.uScale, cfg.scale);
  gl.uniform1f(uniforms.uPulseFreq, cfg.pulseFreq);
  gl.uniform1f(uniforms.uPulseAmp, cfg.pulseAmp);
  gl.uniform1f(uniforms.uRimGlow, cfg.rimGlow);
  gl.uniform1f(uniforms.uDark, isDark ? 1 : 0);
  gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
};

export const disposeOrbWebGlEngine = (engine: OrbWebGlEngine) => {
  engine.gl.deleteBuffer(engine.buffer);
  engine.gl.deleteProgram(engine.program);
};
