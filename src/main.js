import * as THREE from 'three';
import Lenis from '@studio-freight/lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Smooth Scroll Setup
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Three.js Setup
const canvasContainer = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x05080c, 0.05);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 10;
camera.position.y = 2;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
canvasContainer.appendChild(renderer.domElement);

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const spotLight = new THREE.SpotLight(0x00f2fe, 100);
spotLight.position.set(5, 10, 5);
spotLight.angle = Math.PI / 4;
spotLight.penumbra = 0.5;
scene.add(spotLight);

const spotLight2 = new THREE.SpotLight(0x39ff14, 50);
spotLight2.position.set(-5, 10, -5);
spotLight2.angle = Math.PI / 4;
spotLight2.penumbra = 0.5;
scene.add(spotLight2);

// Solar Panel Creation
const panelGroup = new THREE.Group();

// Panel Surface
const panelGeo = new THREE.BoxGeometry(8, 0.2, 5);
const panelMat = new THREE.MeshPhysicalMaterial({ 
  color: 0x0a192f, 
  metalness: 0.9, 
  roughness: 0.1,
  clearcoat: 1.0,
  clearcoatRoughness: 0.1,
});
const panel = new THREE.Mesh(panelGeo, panelMat);
panelGroup.add(panel);

// Grid Lines (simulating solar cells)
const gridHelper = new THREE.GridHelper(8, 16, 0x00f2fe, 0x00f2fe);
gridHelper.position.y = 0.11;
panelGroup.add(gridHelper);

// Support Structure
const beamGeo = new THREE.CylinderGeometry(0.2, 0.2, 6);
const beamMat = new THREE.MeshStandardMaterial({ color: 0x8892b0, metalness: 0.8, roughness: 0.2 });
const beam = new THREE.Mesh(beamGeo, beamMat);
beam.position.y = -3;
panelGroup.add(beam);

scene.add(panelGroup);

// Initial Position - Visible at the top
panelGroup.position.set(2, -1, 0); 
panelGroup.rotation.set(0.8, -0.4, 0);

// Animation using GSAP and ScrollTrigger

// Move and rotate panel as user scrolls down the hero section
gsap.to(panelGroup.position, {
  y: 3,
  x: -2,
  z: -5,
  ease: "power1.inOut",
  scrollTrigger: {
    trigger: "#hero",
    start: "top top",
    end: "bottom top",
    scrub: true,
  }
});

gsap.to(panelGroup.rotation, {
  x: 1.5,
  y: 0.2,
  z: -0.5,
  ease: "power1.inOut",
  scrollTrigger: {
    trigger: "#hero",
    start: "top top",
    end: "bottom top",
    scrub: true,
  }
});

// Fade out canvas container when leaving hero section
gsap.to(canvasContainer, {
  opacity: 0,
  ease: "none",
  scrollTrigger: {
    trigger: "#environment",
    start: "top bottom",
    end: "top 50%",
    scrub: true,
  }
});

// Parallax for Text Blocks
gsap.utils.toArray('.text-block').forEach(block => {
  const speed = block.getAttribute('data-speed');
  gsap.fromTo(block, 
    { y: 50 * speed, opacity: 0 },
    { 
      y: 0, 
      opacity: 1, 
      ease: "power2.out",
      scrollTrigger: {
        trigger: block,
        start: "top 85%",
        end: "bottom 30%",
        scrub: true
      }
    }
  );
});

// Navbar smooth scrolling
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const targetId = link.getAttribute('href');
    lenis.scrollTo(targetId, { offset: -50 });
  });
});

// Resize handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Render Loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  
  // Only render and calculate if canvas is visible to save resources
  if (canvasContainer.style.opacity !== "0") {
    const time = clock.getElapsedTime();
    // Subtle floating animation
    panelGroup.position.y += Math.sin(time * 2) * 0.005;
    renderer.render(scene, camera);
  }
}
animate();
