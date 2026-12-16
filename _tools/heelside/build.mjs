// npm install --ignore-scripts --no-audit --no-fund && node build.mjs
// Run in _tools/heelside. Only static assets go to GitHub Pages.
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('.', import.meta.url));
process.chdir(dir);
const dest = '../../assets/heelside/';
mkdirSync(dest, { recursive: true });
execFileSync('node_modules/.bin/sculta', ['eval', '--strict', '--scene', '--pivot', 'origin',
  '--out', dest + 'rider.glb', 'rider.sculta'], { stdio: 'inherit' });

const exports = `WebGLRenderer, PerspectiveCamera, Group, Scene, Color, Vector3, Quaternion,
 HemisphereLight, DirectionalLight, Mesh, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial,
 MeshStandardMaterial, MeshLambertMaterial, ShaderMaterial, PlaneGeometry, CircleGeometry, SphereGeometry,
 FogExp2, CanvasTexture, RepeatWrapping, SRGBColorSpace, BackSide, DoubleSide, PCFSoftShadowMap`;
const bundle = await build({
  stdin: { contents: `export { ${exports} } from 'three';
    export { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';`, resolveDir: dir },
  format: 'esm', bundle: true, minify: true, legalComments: 'inline',
  banner: { js: '/*!\n' + readFileSync('node_modules/three/LICENSE', 'utf8') + '*/' },
  write: false
});
// GLSL fragments embedded in Three.js can contain trailing tabs and spaces.
writeFileSync(dest + 'three.js', bundle.outputFiles[0].text.replace(/[ \t]+\n/g, '\n'));
