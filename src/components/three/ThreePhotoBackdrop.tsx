import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  CAMERA_BASE_Z,
  CAMERA_FOV,
  computeCameraPose,
  computeCardPose,
  computeScrollTarget,
  PRINT_SPECS,
  stepDampedValue,
} from "./sceneMath";

import ex1 from "../../assets/examples/1.webp";
import ex2 from "../../assets/examples/2.webp";
import ex3 from "../../assets/examples/3.webp";
import ex4 from "../../assets/examples/4.webp";
import ex5 from "../../assets/examples/5.webp";
import ex6 from "../../assets/examples/6.webp";
import ex7 from "../../assets/examples/7.webp";
import ex8 from "../../assets/examples/8.webp";
import ex9 from "../../assets/examples/9.webp";
import ex10 from "../../assets/examples/10.webp";
import ex11 from "../../assets/examples/11.webp";
import ex12 from "../../assets/examples/12.webp";

const SAMPLE_IMAGES = [
  ex1,
  ex2,
  ex3,
  ex4,
  ex5,
  ex6,
  ex7,
  ex8,
  ex9,
  ex10,
  ex11,
  ex12,
];

interface PrintRig {
  spec: (typeof PRINT_SPECS)[number];
  group: THREE.Group;
  paperMat: THREE.MeshStandardMaterial;
  edgeMat: THREE.MeshStandardMaterial;
  photoMat: THREE.MeshStandardMaterial;
  shadowMat: THREE.MeshBasicMaterial;
}

