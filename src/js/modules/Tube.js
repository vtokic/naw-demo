import("../typedef");
import * as THREE from "three";
import SplineNode from "./SplineNode";
import VectorHelper from "./helpers/VectorHelper.js";
import { in2mm, mirror } from "../util";
import { tubeType } from "../enum";

class Tube {
  /**
   * Abstract Object for generating a tube spline and the resulting tube model.
   *
   * @param {String} name label used to identify this object in the scene
   * @param {App} app Application infrastructure.
   * @param {Number} tubeDiameter `Number` diameter of the genrated tube in milimeters (defaults to in2mm(1.25)).
   */
  constructor(name, app, tubeDiameter = in2mm(1.25)) {
    this.name = "tube_" + name;
    this.app = app;
    /**
     * A library of preloaded and reusable assets
     * @type {AssetLibrary}
     */
    this.assetLibrary = app.assetLibrary;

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
    if (tubeDiameter === tubeType.THICK) {
      this.arcRadius = in2mm(4.5);
    } else if (tubeDiameter === tubeType.MEDIUM) {
      this.arcRadius = in2mm(3.5);
    } else if (tubeDiameter === tubeType.THIN) {
      this.arcRadius = in2mm(2.5);
    } else if (tubeDiameter === tubeType.BAR) {
      this.arcRadius = in2mm(1);
    } else {
      throw new Error("Unexpected tube diameter entered, cannot derive bend arc radius.");
    }

    /**
     * Array of `SplineNode`s that compose the spline.
     *
     * @type {SplineNode[]}
     */
    this.nodes = [];

    /**
     * Array of objects that inherit from the `Decoration` class.
     *
     * @type {Decoration[]}
     */
    this.decorations = [];

    /**
     * Material used on tubes;
     * @type {THREE.Material}
     */
    this.tubeMaterial = this.assetLibrary.getMaterial("aluSatin");

    /**
     * Flag that determines if spline and node helpers are added to the output.
     *
     * @type {Boolean}
     */
    this.debug = app.config.debug;
    this.splineNodeHelpers = app.config.splineNodeHelpers;
    this.splineHelper = app.config.splineHelper;
  }

  getNode(n = 0) {
    if (n > 0) {
      return this.nodes[n - 1];
    } else {
      return this.nodes[this.nodes.length + n - 1];
    }
  }

  /**
   * Create a single cubic bezier segment from two nodes.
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
   *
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
   * Set path origin that will be used as the first point of the first segment. Sets the first `SplineNode` in the nodes array.
   *
   * @param {THREE.Vector3} origin `THREE.Vector3` coordinates where the spline will start from.
   * @param {THREE.Vector3} lookAt `THREE.Vector3` defines how the start of the spline will be oriented.
   * @returns {Tube} `Tube` itself for chaining.
   */
  setOrigin(origin, lookAt) {
    const node = new SplineNode("origin", origin, undefined, lookAt);
    this.nodes.push(node);
    return this;
  }

  /**
   * Create a linear tube segment `distance` milimeters long
   * from previous node position and orientation.
   *
   * @param {Number} distance `Number` tube segment length.
   * @returns {Tube} `Tube` itself for chaining.
   */
  extend(label, distance) {
    const previousNode = this.nodes[this.nodes.length - 1];
    const unitDirection = previousNode.getOrientation();
    const knot = new THREE.Vector3()
      .copy(previousNode.knot)
      .add(unitDirection.clone().multiplyScalar(distance));
    const controlBefore = new THREE.Vector3()
      .copy(previousNode.knot)
      .add(unitDirection.clone().multiplyScalar(distance - 1));
    const controlAfter = new THREE.Vector3()
      .copy(previousNode.knot)
      .add(unitDirection.clone().multiplyScalar(distance + 1));

    const node = new SplineNode(label, knot, controlBefore, controlAfter);
    this.nodes.push(node);
    return this;
  }

