import("../typedef");
import * as THREE from "three";
import SplineNode from "./SplineNode";
import { config } from "../config";
import AssetLibrary from "./AssetLibrary";
import { in2mm, mirror } from "../util";

class Tube {
  /**
   * Abstract Object for generating a tube spline and the resulting tube model.
   *
   * @param {Number} tubeDiameter `Number` diameter of the genrated tube in milimeters (defaults to in2mm(1.25)).
   * @example
   * import { in2mm } from "../util";
   *
   * // create new Tube
   * const tube = new Tube();
   *
   * // start at world origin and point along z axis
   * tube.setOrigin(new Three.Vector3(0,0,0), new Three.Vector(0,0,1));
   *
   * // create a straight section 10cm long, a 90° bend down and another 5' straight section
   * tube.extend(100);
   * tube.arc(Math.PI/2, 0);
   * tube.extend(in2mm(5));
   *
   * // generate and attach to stage
   * stage.add(tube.generate(new THREE.MeshPhongMaterial()));
   */
  constructor(assetLibrary, tubeDiameter = in2mm(1.25)) {
    /**
     * A library of preloaded and reusable assets
     * @type {AssetLibrary}
     */
    this.assetLibrary = assetLibrary;

    /**
     * Radius of the generated tube
     * @type {Number}
     */
    this.tubeRadius = tubeDiameter / 2;

    /**
     * Arc radius of the bends on the tube.
     *
     * @type {Number}
     */
    this.arcRadius;
    if (tubeDiameter === in2mm(1.25)) {
      this.arcRadius = in2mm(4.5);
    } else if (tubeDiameter === in2mm(1)) {
      this.arcRadius = in2mm(3.5);
    } else if (tubeDiameter === in2mm(0.75)) {
      this.arcRadius = in2mm(2.5);
    } else {
      throw new Error("Unexpected tube diameter entered, cannot derive bend arc radius.");
    }

    /**
     * Array of `SplineNode`s that compose the spline.
     *
     * @type {Array<SplineNode>}
     */
    this.nodes = [];

    /**
     * Array of objects that define how decorations attach to the spline.
     * @todo Define object type and structure for storing attachments.
     *
     * @type {Array}
     */
    this.attachments = [];

    /**
     * Material used on tubes;
     * @type {THREE.Material}
     */
    this.tubeMaterial = this.assetLibrary.getMaterial("tube");

    /**
     * Flag that determines if spline and node helpers are added to the output.
     *
     * @type {Boolean}
     */
    this.debug = config.debug;
  }

  /**
   * Create a single cubic bezier segment from two nodes.
   * @todo missing logic
   *
   * @param {SplineNode} nodeIN `SplineNode` node to curve from.
   * @param {SplineNode} nodeOUT `SplineNode` node to curve to.
   * @returns {THREE.CubicBezierCurve3}  `THREE.CubicBezierCurve3` generated curve.
   */
  createCurveSegment(nodeIN, nodeOUT) {
    const curvePoints = [
      nodeIN.knot.clone(),
      nodeIN.controlAfter.clone(),
      nodeOUT.controlBefore.clone(),
      nodeOUT.knot.clone(),
    ];
    const curveSegment = new THREE.CubicBezierCurve3(
      curvePoints[0],
      curvePoints[1],
      curvePoints[2],
      curvePoints[3]
    );
    return curveSegment;
  }

  /**
   * Create a single cubic bezier segment from two nodes.
   * @todo missing logic
   *
   * @param {SplineNode} nodeIN `SplineNode` node to curve from.
   * @param {SplineNode} nodeOUT `SplineNode` node to curve to.
   * @returns {THREE.CurvePath} `THREE.CurvePath` collection of curves.
   */
  createCurve() {
    const curve = new THREE.CurvePath();
    // for every sequential pair of nodes
    for (let n = 0; n < this.nodes.length - 1; n++) {
      const curveSegment = this.createCurveSegment(this.nodes[n], this.nodes[n + 1]);
      curve.add(curveSegment);
    }
    return curve;
  }

  /**
   * Create a single cubic bezier segment from two nodes.
   * @todo missing logic
   *
   * @param {SplineNode} nodeIN `SplineNode` node to curve from.
   * @param {SplineNode} nodeOUT `SplineNode` node to curve to.
   */
  createPathSegment(nodeIN, nodeOUT) {
    const curvePoints = [nodeIN.knot, nodeIN.controlAfter, nodeOUT.controlBefore, nodeOUT.knot];
  }

  /**
   * Set path origin that will be used as the first point of the first segment. Sets the first `SplineNode` in the nodes array.
   *
   * @param {THREE.Vector3} origin `THREE.Vector3` coordinates where the spline will start from.
   * @param {THREE.Vector3} lookAt `THREE.Vector3` defines how the start of the spline will be oriented.
   * @returns {Tube} `Tube` itself for chaining.
   */
  setOrigin(origin, lookAt) {
    const node = new SplineNode(origin, undefined, lookAt);
    node.mirrorBefore();
    this.nodes.push(node);
    return this;
  }

