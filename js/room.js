import * as THREE from 'three';

/**
 * Модуль 3D-геометрії кабінету №11.
 * На Етапі 1 створює лише базову підлогу, освітлення та тестовий об'єкт для перевірки запуску.
 *
 * @param {THREE.Scene} scene
 * @returns {{ testMesh: THREE.Mesh }}
 */
export function buildRoom(scene) {
  // М'яке розсіяне освітлення + легке направлене світло без важких тіней
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xfff8e7, 0.9);
  dirLight.position.set(4, 8, 5);
  scene.add(dirLight);

  // Проста підлога-заглушка
  const floorGeometry = new THREE.PlaneGeometry(10, 10);
  const floorMaterial = new THREE.MeshLambertMaterial({ color: 0xc8b89a });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  // Тестовий low-poly об'єкт для візуальної перевірки сцени
  const testGeometry = new THREE.IcosahedronGeometry(0.6, 0);
  const testMaterial = new THREE.MeshLambertMaterial({ color: 0x2e8b57 });
  const testMesh = new THREE.Mesh(testGeometry, testMaterial);
  testMesh.position.set(0, 1.0, 0);
  scene.add(testMesh);

  return { testMesh };
}