  /**
   * Create and orient an arc from previous node's `knot` and `lookAt`.
   *
   * @param {Number} angle `Number` arc angle "θ" in radians.
   * @param {THREE.Vector3} orientation `THREE.Vector3` direction to bend towards.
   * @returns {Tube} `Tube` itself for chaining.
   */
  arc(label, angle, orientation) {
    // make sure that the entered orientation is a unit vector
    orientation.normalize();

    const previousNode = this.getNode();
    const unitDirection = previousNode.getOrientation();

    // axis that is the normal of rotations
    const rotationAxis = unitDirection.clone().cross(orientation).normalize();

    // bend arc center (relative to start node)
    const arcCenter = unitDirection
      .clone()
      .applyAxisAngle(rotationAxis, Math.PI / 2)
      .multiplyScalar(this.arcRadius)
      .add(previousNode.knot);

    // Solve in 2D.

    const f = (4 / 3) * Math.tan(angle / 4);

    const A = new THREE.Vector2(1, 0);
    const B = new THREE.Vector2(1, f);
    const C = new THREE.Vector2(
      Math.cos(angle) + f * Math.sin(angle),
      Math.sin(angle) - f * Math.cos(angle)
    );
    const D = new THREE.Vector2(Math.cos(angle), Math.sin(angle));

    // convert 2D to radial coordinates
    //// No need to solve for `Ar` cause it ends up being an identity transformaton
    //// to previousNode.knot - (rotate by 0°, multiply length by 1).
    //// I'll leave the code in comments for completeness (or for archaeologists I guess).
    //// -- Barney

    // const Ar = { angle: 0, distance: 1 }; // identity
    const Br = { angle: A.angleTo(B), distance: B.length() };
    const Cr = { angle: A.angleTo(C), distance: C.length() };
    const Dr = { angle: A.angleTo(D), distance: D.length() };

    // apply radial coordinates as transformations of
    // the previousNode.knot around the rotationAxis through the arcCenter

    const toOrigin = arcCenter.clone().negate();

    /* // pointless calculation
    const firstKnot = previousNode.knot
      .clone()
      .add(toOrigin)
      .applyAxisAngle(rotationAxis, Ar.angle)
      .multiplyScalar(Ar.distance)
      .add(arcCenter);
    */

    // this will apply to the previousNode.controlAfter point
    const firstControl = previousNode.knot
      .clone()
      .add(toOrigin)
      .applyAxisAngle(rotationAxis, Br.angle)
      .multiplyScalar(Br.distance)
      .add(arcCenter);
    previousNode.controlAfter = firstControl;

    // this will become the controlBefore of the new node
    const secondControl = previousNode.knot
      .clone()
      .add(toOrigin)
      .applyAxisAngle(rotationAxis, Cr.angle)
      .multiplyScalar(Cr.distance)
      .add(arcCenter);

    // this will become the knot of the new node
    const secondKnot = previousNode.knot
      .clone()
      .add(toOrigin)
      .applyAxisAngle(rotationAxis, Dr.angle)
      .multiplyScalar(Dr.distance)
      .add(arcCenter);

    new VectorHelper(
      arcCenter.clone().negate().add(previousNode.knot.clone()),
      arcCenter,
      0xffffff,
      this.app
    );
    new VectorHelper(
      arcCenter.clone().negate().add(secondKnot.clone()),
      arcCenter,
      0xffffff,
      this.app
    );

    const node = new SplineNode(label, secondKnot, secondControl);
    this.nodes.push(node);
    return this;
  }

