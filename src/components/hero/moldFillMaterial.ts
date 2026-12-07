import * as THREE from "three";

/**
 * Injection-moulding look for the hero car.
 *
 * Every material on the model is patched so that it only draws where molten
 * material has reached. The "fill field" is mostly height above the floor plus
 * a little distance from the gate, rippled with moving waves, so the cavity
 * fills like a liquid with a sloshing surface. Near the flow front the
 * material glows; behind it it cools to grey polymer, and `uFinish` then
 * cross-fades to the model's own paint, chrome and glass.
 */

export type MoldUniforms = {
  uFill: { value: number };
  uCool: { value: number };
  uFinish: { value: number };
  uTime: { value: number };
  uHeight: { value: number };
  uHalfLen: { value: number };
  uReveal: { value: number };
  uLineAlpha: { value: number };
};

export function createMoldUniforms(): MoldUniforms {
  return {
    uFill: { value: -0.1 },
    uCool: { value: 0 },
    uFinish: { value: 0 },
    uTime: { value: 0 },
    uHeight: { value: 1 },
    uHalfLen: { value: 2 },
    uReveal: { value: 0 },
    uLineAlpha: { value: 1 },
  };
}

/** Shared GLSL: where the liquid has reached. Lower values fill first. */
const FIELD = /* glsl */ `
uniform float uFill;
uniform float uCool;
uniform float uFinish;
uniform float uTime;
uniform float uHeight;
uniform float uHalfLen;
varying vec3 vMoldPos;

float moldField(vec3 p) {
  float h = clamp(p.y / uHeight, 0.0, 1.2);
  float r = length(p.xz) / uHalfLen;
  float t = uTime;
  float wave =
      sin(p.x * 4.0 + t * 2.1) * 0.45
    + sin(p.z * 2.2 - t * 1.5) * 0.35
    + sin((p.x - p.z) * 8.0 + t * 3.2) * 0.2;
  return h * 0.86 + r * 0.12 + wave * 0.03;
}

// The finish wipes along the car instead of cross-fading everywhere at once.
float moldFinishAt(vec3 p) {
  float along = p.z / uHalfLen * 0.5 + 0.5;
  return clamp((uFinish * 1.25 - along) * 6.0, 0.0, 1.0);
}
`;

const MOLTEN = "vec3(0.10, 0.018, 0.004)";
const POLYMER = "vec3(0.33, 0.35, 0.38)";
const HOT = "vec3(1.0, 0.30, 0.04)";

/** Patch a model material in place. Uniform objects are shared, so one update drives every material. */
export function applyMoldFill(material: THREE.MeshStandardMaterial, u: MoldUniforms) {
  material.polygonOffset = true;
  material.polygonOffsetFactor = 1;
  material.polygonOffsetUnits = 1;
  material.side = THREE.DoubleSide;
  material.customProgramCacheKey = () => "mold-fill";

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);

    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMoldPos;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvMoldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;",
      );

    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${FIELD}`)
      .replace(
        "#include <clipping_planes_fragment>",
        /* glsl */ `#include <clipping_planes_fragment>
        float moldDepth = uFill - moldField(vMoldPos);
        if (moldDepth < 0.0) discard;
        float moldHot = 1.0 - smoothstep(0.0, 0.07, moldDepth);
        float moldCool = max(smoothstep(0.02, 0.38, moldDepth), uCool);
        bool moldInside = !gl_FrontFacing;
        float moldDone = moldFinishAt(vMoldPos);`,
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        vec3 moldCol = mix(${MOLTEN}, ${POLYMER}, moldCool);
        if (moldInside) moldCol = mix(${MOLTEN} * 1.6, ${POLYMER} * 0.6, moldCool);
        diffuseColor.rgb = mix(moldCol, diffuseColor.rgb, moldDone);
        diffuseColor.a = mix(1.0, diffuseColor.a, moldDone);`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        /* glsl */ `#include <roughnessmap_fragment>
        roughnessFactor = mix(mix(0.06, 0.42, moldCool), roughnessFactor, moldDone);`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        /* glsl */ `#include <metalnessmap_fragment>
        metalnessFactor = mix(0.0, metalnessFactor, moldDone);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        /* glsl */ `#include <emissivemap_fragment>
        vec3 moldGlow = ${HOT} * (moldHot * moldHot * 1.6 + (1.0 - moldCool) * 0.22);
        // Inside faces seen through the open top read as the liquid surface.
        if (moldInside) moldGlow = ${HOT} * mix(0.9, 0.03, moldCool);
        totalEmissiveRadiance = mix(moldGlow, totalEmissiveRadiance, moldDone);
        // Thin light line riding the finish wipe.
        float moldWipe = 1.0 - smoothstep(0.0, 0.012, abs(moldDone - 0.5) / 6.0);
        totalEmissiveRadiance += vec3(0.75, 0.9, 1.0) * moldWipe * step(0.001, uFinish) * step(uFinish, 0.999) * 0.6;`,
      );
  };
  material.needsUpdate = true;
}

/** Blueprint / mould lines: draw in along the car on load, dim where the cavity is full. */
export function createMoldLineMaterial(u: MoldUniforms, color: string) {
  return new THREE.ShaderMaterial({
    uniforms: { ...u, uColor: { value: new THREE.Color(color) } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec3 vMoldPos;
      void main() {
        vMoldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(vMoldPos, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      ${FIELD}
      uniform float uReveal;
      uniform float uLineAlpha;
      uniform vec3 uColor;
      void main() {
        float along = vMoldPos.z / uHalfLen * 0.5 + 0.5;
        float shown = 1.0 - smoothstep(uReveal - 0.06, uReveal, along);
        float depth = uFill - moldField(vMoldPos);
        float filled = smoothstep(-0.01, 0.03, depth);
        float front = 1.0 - smoothstep(0.0, 0.06, abs(depth));
        vec3 col = mix(uColor, ${HOT}, front * (1.0 - uCool));
        float a = shown * uLineAlpha * mix(0.85, 0.12, filled);
        gl_FragColor = vec4(col * a, a);
      }`,
  });
}
