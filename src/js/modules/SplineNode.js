import("../typedef");
import * as THREE from "three";
import AssetLibrary from "./AssetLibrary";
import { mirror } from "../util";

class SplineNode {
  /**
   * Abstract Object for cubic bezier curve nodes.
   * Nodes must be aligned, mirrored or stub, meaning that either `controlBefore` or
   * `controlAfter` must be defined.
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

    if (typeof controlBefore === "undefined" && typeof controlAfter === "undefined") {
      throw new Error(
        '"Point" nodes are not supported. A node must at least one defined control point so that it can have a computable direction.'
      );
    }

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

    // fix stubs
    if (!controlBefore) {
      this.mirrorBefore().stubBefore();
    }
    if (!controlAfter) {
      this.mirrorAfter().stubAfter();
    }
  }

  /**
   * Makes the `controlBefore` point a mirror of the `controlAfter` point around the `knot` point.
   *
   * @returns {SplineNode} `SplineNode` itself for chaining.
   */
  mirrorBefore() {
    this.controlBefore = mirror(this.controlAfter, this.knot);
    return this;
  }

  /**
   * Makes the `controlAfter` point a mirror of the `controlBefore` point around the `knot` point.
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
   *
   * @returns {SplineNode} `SplineNode` itself for chaining.
   */
  alignBefore() {
    const length = this.knot.distanceTo(this.controlBefore);
    this.controlBefore
      .copy(this.controlAfter)
      .add(this.knot.negate())
      .normalize()
      .negate()
      .multiplyScalar(length)
      .add(this.knot.negate());
    return this;
  }

  /**
   * Makes the `controlAfter` point aligned with the `controlBefore` point around the `knot` point
   * while retaining the distance to the `knot` point.
   *
   * @returns {SplineNode} `SplineNode` itself for chaining.
   */
  alignAfter() {
    const length = this.knot.distanceTo(this.controlAfter);
    this.controlAfter
      .copy(this.controlBefore)
      .add(this.knot.negate())
      .normalize()
      .negate()
      .multiplyScalar(length)
      .add(this.knot.negate());

    return this;
  }

  /**
   * Makes the `controlBefore` very close to the `knot` point,
   * removing curvature before the node, but retaining direction.
   *
   * @returns {SplineNode} `SplineNode` itself for chaining.
   */
  stubBefore() {
    this.controlBefore.copy(this.knot).add(this.getOrientation().negate());
    return this;
  }

  /**
   * Makes the `controlAfter` very close to the `knot` point,
   * removing curvature after the node, but retaining direction.
   *
   * @returns {SplineNode} `SplineNode` itself for chaining.
   */
  stubAfter() {
    this.controlAfter.copy(this.knot).add(this.getOrientation());
    return this;
  }

  /**
   * Returns a unit vector between `knot` and `controlAfter`.
   * If `controlAfter` is a stub, returns a negated unit vector between
   * `knot` and `controlBefore`.
   *
   * @returns {THREE.Vector3} `THREE.Vector3` orientation of the node.
   */
  getOrientation() {
    let orientation = new THREE.Vector3();
    if (this.controlAfter.equals(this.knot)) {
      orientation.copy(this.knot).negate().add(this.controlBefore).normalize().negate();
    } else {
      orientation.copy(this.knot).negate().add(this.controlAfter).normalize();
    }
    return orientation;
  }

  /**
   * Returns `controlAfter` or if `controlAfter` is a stub, returns a mirror of
   * `controlBefore` around `knot`.
   *
   * @returns {THREE.Vector3} `THREE.Vector3` lookAt vector of the node.
   */
  getLookAt() {
    const lookAt = new THREE.Vector3();
    if (this.controlAfter.equals(this.knot)) {
      lookAt = mirror(this.controlBefore, this.knot);
    } else {
      lookAt.copy(this.controlAfter);
    }
    return lookAt;
  }

  /**
   * Construct 3D representation of the nodes for debugging purposes
   * @todo Would be nice (but not strictly necessary) to comment the code.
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
    knotGhostSphere.renderOrder = 99999;
    knotGhostSphere.onBeforeRender = function (renderer) {
      renderer.clearDepth();
    };
    group.add(knotGhostSphere);

    const beforeSphere = new THREE.Mesh(controlGeometry, sphereMaterial);
    beforeSphere.position.copy(this.controlBefore);
    group.add(beforeSphere);

    const beforeGhostSphere = new THREE.Mesh(controlGeometry, sphereGhostMaterial);
    beforeGhostSphere.position.copy(this.controlBefore);
    beforeGhostSphere.renderOrder = 99999;
    beforeGhostSphere.onBeforeRender = function (renderer) {
      renderer.clearDepth();
    };
    group.add(beforeGhostSphere);

    const afterSphere = new THREE.Mesh(controlGeometry, sphereMaterial);
    afterSphere.position.copy(this.controlAfter);
    group.add(afterSphere);

    const afterGhostSphere = new THREE.Mesh(controlGeometry, sphereGhostMaterial);
    afterGhostSphere.position.copy(this.controlAfter);
    afterGhostSphere.renderOrder = 99999;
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
    lineGhostBefore.renderOrder = 99999;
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
    lineGhostAfter.renderOrder = 99999;
    lineGhostAfter.onBeforeRender = function (renderer) {
      renderer.clearDepth();
    };
    lineGhostAfter.computeLineDistances();
    group.add(lineGhostAfter);

    return group;
  }
}

export default SplineNode;