const ThreePhotoBackdrop: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isCompactViewport = () => window.innerWidth < 1024;
    let compact = isCompactViewport();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    const getDpr = () =>
      Math.min(window.devicePixelRatio || 1, isCompactViewport() ? 1.25 : 1.5);

    renderer.setPixelRatio(getDpr());
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const canvas = renderer.domElement;
    canvas.className = "w-full h-full block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#faf8f5");
    scene.fog = new THREE.Fog("#faf8f5", 9, 22);

    const camera = new THREE.PerspectiveCamera(
      CAMERA_FOV,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      40,
    );
    camera.position.set(0, 0, CAMERA_BASE_Z);

    const ambient = new THREE.AmbientLight("#fffaf5", 1.15);
    const keyLight = new THREE.DirectionalLight("#ffffff", 0.55);
    keyLight.position.set(-4, 6, 8);
    scene.add(ambient, keyLight);

    const loader = new THREE.TextureLoader();
    const disposables: Array<{ dispose: () => void }> = [];
    const activeSpecs = compact
      ? PRINT_SPECS.filter((s) => s.compact)
      : PRINT_SPECS;

    const rigs: PrintRig[] = activeSpecs.map((spec) => {
      const group = new THREE.Group();

      const borderX = 0.16;
      const borderTop = 0.12;
      const borderBottom = 0.22;
      const slabW = spec.width + borderX * 2;
      const slabH = spec.height + borderTop + borderBottom;
      const slabD = 0.032;

      const paperGeo = new THREE.BoxGeometry(slabW, slabH, slabD);
      const photoGeo = new THREE.PlaneGeometry(spec.width, spec.height);
      const shadowGeo = new THREE.PlaneGeometry(slabW + 0.06, slabH + 0.06);

      const paperMat = new THREE.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.9,
        metalness: 0,
        transparent: true,
        opacity: spec.baseOpacity,
        depthWrite: false,
      });
      const edgeMat = new THREE.MeshStandardMaterial({
        color: "#e7e5e0",
        roughness: 0.95,
        metalness: 0,
        transparent: true,
        opacity: spec.baseOpacity,
        depthWrite: false,
      });
      const photoMat = new THREE.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.78,
        metalness: 0,
        transparent: true,
        opacity: spec.baseOpacity,
        depthWrite: false,
      });
      const shadowMat = new THREE.MeshBasicMaterial({
        color: "#1c1917",
        transparent: true,
        opacity: spec.baseOpacity * 0.055,
        depthWrite: false,
      });

      const slabMesh = new THREE.Mesh(paperGeo, [
        edgeMat,
        edgeMat,
        edgeMat,
        edgeMat,
        paperMat,
        paperMat,
      ]);
      const photoMesh = new THREE.Mesh(photoGeo, photoMat);
      photoMesh.position.set(0, (borderBottom - borderTop) / 2, slabD / 2 + 0.002);

      const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
      shadowMesh.position.set(0.08, -0.1, -slabD / 2 - 0.04);

      group.add(shadowMesh, slabMesh, photoMesh);
      scene.add(group);

      disposables.push(
        paperGeo,
        photoGeo,
        shadowGeo,
        paperMat,
        edgeMat,
        photoMat,
        shadowMat,
      );

      const texture = loader.load(
        SAMPLE_IMAGES[spec.assetIndex % SAMPLE_IMAGES.length],
        () => {
          if (!isDisposed) {
            applySceneState();
            scheduleRender();
          }
        },
      );
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      photoMat.map = texture;
      photoMat.needsUpdate = true;
      disposables.push(texture);

      return { spec, group, paperMat, edgeMat, photoMat, shadowMat };
    });

    const getMaxScroll = () =>
      Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );

    let targetScroll = computeScrollTarget(window.scrollY, getMaxScroll());
    let currentScroll = targetScroll;
    let prevScroll = targetScroll;
    let scrollVelocity = 0;

    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };

    let rafId: number | null = null;
    let isDisposed = false;
    let isTabHidden = document.hidden;

    const applySceneState = () => {
      const camPose = computeCameraPose(currentScroll, currentPointer);
      camera.position.set(camPose.x, camPose.y, camPose.z);
      camera.lookAt(0, camPose.lookY, 0);

      for (const rig of rigs) {
        const pose = computeCardPose(
          rig.spec,
          currentScroll,
          scrollVelocity,
          currentPointer,
          compact,
        );
        rig.group.position.set(pose.x, pose.y, pose.z);
        rig.group.rotation.set(pose.rotX, pose.rotY, pose.rotZ);
        rig.group.visible = pose.opacity > 0.01;

        rig.paperMat.opacity = pose.opacity;
        rig.edgeMat.opacity = pose.opacity;
        rig.photoMat.opacity = pose.opacity;
        rig.shadowMat.opacity = pose.opacity * 0.055;
      }

      renderer.render(scene, camera);
    };

    const tick = () => {
      rafId = null;
      if (isDisposed || isTabHidden) return;

      if (prefersReducedMotion) {
        currentScroll = targetScroll;
        scrollVelocity = 0;
        applySceneState();
        return;
      }

      prevScroll = currentScroll;
      currentScroll = stepDampedValue(currentScroll, targetScroll, 0.09);
      scrollVelocity = stepDampedValue(
        scrollVelocity,
        currentScroll - prevScroll,
        0.22,
      );
      currentPointer.x = stepDampedValue(currentPointer.x, targetPointer.x, 0.07);
      currentPointer.y = stepDampedValue(currentPointer.y, targetPointer.y, 0.07);

      applySceneState();

      const stillMoving =
        Math.abs(targetScroll - currentScroll) > 0.0004 ||
        Math.abs(scrollVelocity) > 0.0003 ||
        Math.abs(targetPointer.x - currentPointer.x) > 0.002 ||
        Math.abs(targetPointer.y - currentPointer.y) > 0.002;

      if (stillMoving) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleRender = () => {
      if (isDisposed || isTabHidden || rafId !== null) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const handleScroll = () => {
      targetScroll = computeScrollTarget(window.scrollY, getMaxScroll());
      if (!prefersReducedMotion) scheduleRender();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion || e.pointerType !== "mouse") return;
      targetPointer.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      targetPointer.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      scheduleRender();
    };

    const handleResize = () => {
      compact = isCompactViewport();
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getDpr());
      renderer.setSize(window.innerWidth, window.innerHeight);
      targetScroll = computeScrollTarget(window.scrollY, getMaxScroll());
      scheduleRender();
    };

    const handleVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (!isTabHidden) scheduleRender();
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      setHidden(true);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    canvas.addEventListener("webglcontextlost", handleContextLost);

    const resizeObserver = new ResizeObserver(() => {
      targetScroll = computeScrollTarget(window.scrollY, getMaxScroll());
    });
    resizeObserver.observe(document.body);

    // Paint initial frame immediately
    applySceneState();

    return () => {
      isDisposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      canvas.removeEventListener("webglcontextlost", handleContextLost);

      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (hidden) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
    />
  );
};

export default ThreePhotoBackdrop;
