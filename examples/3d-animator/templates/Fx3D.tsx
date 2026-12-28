import {useFrame, useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

/* Shared "wow" helpers for @remotion/three scenes, built only from three.js examples (no extra dependency).
   - <Env/>: studio reflections (RoomEnvironment through PMREM) so metal/glass read as real materials.
   - <Bloom/>: UnrealBloomPass; a priority-1 useFrame takes over rendering, which @remotion/three's advance() drives
     once per video frame, so output stays deterministic. */

export const Env = ({intensity = 0.6}: {intensity?: number}) => {
  const {gl, scene} = useThree();
  const tex = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return t;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = tex;
    scene.environmentIntensity = intensity;
  }, [scene, tex, intensity]);
  return null;
};

export const Bloom = ({strength = 0.9, radius = 0.55, threshold = 0.82}: {strength?: number; radius?: number; threshold?: number}) => {
  const {gl, scene, camera, size} = useThree();
  const composer = useMemo(() => {
    const c = new EffectComposer(gl);
    c.setPixelRatio(gl.getPixelRatio());
    c.setSize(size.width, size.height);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width, size.height), strength, radius, threshold));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, size.width, size.height]);
  const bloom = composer.passes[1] as UnrealBloomPass;
  bloom.strength = strength;
  bloom.radius = radius;
  bloom.threshold = threshold;
  useFrame(() => composer.render(), 1);
  return null;
};
