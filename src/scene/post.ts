// 仕上げ: 距離に応じたぼかし、光のにじみ、周辺の暗さ、紙のざらつき。
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const vertexShader = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const blur = {
  uniforms: { color: { value: null }, depth: { value: null }, texel: { value: new THREE.Vector2() }, near: { value: 0.1 }, far: { value: 40 }, focus: { value: 4.4 }, back: { value: new THREE.Vector3(1.1, 4.5, 0.25) } },
  vertexShader,
  fragmentShader: `
    uniform sampler2D color, depth; uniform vec2 texel; uniform float near, far, focus; uniform vec3 back; varying vec2 vUv;
    float dist(vec2 uv){ float z = texture2D(depth, uv).x * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
    float radius(float d){
      float r = d < focus ? smoothstep(0.7, 2.2, focus - d) : smoothstep(back.x, back.y, d - focus) * back.z;
      return r * 7.0;
    }
    void main(){
      float here = dist(vUv);
      float r = radius(here);
      vec3 sum = texture2D(color, vUv).rgb; float total = 1.0;
      if (r > 0.3) {
        // 自分のぼけ幅の中を細かく拾う。手前の物(客)の色は背景へにじませない
        for (int i = 1; i < 64; i++) {
          float a = float(i) * 2.39996, k = sqrt(float(i) / 64.0);
          vec2 uv = vUv + vec2(cos(a), sin(a)) * k * r * texel;
          float w = dist(uv) < here - 0.5 ? 0.0 : 1.0;
          sum += texture2D(color, uv).rgb * w; total += w;
        }
      }
      gl_FragColor = vec4(sum / total, 1.0);
    }`,
};

const finish = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vignette: { value: 0.55 } },
  vertexShader,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time, vignette; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      c *= 1.0 - smoothstep(0.35, 0.85, distance(vUv, vec2(0.5, 0.55))) * vignette;
      c += (fract(sin(dot(vUv * 900.0 + floor(time * 8.0), vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.035;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

export function createPost(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1) });
  const composer = new EffectComposer(renderer);
  const blurPass = new ShaderPass(blur, 'unused');
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.4, 0.5, 0.94);
  const finishPass = new ShaderPass(finish);
  composer.addPass(blurPass);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.addPass(finishPass);

  return {
    bloom,
    /** 奥を強くぼかし、周辺を沈める */
    setMood(on: boolean, blurred = true) {
      blurPass.uniforms.back.value.set(...(on ? ([0.6, 2.0, blurred ? 0.34 : 0] as const) : ([1.1, 4.5, 0.25] as const)));
      finishPass.uniforms.vignette.value = on ? 0.7 : 0.55;
    },
    setSize(width: number, height: number, ratio: number) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      composer.setPixelRatio(ratio);
      composer.setSize(width, height);
      target.setSize(Math.round(width * ratio), Math.round(height * ratio));
      blurPass.uniforms.texel.value.set(1 / width, 1 / height);
    },
    render(time: number) {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      blurPass.uniforms.color.value = target.texture;
      blurPass.uniforms.depth.value = target.depthTexture;
      finishPass.uniforms.time.value = time;
      composer.render();
    },
  };
}
