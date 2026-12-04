import * as THREE from "three";
import { GLTFLoader } from "../../vendor/three/examples/jsm/loaders/GLTFLoader.js";
import { createRotatingComparison } from "./spinning-top.js";

const galleryAssets = new URL("../../assets/models/gallery/", import.meta.url);

// 把齿轮的观察中心放在真实主轴上，沿 Z 轴移动到齿轮高度的中间，并算出取景半径。
function centerOnAxis(geometry) {
  geometry.computeBoundingBox();
  geometry.translate(0, 0, -(geometry.boundingBox.min.z + geometry.boundingBox.max.z) / 2);
  geometry.computeBoundingSphere();
  return geometry.boundingSphere.radius + geometry.boundingSphere.center.length();
}

// 左侧：扇区复制以前的原版 TRELLIS.2 齿轮，和第 5 页右上角是同一个模型、同一套贴图。
async function loadOriginalGear(loader) {
  const response = await fetch(new URL("manifest.json?v=compressed-pbr-final", galleryAssets));
  if (!response.ok) throw new Error(`原版齿轮参数读取失败：${response.status}`);
  const { models } = await response.json();
  const entry = models.find((model) => model.example === "06_gear" && model.variant === "vanilla");
  if (!entry) throw new Error("缺少原版齿轮 06_gear_vanilla");
  const url = new URL(entry.file, galleryAssets);
  url.searchParams.set("v", entry.output_sha256);
  const gltf = await loader.loadAsync(url.href);
  const meshes = [];
  gltf.scene.traverse((object) => {
    if (object.isMesh) meshes.push(object);
  });
  if (meshes.length !== 1) throw new Error("原版齿轮的网格数量错误");
  const { geometry, material } = meshes[0];
  if (!material.isMeshStandardMaterial || !material.map || !material.metalnessMap || !material.roughnessMap) {
    throw new Error("原版齿轮缺少原始颜色、金属度或粗糙度贴图");
  }
  if (geometry.index.count !== entry.triangle_count * 3) throw new Error("原版齿轮三角面数量错误");

  // 和第 5 页相同：从 GLB 的 Y-up 转到 Z-up，再把检测出的对称轴摆到 Z 轴上。
  geometry.rotateX(Math.PI / 2);
  const center = new THREE.Vector3(...entry.axis_point_z_up);
  const axis = new THREE.Vector3(...entry.axis_z_up).normalize();
  geometry.translate(-center.x, -center.y, -center.z);
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(axis, new THREE.Vector3(0, 0, 1)));
  return { geometry, material, fittingRadius: centerOnAxis(geometry) };
}

// 右侧：扇区复制以后的齿轮。
async function loadSectorGear(loader) {
  const source = new URL("../../assets/models/01_gear_sector_replication.glb", import.meta.url);
  const gltf = await loader.loadAsync(source.href);
  const meshes = [];
  gltf.scene.traverse((object) => {
    if (object.isMesh) meshes.push(object);
  });
  if (meshes.length !== 1) throw new Error("齿轮模型的网格数量错误");
  const { geometry, material } = meshes[0];
  if (!material.isMeshStandardMaterial || material.map || material.metalnessMap || material.roughnessMap) {
    throw new Error("齿轮没有使用无贴图金属材质");
  }

  // 来自 Rebuttal 的 bad_00_direct_symmetry_postprocess_metadata.json。
  // 已确认原 OBJ 与本次使用的 GLB 具有完全相同的顶点坐标。
  const sourceAxis = new THREE.Vector3(-0.0401429757475853, 0.9991559386253357, 0.008723113685846329).normalize();
  const sourceCenter = new THREE.Vector3(0.015002076514065266, 0.0005054501234553754, 0.011143339797854424);
  const zAxis = new THREE.Vector3(0, 0, 1);
  const alignment = new THREE.Quaternion().setFromUnitVectors(sourceAxis, zAxis);
  geometry.translate(-sourceCenter.x, -sourceCenter.y, -sourceCenter.z);
  geometry.applyQuaternion(alignment);
  return { geometry, material, fittingRadius: centerOnAxis(geometry) };
}

export async function createSectorGearScene(canvas) {
  const loader = new GLTFLoader();
  const gears = await Promise.all([loadOriginalGear(loader), loadSectorGear(loader)]);

  // 两个齿轮一左一右，使用同样的透视相机和同一个缓慢自转角度，同时旋转。
  return createRotatingComparison(canvas, {
    columns: 2,
    rows: 1,
    outlinePixels: 0,
    animated: false,
    idleSpinPeriodSeconds: 24,
    items: gears.map(({ geometry, material, fittingRadius }) => ({
      geometry, material, topView: false, fittingRadius,
      perspective: true,
      cameraDistance: 5.5 * fittingRadius,
    })),
  });
}
