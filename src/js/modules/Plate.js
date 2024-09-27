import("../typedef");
import * as THREE from "three";
import { LoopSubdivision } from "three-subdivide";
import SplineNode from "./SplineNode";
import VectorHelper from "./helpers/VectorHelper.js";
import { deg2rad, in2mm, yAxis, zAxis } from "../util.js";
import * as BufferGeometryUtils from "three/addons/utils/BufferGeometryUtils.js";

class Plate {
  /**
   * Abstract Object for generating a plate outline spline and the extruded plate from it.
   * Adapted from the `Tube` class
   *
   * @param {String} name label used to identify this object in the scene
   * @param {App} app Application infrastructure.
   */
  constructor(name, app) {
    this.name = "plate_" + name;
    this.app = app;
    /**
     * A library of preloaded and reusable assets
     * @type {AssetLibrary}
     */
    this.assetLibrary = app.assetLibrary;

    /**
     * plate thickness in mm
     * @type {Number}
     */
    this.thickness = 3;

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
    this.plateMaterial = this.assetLibrary.getMaterial("zincSteel");

    this.plateOptions = {
      steps: 1,
      depth: this.thickness - 1,
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 0.5,
      bevelOffset: -0.5,
      bevelSegments: 1,
    };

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
   * Create a 2D shape from nodes.
   *
   * @returns {THREE.Shape} `THREE.CurvePath` collection of curves.
   */
  createShape(pointcount) {
    const plateShape = new THREE.Shape();
    plateShape.moveTo(this.nodes[0].knot.x, this.nodes[0].knot.z);
    for (let n = 1; n < this.nodes.length; n++) {
      plateShape.bezierCurveTo(
        this.nodes[n - 1].controlAfter.x,
        this.nodes[n - 1].controlAfter.z,
        this.nodes[n].controlBefore.x,
        this.nodes[n].controlBefore.z,
        this.nodes[n].knot.x,
        this.nodes[n].knot.z
      );
    }
    plateShape.autoClose = true;
    return new THREE.Shape(plateShape.extractPoints(pointcount).shape);
  }

  /**
   * Set path origin that will be used as the first point of the first segment. Sets the first `SplineNode` in the nodes array.
   *
   * @param {THREE.Vector3} origin `THREE.Vector3` coordinates where the spline will start from.
   * @param {THREE.Vector3} lookAt `THREE.Vector3` defines how the start of the spline will be oriented.
   * @returns {Plate} `Tube` itself for chaining.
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
   * @returns {Plate} `Tube` itself for chaining.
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
   * @param {Number} radius `Number` arc radius in milimeters.
   * @param {Number} angle `Number` arc angle "θ" in radians.
   * @param {THREE.Vector3} orientation `THREE.Vector3` direction to bend towards.
   * @returns {Plate} `Tube` itself for chaining.
   */
  arc(label, radius, angle, orientation) {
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
      .multiplyScalar(radius)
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
   * @returns {Plate} `Tube` itself for chaining.
   */
  attach(decoration) {
    this.decorations.push(decoration);
    return this;
  }

  /**
   * Generate the 3D object that can be added to the `THREE.Scene`.
   *
   * @param {THREE.Material} [material] `THREE.Material` used on the generated meshes (decorations and helpers should have their own materials already).
   * @returns {THREE.Group} `THREE.Group` a constructed group of tubes, decorations and helpers.
   */
  generate(smooth = false, pointcount = 50) {
    const group = new THREE.Group();
    group.name = this.name;

    // generate the tube mesh
    const shape = this.createShape(pointcount);

    const split_geometry = new THREE.ExtrudeGeometry(shape, this.plateOptions);
    split_geometry.deleteAttribute("normal");
    let geometry = BufferGeometryUtils.mergeVertices(split_geometry);
    if (smooth) {
      const smooth_geometry = LoopSubdivision.modify(geometry, 3, {
        split: true,
        uvSmooth: true,
        preserveEdges: false,
        flatOnly: false,
        flatShading: false,
        textured: true,
        wireframe: false,
      });
      geometry = smooth_geometry;
    }

    geometry.computeVertexNormals();
    this.resetUVs(geometry);
    geometry.rotateX(deg2rad(90));

    const mesh = new THREE.Mesh(geometry, this.plateMaterial);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = "plate";
    group.add(mesh);

    // attach decorations
    for (let i in this.decorations) {
      group.add(this.decorations[i].model.clone());
    }

    const debugGroup = new THREE.Group();
    if (this.debug) {
      if (this.splineHelper) {
        // debug spline
        const curveMaterial = this.assetLibrary.getMaterial("splineLine");
        const curveGeometry = new THREE.BufferGeometry().setFromPoints(
          shape.extractPoints(50).shape
        );
        curveGeometry.rotateX(deg2rad(90));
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

  resetUVs(geometry) {
    resetUVs(geometry);
  }
}

export default Plate;

function resetUVs(geometry) {
  var pos = geometry.getAttribute("position"),
    nor = geometry.getAttribute("normal"),
    uvs = geometry.getAttribute("uv");

  for (var i = 0; i < pos.count; i++) {
    var x = 0,
      y = 0;

    var nx = Math.abs(nor.getX(i)),
      ny = Math.abs(nor.getY(i)),
      nz = Math.abs(nor.getZ(i));

    // if facing X
    if (nx >= ny && nx >= nz) {
      x = pos.getZ(i);
      y = pos.getY(i);
    }

    // if facing Y
    if (ny >= nx && ny >= nz) {
      x = pos.getX(i);
      y = pos.getZ(i);
    }

    // if facing Z
    if (nz >= nx && nz >= ny) {
      x = pos.getX(i);
      y = pos.getY(i);
    }

    uvs.setXY(i, x, y);
  }
}
