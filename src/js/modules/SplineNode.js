import("../typedef");
import * as THREE from "three";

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
    return this;
  }

  /**
   * Makes the `controlAfter` point a mirror of the `controlBefore` point around the `knot` point.
   * @todo missing logic
   *
   * @returns {SplineNode} `SplineNode` itself for chaining.
   */
  mirrorAfter() {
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
   * Returns a unit vector between `knot` and `curveAfter`. If `curveAfter` is a stub, returns a negated unit vector between `knot` and `curveBefore`.
   * @todo missing logic
   *
   * @returns {THREE.Vector3} `THREE.Vector3` orientation of the node.
   */
  getOrientation() {
    const orientation = new THREE.Vector3();
    return orientation;
  }

  /**
   * Returns `curveAfter`. If `curveAfter` is a stub, returns a mirror of `curveBefore` around `knot`.
   * @todo missing logic
   *
   * @returns {THREE.Vector3} `THREE.Vector3` lookAt vector of the node.
   */
  getLookAt() {
    const lookAt = new THREE.Vector3();
    return lookAt;
  }
}

export default SplineNode;
