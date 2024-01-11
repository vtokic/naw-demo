import("../../typedef.js");
import * as THREE from "three";
import { assert } from "../../util.js";

class DistanceHelper {
  /**
   *
   * @param {THREE.Vector3[]} points
   * @param {Number} color
   * @param {Number} bracketSize
   * @param {Number} bracketExtensionSize
   * @param {THREE.Vector3} bracketOrientation
   * @param {App} app
   * @param {String} testName
   * @param {*} testValue
   */
  constructor(
    points,
    color,
    bracketSize,
    bracketExtensionSize,
    bracketOrientation,
    app,
    testName,
    testValue
  ) {
    if (app.config.debug) {
      this.group = new THREE.Group();
      color = 0x0097f6;

      if (typeof testValue !== "undefined") {
        assert(
          testName,
          () => {
            if (Math.abs(points[0].distanceTo(points[points.length - 1]) - testValue) > 0.01) {
              color = 0xff0000;
            }
            return points[0].distanceTo(points[points.length - 1]);
          },
          testValue,
          0.01
        );
      }

      this.material = app.assetLibrary.getMaterial("splineLine");
      this.material.color = new THREE.Color(color);
      this.material.transparent = true;
      this.material.opacity = 0.5;

      this.bracketMaterial = app.assetLibrary.getMaterial("splineLine");
      this.bracketMaterial.color = new THREE.Color(color);
      this.bracketMaterial.transparent = false;

      this.bracketExtensionMaterial = app.assetLibrary.getMaterial("splineNodeLine");
      this.bracketExtensionMaterial.color = new THREE.Color(color);
      this.bracketExtensionMaterial.opacity = 0.5;
      (this.bracketExtensionMaterial.dashSize = 10),
        (this.bracketExtensionMaterial.gapSize = 5),
        this.bar(points[0], points[points.length - 1]);
      for (let point of points) {
        this.bracket(point, bracketSize, bracketOrientation);
        this.bracketExtension(point, bracketSize, bracketExtensionSize, bracketOrientation);
      }

      app.stage?.debug.add(this.group);
      app.garbageCollector.rememberObject3D(this.group);
    }
  }

  /**
   *
   * @param {THREE.Vector3} point1
   * @param {THREE.Vector3} point2
   */
  bar(point1, point2) {
    const geometry = new THREE.BufferGeometry().setFromPoints([point1, point2]);
    const mesh = new THREE.Line(geometry, this.material);
    mesh.computeLineDistances();
    this.add(mesh);
  }

  /**
   *
   * @param {THREE.Vector3} point
   * @param {Number} size
   * @param {THREE.Vector3} orientation
   */
  bracket(point, size, orientation) {
    const length = orientation.clone().normalize().multiplyScalar(size);
    const overshoot = orientation.clone().normalize().multiplyScalar(5).negate();
    const geometry = new THREE.BufferGeometry().setFromPoints([
      point.clone().add(overshoot),
      point.clone().add(length),
    ]);
    const mesh = new THREE.Line(geometry, this.bracketMaterial);
    mesh.computeLineDistances();
    this.add(mesh);
  }

  /**
   *
   * @param {THREE.Vector3} point
   * @param {Number} size
   * @param {THREE.Vector3} orientation
   */
  bracketExtension(point, size, extensionSize, orientation) {
    const offset = orientation.clone().normalize().multiplyScalar(size);
    const overshoot = orientation.clone().normalize().multiplyScalar(5);
    const length = orientation.clone().normalize().multiplyScalar(extensionSize);
    const geometry = new THREE.BufferGeometry().setFromPoints([
      point.clone().add(offset).add(overshoot),
      point.clone().add(offset).add(length),
    ]);
    const mesh = new THREE.Line(geometry, this.bracketExtensionMaterial);
    mesh.computeLineDistances();
    this.add(mesh);
  }

  /**
   *
   * @param {THREE.Mesh} mesh
   */
  add(mesh) {
    mesh.computeLineDistances();
    this.group.add(mesh);
  }
}
export default DistanceHelper;
