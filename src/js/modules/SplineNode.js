import("../typedef");
import * as THREE from "three";
import AssetLibrary from "./AssetLibrary";
import { mirror } from "../util";

class SplineNode {
  /**
   * Abstract Object for cubic bezier curve nodes.
   * Nodes must be aligned, mirrored or stub, meaning that either `controlBefore` or
   * `controlAfter` must be defined.
   * @todo throw error if both controlBefore and controlAfter are undefined
   *
   * @param {THREE.Vector3} knot `THREE.Vector3` position point of the node.
   * @param {THREE.Vector3} controlBefore `THREE.Vector3` curvature point before the knot (part of the previous curve).
   * @param {THREE.Vector3} controlAfter `THREE.Vector3`curvature point after the knot (part of the following curve).
   */
  constructor(knot, controlBefore = undefined, controlAfter = undefined) {
    /**
     * Position point of the node.
     * @type {THREE.Vector3}
     */
    this.knot = knot;

    /**
     * Curvature point before the knot (part of the previous curve).
     * @type {THREE.Vector3}
     */
    this.controlBefore = controlBefore ? controlBefore : knot.clone();

    /**
     * Curvature point after the knot (part of the following curve).
     * @type {THREE.Vector3}
     */
    this.controlAfter = controlAfter ? controlAfter : knot.clone();
  }

  /**
   * Makes the `controlBefore` point a mirror of the `controlAfter` point around the `knot` point.
   * @todo missing logic
   *
   * @returns {SplineNode} `SplineNode` itself for chaining.
   */
  mirrorBefore() {
    this.controlBefore = mirror(this.controlAfter, this.knot);
    return this;
  }

  /**
   * Makes the `controlAfter` point a mirror of the `controlBefore` point around the `knot` point.
   * @todo missing logic
   *
   * @returns {SplineNode} `SplineNode` itself for chaining.
   */
  mirrorAfter() {
    this.controlAfter = mirror(this.controlBefore, this.knot);
    return this;
  }

  /**
   * Makes the `controlBefore` point aligned with the `controlAfter` point around the `knot` point
   * while retaining the distance to the `knot` point.
   * @todo missing logic
   *
   * @returns {SplineNode} `SplineNode` itself for chaining.
   */
  alignBefore() {
    return this;
  }

  /**
   * Makes the `controlAfter` point aligned with the `controlBefore` point around the `knot` point
   * while retaining the distance to the `knot` point.
   * @todo missing logic
   *
   * @returns {SplineNode} `SplineNode` itself for chaining.
   */
  alignAfter() {
    return this;
  }

  /**
   * Makes the `controlBefore` equal to the `knot` point, removing curvature before the node.
   * @todo missing logic
   *
   * @returns {SplineNode} `SplineNode` itself for chaining.
   */
  stubBefore() {
    return this;
  }

  /**
   * Makes the `controlAfter` equal to the `knot` point, removing curvature after the node.
   * @todo missing logic
   *
   * @returns {SplineNode} `SplineNode` itself for chaining.
   */
  stubAfter() {
    return this;
  }

  /**
   * Returns a unit vector between `knot` and `curveAfter`.
   * If `curveAfter` is a stub, returns a negated unit vector between
   * `knot` and `curveBefore`.
   * @todo missing logic
   *
   * @returns {THREE.Vector3} `THREE.Vector3` orientation of the node.
   */
  getOrientation() {
    const orientation = new THREE.Vector3();
    return orientation;
  }

  /**
   * Returns `curveAfter`. If `curveAfter` is a stub, returns a mirror of
   * `curveBefore` around `knot`.
   * @todo missing logic
   *
   * @returns {THREE.Vector3} `THREE.Vector3` lookAt vector of the node.
   */
  getLookAt() {
    const lookAt = new THREE.Vector3();
    return lookAt;
  }

  /**
   *
   * @param {AssetLibrary} assetLibrary
   */
  getDebug(assetLibrary) {
    const group = new THREE.Group();

    const sphereMaterial = assetLibrary.getMaterial("splineNode");

    const sphereGhostMaterial = assetLibrary.getMaterial("splineNode");
    sphereGhostMaterial.transparent = true;
    sphereGhostMaterial.opacity = 0.2;

    const lineMaterial = assetLibrary.getMaterial("splineNodeLine");

    const lineGhostMaterial = assetLibrary.getMaterial("splineNodeLine");
    lineGhostMaterial.transparent = true;
    lineGhostMaterial.opacity = 0.4;

    const knotGeometry = new THREE.SphereGeometry(3, 128, 64);

    const controlGeometry = new THREE.SphereGeometry(2, 32, 16);

    const knotSphere = new THREE.Mesh(knotGeometry, sphereMaterial);
    knotSphere.position.copy(this.knot);
    group.add(knotSphere);

    const knotGhostSphere = new THREE.Mesh(knotGeometry, sphereGhostMaterial);
    knotGhostSphere.position.copy(this.knot);
    knotGhostSphere.renderOrder = 999;
    knotGhostSphere.onBeforeRender = function (renderer) {
      renderer.clearDepth();
    };
    group.add(knotGhostSphere);

    const beforeSphere = new THREE.Mesh(controlGeometry, sphereMaterial);
    beforeSphere.position.copy(this.controlBefore);
    group.add(beforeSphere);

    const beforeGhostSphere = new THREE.Mesh(controlGeometry, sphereGhostMaterial);
    beforeGhostSphere.position.copy(this.controlBefore);
    beforeGhostSphere.renderOrder = 999;
    beforeGhostSphere.onBeforeRender = function (renderer) {
      renderer.clearDepth();
    };
    group.add(beforeGhostSphere);

    const afterSphere = new THREE.Mesh(controlGeometry, sphereMaterial);
    afterSphere.position.copy(this.controlAfter);
    group.add(afterSphere);

    const afterGhostSphere = new THREE.Mesh(controlGeometry, sphereGhostMaterial);
    afterGhostSphere.position.copy(this.controlAfter);
    afterGhostSphere.renderOrder = 999;
    afterGhostSphere.onBeforeRender = function (renderer) {
      renderer.clearDepth();
    };
    group.add(afterGhostSphere);

    const lineBeforeGeometry = new THREE.BufferGeometry().setFromPoints([
      this.controlBefore,
      this.knot,
    ]);
    const lineBefore = new THREE.Line(lineBeforeGeometry, lineMaterial);
    lineBefore.computeLineDistances();
    group.add(lineBefore);

    const lineGhostBefore = new THREE.Line(lineBeforeGeometry, lineGhostMaterial);
    lineGhostBefore.renderOrder = 999;
    lineGhostBefore.onBeforeRender = function (renderer) {
      renderer.clearDepth();
    };
    lineGhostBefore.computeLineDistances();
    group.add(lineGhostBefore);

    const lineAfterGeometry = new THREE.BufferGeometry().setFromPoints([
      this.controlAfter,
      this.knot,
    ]);
    const lineAfter = new THREE.Line(lineAfterGeometry, lineMaterial);
    lineAfter.computeLineDistances();
    group.add(lineAfter);

    const lineGhostAfter = new THREE.Line(lineAfterGeometry, lineGhostMaterial);
    lineGhostAfter.renderOrder = 999;
    lineGhostAfter.onBeforeRender = function (renderer) {
      renderer.clearDepth();
    };
    lineGhostAfter.computeLineDistances();
    group.add(lineGhostAfter);

    return group;
  }
}

export default SplineNode;
