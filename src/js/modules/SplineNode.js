import * as THREE from "three";

/**
 * Abstract Object for cubic bezier curve nodes.
 * Nodes must be aligned, mirrored or stub, meaning that either `controlBefore` or
 * `controlAfter` must be defined.
 *
 * @param {THREE.Vector3} knot
 * @param {THREE.Vector3} controlBefore
 * @param {THREE.Vector3} controlAfter
 */
class SplineNode {
  constructor(
    knot = new THREE.Vector3(0, 0, 0),
    controlBefore = undefined,
    controlAfter = undefined
  ) {
    this.knot = knot;
    this.controlBefore = controlBefore ? controlBefore : knot.clone();
    this.controlAfter = controlAfter ? controlAfter : knot.clone();
  }

  /**
   * makes the `controlBefore` point a mirror of the `controlAfter` point around the `knot` point
   * @returns {SplineNode} itself for chaining
   */
  mirrorBefore() {
    return this;
  }

  /**
   * makes the `controlAfter` point a mirror of the `controlBefore` point around the `knot` point
   * @returns {SplineNode} itself for chaining
   */
  mirrorAfter() {
    return this;
  }

  /**
   * makes the `controlBefore` point aligned with the `controlAfter` point around the `knot` point
   * while retaining the distance to the `knot` point
   * @returns {SplineNode} itself for chaining
   */
  alignBefore() {
    return this;
  }

  /**
   * makes the `controlAfter` point aligned with the `controlBefore` point around the `knot` point
   * while retaining the distance to the `knot` point
   * @returns {SplineNode} itself for chaining
   */
  alignAfter() {
    return this;
  }

  /**
   * makes the `controlBefore` equal to the `knot` point, removing curvature before the node
   * @returns {SplineNode} itself for chaining
   */
  stubBefore() {
    return this;
  }

  /**
   * makes the `controlAfter` equal to the `knot` point, removing curvature after the node
   * @returns {SplineNode} itself for chaining
   */
  stubAfter() {
    return this;
  }

  /**
   *
   * @returns {THREE.Vector3}
   */
  getOrientation() {
    const orientation = new THREE.Vector3();
    return orientation;
  }
}

export default SplineNode;
