// A clear dome umbrella: real light transmission, ribs, and drops that bend what is behind them.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { NOISE } from "./glsl.js";
import { LOOP } from "./walk.js";

const RIBS = 8, RADIUS = 0.6, RISE = 0.4, TOP = 0.9;
const TAU = Math.PI * 2;

// Height of the dome above the grip. Film sags a little between the ribs.
function dome(s, angle) {
  const between = Math.abs(Math.sin((angle * RIBS) / 2));
  const r = RADIUS * Math.sin(s * 1.3) / Math.sin(1.3) * (1 - 0.045 * between * s * s);
  const y = TOP - RISE * (1 - Math.cos(s * 1.3)) / (1 - Math.cos(1.3)) - 0.012 * between * s;
  return new THREE.Vector3(r * Math.cos(angle), y, r * Math.sin(angle));
}

export function createUmbrella(parent, lights) {
  const rings = 40, around = RIBS * 16, position = [], index = [];
  for (let i = 0; i <= rings; i++)
    for (let j = 0; j <= around; j++) {
      position.push(...dome(i / rings, (j / around) * TAU).toArray());
      if (i < rings && j < around) { const a = i * (around + 1) + j, b = a + around + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
    }
  const film = new THREE.BufferGeometry();
  film.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  film.setIndex(index);
  film.computeVertexNormals();

  const settings = { drops: { value: 1 }, clock: { value: 0 } };
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xf4fbff, transmission: 1, roughness: 0.1, depthWrite: false, ior: 1.33, thickness: 0.004, specularIntensity: 1, side: THREE.DoubleSide, transparent: true,
  });
  glass.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, settings);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vDome; varying vec3 vDomeNormal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvDome = position; vDomeNormal = normal;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vDome; varying vec3 vDomeNormal; uniform float drops, clock; uniform mat3 normalMatrix;
        ${NOISE}
        // Slope in xy and coverage in z for round drops scattered over a grid.
        vec3 beads(vec2 p, float scale, float fill, float seed) {
          vec2 q = p * scale, cell = floor(q); vec3 sum = vec3(0.0);
          float pick = hash1(cell + seed), size = 0.1 + 0.34 * pick * pick;
          vec2 to = (q - cell - 0.5 - (vec2(hash1(cell + seed + 4.0), hash1(cell + seed + 9.0)) - 0.5) * (0.9 - size * 1.6)) / size;
          float d = length(to);
          if (d < 1.0 && hash1(cell + seed + 15.0) < fill) sum = vec3(to * d, smoothstep(1.0, 0.82, d));
          return sum;
        }
        // Heavier drops run down the dome and leave a short trail.
        vec3 runners(vec3 at) {
          float turn = atan(at.z, at.x) / 6.28318 * 44.0, lane = floor(turn), r = length(at.xz);
          float path = r * 7.0 - clock * (6.0 + floor(hash1(vec2(lane, 2.0)) * 6.0)) * 2.0 + hash1(vec2(lane, 7.0)) * 9.0, along = fract(path);
          float x = (fract(turn) - 0.5 + 0.18 * sin(r * 60.0 + lane)) * r * 6.28318 / 44.0, on = step(0.45, hash1(vec2(lane, 21.0)));
          vec2 head = vec2(x / 0.0065, (along - 0.9) / 0.075); float d = length(head);
          float trail = smoothstep(0.0028, 0.0, abs(x)) * smoothstep(0.15, 0.88, along) * step(along, 0.9) * 0.5;
          vec2 away = normalize(at.xz + 1e-5);
          vec3 drop = d < 1.0 ? vec3(away * head.y * d + vec2(-away.y, away.x) * head.x * d, smoothstep(1.0, 0.8, d)) : vec3(vec2(-away.y, away.x) * x / 0.0028 * trail, trail);
          return drop * on;
        }
        float dropCover = 0.0;`)
      .replace("#include <normal_fragment_maps>", `
        {
          vec3 water = beads(vDome.xz, 34.0, 0.62, 3.0);
          vec3 more = beads(vDome.xz + 0.31, 62.0, 0.6, 40.0), big = beads(vDome.xz + 0.17, 17.0, 0.22, 71.0), run = runners(vDome);
          if (more.z > water.z) water = more; if (big.z > water.z) water = big; if (run.z > water.z) water = run;
          water *= drops; dropCover = water.z;
          vec3 up = normalize(vDomeNormal), lean = vec3(water.x, 0.0, water.y); lean -= up * dot(lean, up);
          normal = normalize(normal + faceDirection * normalMatrix * lean * 1.15);
        }`)
      .replace("#include <transmission_fragment>", `
        material.thickness = 0.0;
        #include <transmission_fragment>`)
      // Inside a drop the light path is longer, so the view behind it bends much more.
      .replace("material.thickness = 0.0;\n        #include <transmission_fragment>", THREE.ShaderChunk.transmission_fragment.replace("material.thickness = thickness;", "material.thickness = mix(thickness, 0.22, dropCover); material.roughness = mix(material.roughness, 0.03, dropCover);"))
      .replace("#include <opaque_fragment>", `#include <opaque_fragment>
        gl_FragColor.rgb += vec3(0.75, 0.88, 1.0) * 0.035 * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0);
        gl_FragColor.a = 1.0;`);
  };
  lights.light(glass, { isWalker: true });
  const canopy = new THREE.Mesh(film, glass);
  canopy.renderOrder = 3;

  const steel = lights.light(new THREE.MeshStandardMaterial({ color: 0xb9bec4, roughness: 0.28, metalness: 0.9 }), { isWalker: true });
  const dark = lights.light(new THREE.MeshStandardMaterial({ color: 0x17120f, roughness: 0.35 }), { isWalker: true });
  const edge = lights.light(new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: 0.4 }), { isWalker: true });
  const tube = (points, radius, segments = 20, sides = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segments, radius, sides);
  const metal = [new THREE.CylinderGeometry(0.0075, 0.0075, 0.96, 10).translate(0, 0.46, 0), new THREE.ConeGeometry(0.007, 0.06, 8).translate(0, TOP + 0.03, 0), new THREE.CylinderGeometry(0.014, 0.014, 0.04, 12).translate(0, 0.5, 0)];
  for (let i = 0; i < RIBS; i++) {
    const angle = (i / RIBS) * TAU;
    metal.push(tube(Array.from({ length: 12 }, (_, k) => dome(k / 11, angle).add(new THREE.Vector3(0, -0.004, 0))), 0.0026));
    metal.push(tube([new THREE.Vector3(0, 0.51, 0), dome(0.52, angle).lerp(new THREE.Vector3(0, 0.51, 0), 0.5), dome(0.52, angle)], 0.002, 6, 5));
    metal.push(new THREE.SphereGeometry(0.006, 8, 6).translate(...dome(1, angle).toArray()));
  }
  const frame = new THREE.Mesh(mergeGeometries(metal), steel);
  const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: around }, (_, j) => dome(1, (j / around) * TAU)), true), around * 2, 0.0022, 5, true), edge);
  const handle = new THREE.Mesh(tube([[0, 0.07, 0], [0, -0.07, 0], [0.004, -0.12, 0], [0.03, -0.15, 0], [0.058, -0.125, 0], [0.06, -0.095, 0]].map((p) => new THREE.Vector3(...p)), 0.0125, 30, 12), dark);
  const group = new THREE.Group();
  group.add(frame, rim, handle, canopy);
  for (const mesh of [frame, rim, handle]) mesh.castShadow = true;
  parent.add(group);
  return { group, canopy, settings, update(t) { settings.clock.value = (t / LOOP) % 1; }, top: (out) => canopy.localToWorld(out.set(0, TOP - 0.05, 0)) };
}