  /**
   * Create a linear tube segment `distance` milimeters long
   * from previous node position and lookAt.
   *
   * @todo document the logic
   * @param {Number} distance `Number` tube segment length.
   * @returns {Tube} `Tube` itself for chaining.
   */
  extend(distance) {
    const previousNode = this.nodes[this.nodes.length - 1];
    const unitDirection = new THREE.Vector3()
      .copy(previousNode.knot)
      .negate()
      .add(previousNode.controlAfter)
      .normalize();
    const knot = new THREE.Vector3()
      .copy(previousNode.knot)
      .add(unitDirection.clone().multiplyScalar(distance));
    const controlBefore = new THREE.Vector3()
      .copy(previousNode.knot)
      .add(unitDirection.clone().multiplyScalar(distance - 20));
    const controlAfter = new THREE.Vector3()
      .copy(previousNode.knot)
      .add(unitDirection.clone().multiplyScalar(distance + 50));

    const node = new SplineNode(knot, controlBefore, controlAfter);
    this.nodes.push(node);
    return this;
  }

  /**
   * Create and orient an arc from previous node's `knot` and `lookAt`.
   * @todo missing logic
   * @todo logic is just quick mockup - discard without trying to save
   *
   * @param {Number} angle `Number` arc angle "θ" in radians.
   * @param {THREE.Vector3} orientation `THREE.Vector3` direction to bend towards.
   * @returns {Tube} `Tube` itself for chaining.
   */
  arc(angle, orientation) {
    // make sure that the entered orientation is a unit vector
    orientation.normalize();

    const previousNode = this.nodes[this.nodes.length - 1];
    const unitDirection = new THREE.Vector3()
      .copy(previousNode.knot)
      .negate()
      .add(previousNode.controlAfter)
      .normalize();

    // axis that is the normal of rotations
    const rotationAxis = unitDirection.clone().cross(orientation).normalize();

    // bend arc center (relative to start node)
    const arcCenter = unitDirection
      .clone()
      .applyAxisAngle(rotationAxis, Math.PI / 2)
      .multiplyScalar(this.arcRadius)
      .add(previousNode.knot);

    // solve in 2D
    // work in coordinate system where arcCenter is origin,
    // previousNode.knot is on the x axis and
    // unitDirection is parallel to the y axis
    const f = (4 / 3) * Math.tan(angle / 4);

    const A = new THREE.Vector2(1, 0);
    const B = new THREE.Vector2(1, f);
    const C = new THREE.Vector2(
      Math.cos(angle) + f * Math.sin(angle),
      Math.sin(angle) - f * Math.cos(angle)
    );
    const D = new THREE.Vector2(Math.cos(angle), Math.sin(angle));

    // convert 2D to radial coordinates
    const Ar = { angle: 0, distance: 1 };
    const Br = { angle: A.angleTo(B), distance: B.length() };
    const Cr = { angle: A.angleTo(C), distance: C.length() };
    const Dr = { angle: A.angleTo(D), distance: D.length() };

    // apply radial coordinates as transformations of
    // the previousNode.knot around the rotationAxis through the arcCenter
    const toOrigin = arcCenter.clone().negate();

    // pointless calculation that applies an identity transformaton to previousNode.knot (rotate 0°, multiply length by 1)
    const firstKnot = previousNode.knot
      .clone()
      .add(toOrigin)
      .applyAxisAngle(rotationAxis, Ar.angle)
      .multiplyScalar(Ar.distance)
      .add(arcCenter);

    // this will apply to the previousNode.controlAfter point
    const firstControl = previousNode.knot
      .clone()
      .add(toOrigin)
      .applyAxisAngle(rotationAxis, Br.angle)
      .multiplyScalar(Br.distance)
      .add(arcCenter);
    previousNode.controlAfter = firstControl;

    // this will apply to the previousNode.controlAfter point
    const secondControl = previousNode.knot
      .clone()
      .add(toOrigin)
      .applyAxisAngle(rotationAxis, Cr.angle)
      .multiplyScalar(Cr.distance)
      .add(arcCenter);

    // this will apply to the previousNode.controlAfter point
    const secondKnot = previousNode.knot
      .clone()
      .add(toOrigin)
      .applyAxisAngle(rotationAxis, Dr.angle)
      .multiplyScalar(Dr.distance)
      .add(arcCenter);

    const node = new SplineNode(secondKnot, secondControl, mirror(secondControl, secondKnot));
    this.nodes.push(node);
    return this;
  }

