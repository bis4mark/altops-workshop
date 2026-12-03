import * as THREE from "three";
import { getWoodTexture } from "./woodTexture";

export const SCALE = 1 / 100;
export const TEXTURE_REPEAT_MM = 150;
export const lerp = (a, b, t) => a + (b - a) * t;

export function disposeGroup(group) {
  group.children.forEach((mesh) => {
    mesh.geometry.dispose();
    mesh.material.dispose();
  });
  group.clear();
}

export function metalMaterial() {
  return new THREE.MeshStandardMaterial({ color: "#e8e8ec", metalness: 0.9, roughness: 0.15 });
}

export function buildMesh(b) {
  if (b.shape === "knob") {
    const geo = new THREE.CylinderGeometry(b.radius * SCALE, b.radius * SCALE, b.height * SCALE, 20);
    geo.rotateZ(Math.PI / 2);
    return new THREE.Mesh(geo, metalMaterial());
  }
  if (b.shape === "bar") {
    const geo = new THREE.BoxGeometry(b.w * SCALE, b.h * SCALE, b.d * SCALE);
    return new THREE.Mesh(geo, metalMaterial());
  }
  const geo = new THREE.BoxGeometry(b.w * SCALE, b.h * SCALE, b.d * SCALE);
  const map = getWoodTexture(b.textureKey);
  map.repeat.set(b.w / TEXTURE_REPEAT_MM, b.h / TEXTURE_REPEAT_MM);
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.75 });
  return new THREE.Mesh(geo, mat);
}
