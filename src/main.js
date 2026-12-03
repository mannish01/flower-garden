import { buildScene } from './scene.js';
import { startRenderer } from './renderer.js';

const canvas = document.getElementById('gl');
const scene = buildScene();
startRenderer(canvas, scene);