  /**
   * Attach and position a decoration at last node's knot.
   * @todo missing logic
   *
   * @param {THREE.Group} decoration `THREE.Group` to be attached.
   * @param {Number} angle `Number` angle from `lookAt` direction of the last node in radians.
   * @param {Number} orientation `Number` angle around the `lookAt` direction of the last node in radians.
   * @param {THREE.Vector3} offset `THREE.Vector3` position vector in milimeters, where the `lookAt` direction is used as the z axis.
   * @returns {Tube} `Tube` itself for chaining.
   */
  attach(decoration, angle = 0, orientation = 0, offset = new THREE.Vector3(0, 0, 0)) {
    return this;
  }

  /**
   * Sets the tube material, and - if a curve is provided, adjusts roughness
   * texture tiling according to curve length.
   * @param {THREE.Material} material
   * @param {THREE.CurvePath} curve
   */
  setTubeMaterial(material, curve) {
    this.material = material;
    if (curve) {
    }
  }

  /**
   * Generate the 3D object that can be added to the `THREE.Scene`.
   * @todo missing logic
   *
   * @param {THREE.Material} [material] `THREE.Material` used on the generated meshes (decorations and helpers should have their own materials already).
   * @returns {THREE.Group} `THREE.Group` a constructed group of tubes, decorations and helpers.
   */
  generate() {
    const group = new THREE.Group();

    // generate the tube mesh
    const curve = this.createCurve();
    const length = curve.getCurveLengths().reduce((sum, l) => sum + l, 0);
    const geometry = new THREE.TubeGeometry(
      curve,
      Math.round(length / 2),
      this.tubeRadius,
      30,
      false
    );

    const surfaceImperfectionsRoughness = this.assetLibrary.getTexture(
      "surface_imperfections_roughness"
    );
    surfaceImperfectionsRoughness.wrapT = THREE.RepeatWrapping;
    surfaceImperfectionsRoughness.wrapS = THREE.RepeatWrapping;
    //surfaceImperfectionsRoughness.repeat.set(20, length / 300);

    const l = 20;
    const r = 4;
    surfaceImperfectionsRoughness.repeat.set(length / l, this.tubeRadius / r);

    const surfaceImperfectionsNormals = this.assetLibrary.getTexture(
      "surface_imperfections_normals"
    );
    surfaceImperfectionsNormals.wrapT = THREE.RepeatWrapping;
    surfaceImperfectionsNormals.wrapS = THREE.RepeatWrapping;
    surfaceImperfectionsNormals.repeat.set(length / l, this.tubeRadius / r);
    // console.log(length, length / l, this.tubeRadius / r);

    const material = this.tubeMaterial.clone();

    material.roughnessMap = surfaceImperfectionsRoughness;
    material.normalMap = surfaceImperfectionsNormals;

    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    // close the start of the tube
    const firstNode = this.nodes[0];
    const endcapGeometry = new THREE.CircleGeometry(this.tubeRadius, 30);
    const endcapStart = new THREE.Mesh(endcapGeometry, this.tubeMaterial.clone());
    endcapStart.castShadow = true;
    endcapStart.receiveShadow = true;
    endcapStart.material.roughnessMap = this.tubeMaterial.roughnessMap.clone();
    endcapStart.material.roughnessMap.repeat.set(1, 1);
    endcapStart.material.normalMap = this.tubeMaterial.normalMap.clone();
    endcapStart.material.normalMap.repeat.set(1, 1);
    endcapStart.position.set(firstNode.knot.x, firstNode.knot.y, firstNode.knot.z);
    endcapStart.lookAt(firstNode.controlBefore);
    group.add(endcapStart);

    // close the end of the tube
    const lastNode = this.nodes[this.nodes.length - 1];
    const endcapEnd = new THREE.Mesh(endcapGeometry, this.tubeMaterial.clone());
    endcapEnd.castShadow = true;
    endcapEnd.receiveShadow = true;
    endcapEnd.material.roughnessMap = this.tubeMaterial.roughnessMap.clone();
    endcapEnd.material.roughnessMap.repeat.set(1, 1);
    endcapEnd.material.normalMap = this.tubeMaterial.normalMap.clone();
    endcapEnd.material.normalMap.repeat.set(1, 1);
    endcapEnd.position.set(lastNode.knot.x, lastNode.knot.y, lastNode.knot.z);
    endcapEnd.lookAt(lastNode.controlAfter);
    group.add(endcapEnd);

    if (this.debug) {
      // debug spline
      const curveMaterial = this.assetLibrary.getMaterial("splineLine");
      const curveGeometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(50));
      const curveMesh = new THREE.LineSegments(curveGeometry, curveMaterial);
      curveMesh.renderOrder = 999;
      curveMesh.onBeforeRender = function (renderer) {
        renderer.clearDepth();
      };
      curveMesh.computeLineDistances();
      group.add(curveMesh);

      // debug spline nodes
      for (let n in this.nodes) {
        group.add(this.nodes[n].getDebug(this.assetLibrary));
      }
    }

    return group;
  }
}

export default Tube;
