import {
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  SphereGeometry,
} from "three";
import { createDemoMesh } from "./demoMesh.js";

export function createSphereMesh() {
  return createDemoMesh(new SphereGeometry(0.75, 32, 24));
}

export function createConeMesh() {
  return createDemoMesh(new ConeGeometry(0.7, 1.5, 32));
}

export function createCylinderMesh() {
  return createDemoMesh(new CylinderGeometry(0.65, 0.65, 1.5, 32));
}

export function createIcosahedronMesh() {
  return createDemoMesh(new IcosahedronGeometry(0.85, 0));
}