  /**
   * Attach and position a decoration at last node's knot.
   *
   * @param {Decoration} decoration `Decoration` to be attached.
   * @returns {Tube} `Tube` itself for chaining.
   */
  attach(decoration) {
    this.decorations.push(decoration);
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
   *
   * @param {THREE.Material} [material] `THREE.Material` used on the generated meshes (decorations and helpers should have their own materials already).
   * @returns {THREE.Group} `THREE.Group` a constructed group of tubes, decorations and helpers.
   */
  generate() {
    const group = new THREE.Group();
    group.name = this.name;

    // generate the tube mesh
    const curve = this.createCurve();
    const length = curve.getCurveLengths().reduce((sum, l) => sum + l, 0);
    const geometry = new THREE.TubeGeometry(
      curve,
      Math.round(length / 20),
      this.tubeRadius,
      30,
      false
    );

    const surfaceImperfectionsRoughness = this.assetLibrary.getTexture(
      "surface_imperfections_roughness"
    );
    surfaceImperfectionsRoughness.wrapT = THREE.RepeatWrapping;
    surfaceImperfectionsRoughness.wrapS = THREE.RepeatWrapping;

    const r = 4;
    surfaceImperfectionsRoughness.repeat.set(20, this.tubeRadius / r);

    const surfaceImperfectionsNormals = this.assetLibrary.getTexture(
      "surface_imperfections_normals"
    );
    surfaceImperfectionsNormals.wrapT = THREE.RepeatWrapping;
    surfaceImperfectionsNormals.wrapS = THREE.RepeatWrapping;
    surfaceImperfectionsNormals.repeat.set(20, this.tubeRadius / r);

    const material = this.tubeMaterial.clone();

    material.roughnessMap = surfaceImperfectionsRoughness;
    material.normalMap = surfaceImperfectionsNormals;

    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = "tube";
    group.add(mesh);

    mesh.wrapT = THREE.RepeatWrapping;
    mesh.wrapS = THREE.RepeatWrapping;
    mesh.repeat = new THREE.Vector2().set(20, this.tubeRadius / r);

    // close the start of the tube
    const firstNode = this.nodes[0];
    const endcapGeometry = new THREE.CircleGeometry(this.tubeRadius, 30);
    const endcapStart = new THREE.Mesh(endcapGeometry, this.tubeMaterial.clone());
    endcapStart.castShadow = true;
    endcapStart.receiveShadow = true;
    if (this.tubeMaterial.roughnessMap) {
      endcapStart.material.roughnessMap = this.tubeMaterial.roughnessMap.clone();
      endcapStart.material.roughnessMap.repeat.set(1, 1);
    }
    if (this.tubeMaterial.normalMap) {
      endcapStart.material.normalMap = this.tubeMaterial.normalMap.clone();
      endcapStart.material.normalMap.repeat.set(1, 1);
    }
    endcapStart.position.set(firstNode.knot.x, firstNode.knot.y, firstNode.knot.z);
    endcapStart.lookAt(firstNode.controlBefore);
    group.add(endcapStart);

    // close the end of the tube
    const lastNode = this.nodes[this.nodes.length - 1];
    const endcapEnd = new THREE.Mesh(endcapGeometry, this.tubeMaterial.clone());
    endcapEnd.castShadow = true;
    endcapEnd.receiveShadow = true;
    if (this.tubeMaterial.roughnessMap) {
      endcapEnd.material.roughnessMap = this.tubeMaterial.roughnessMap.clone();
      endcapEnd.material.roughnessMap.repeat.set(1, 1);
    }
    if (this.tubeMaterial.normalMap) {
      endcapEnd.material.normalMap = this.tubeMaterial.normalMap.clone();
      endcapEnd.material.normalMap.repeat.set(1, 1);
    }
    endcapEnd.position.set(lastNode.knot.x, lastNode.knot.y, lastNode.knot.z);
    endcapEnd.lookAt(lastNode.controlAfter);
    group.add(endcapEnd);

    // attach decorations
    for (let i in this.decorations) {
      group.add(this.decorations[i].model.clone());
    }

    const debugGroup = new THREE.Group();
    if (this.debug) {
      if (this.splineHelper) {
        // debug spline
        const curveMaterial = this.assetLibrary.getMaterial("splineLine");
        const curveGeometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(50));
        const curveMesh = new THREE.LineSegments(curveGeometry, curveMaterial);
        curveMesh.computeLineDistances();
        debugGroup.add(curveMesh);
      }

      if (this.splineNodeHelpers) {
        // debug spline nodes
        for (let n in this.nodes) {
          debugGroup.add(this.nodes[n].getDebug(this.assetLibrary));
        }
      }
      return [group, debugGroup];
    }

    return [group];
  }
}

export default Tube;
