import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import Plate from "../Plate";
import SplineNode from "../SplineNode";
import {deg2rad, in2mm, mm2in, origin, rad2deg, xAxis, yAxis, zAxis} from "../../util";
import {tubeType} from "../../enum";
import * as BufferGeometryUtils from "three/addons/utils/BufferGeometryUtils.js";
import VectorHelper from "../helpers/VectorHelper";
import {SUBTRACTION, Brush, Evaluator} from "three-bvh-csg";

/**
 * Plate class for generating the clothes guard geometry from calculated points
 */
class ClothesGuardPlate extends Plate {
  /**
   * Creates a plate for the clothes guard based on calculated intersection points
   * @param {Object} pointA Backrest intersection point
   * @param {Object} pointB Seat intersection point
   * @param {Object} pointD Extension from corner towards seat
   * @param {Object} pointE Extension from corner towards backrest
   * @param {Object} wheelCenter Wheel center coordinates
   * @param {Number} wheelRadius Wheel radius
   * @param {App} app Application infrastructure
   */
  constructor(points, app) {
    super("clothes_guard", app);

    this.plateMaterial = app.assetLibrary.getMaterial("shinyABS");

    // Convert YZ coordinates to XZ for Plate's 2D shape creation
    // Y becomes X, Z stays Z
    const convertPoint = (p) => new THREE.Vector3(p.y, 0, p.z);

    let {pointA, pointAstar, pointB, pointBstar, pointC, pointD, pointE, wheelCenter, wheelRadius} = points;

    pointA = convertPoint(pointA);
    pointAstar = convertPoint(pointAstar);
    pointB = convertPoint(pointB);
    pointBstar = convertPoint(pointBstar);
    pointC = convertPoint(pointC);
    pointD = convertPoint(pointD);
    pointE = convertPoint(pointE);
    wheelCenter = convertPoint(wheelCenter);

    const roundoverRadius = in2mm(0.5);

    // get roundover at A
    const roundoverA = arch_roundover(wheelCenter, wheelRadius, pointA, pointAstar, roundoverRadius, xAxis().applyAxisAngle(yAxis(-1), deg2rad(45)));

    // get roundover at B
    const roundoverB = arch_roundover(wheelCenter, wheelRadius, pointB, pointBstar, roundoverRadius, zAxis().applyAxisAngle(yAxis(1), deg2rad(65)));

    const inA = roundoverA.chordTangentPoint.clone();
    const outA = roundoverA.arcTangentPoint.clone();
    const inB = roundoverB.arcTangentPoint.clone();
    const outB = roundoverB.chordTangentPoint.clone();

    // Start from point D
    this.setOrigin(pointD, pointE);
    const nodeD = this.getNode();
    nodeD.controlAfter = pointE.clone();
    nodeD.stubAfter();

    this.extend("clipped", pointD.distanceTo(pointE));
    const nodeE = this.getNode();
    nodeE.controlAfter = inA.clone();
    nodeE.stubAfter();

    this.extend("back", pointE.distanceTo(inA));
    const nodeA = this.getNode();
    nodeA.alignAfter();

    this.arc("roundover A", roundoverRadius, roundoverA.angle, zAxis(1));
    const nodeOutA = this.getNode();
    // nodeOutA.controlAfter = inB.clone();
    nodeOutA.alignAfter();

    const wheelSpoke1 = new THREE.Vector3(0, 0, 0).copy(outA).sub(wheelCenter);
    const wheelSpoke2 = new THREE.Vector3(0, 0, 0).copy(inB).sub(wheelCenter);
    this.getHelp = function () {
      const spokeHelper1 = new VectorHelper(wheelSpoke1, wheelCenter, 0x00ff00, app);
      const spokeHelper2 = new VectorHelper(wheelSpoke2, wheelCenter, 0x0000ff, app);
      const dirHelper = new VectorHelper(zAxis().applyAxisAngle(yAxis(1), deg2rad(45)).multiplyScalar(10), inB, 0xffff00, app);
      return [spokeHelper1, spokeHelper2, dirHelper];
    };

    const angle = wheelSpoke2.angleTo(wheelSpoke1);

    this.arc("arc", wheelRadius, angle, xAxis(-1));
    //    this.extend("arc", A.distanceTo(inB));
    const nodeOutB = this.getNode();

    // Calculate cubic Bezier control points to approximate the circular arc from A to B
    // this.calculateArcControlPoints(nodeOutA, nodeOutB, wheelCenter, wheelRadius);
    nodeOutB.alignAfter();

    this.arc("roundover B", roundoverRadius, roundoverB.angle, xAxis(-1));
  }

  /**
   * Creates a CurvePath from the constructed spline nodes
   * @returns {THREE.CurvePath} The spline path that can be used for extrusion
   */
  getSpline() {
    const curve = new THREE.CurvePath();

    // Configuration for lining extensions
    const prependDistance = in2mm(0.6); //  extension at start
    const appendDistance = in2mm(2.4); //  extension at end

    // Create extended nodes array
    const extendedNodes = [...this.nodes];

    if (this.nodes.length >= 2) {
      const firstNode = this.nodes[0];
      const lastNode = this.nodes[this.nodes.length - 1];

      // Prepend a node: 1 inch from first node towards last node
      const directionToLast = new THREE.Vector3().subVectors(lastNode.knot, firstNode.knot).normalize();
      const prependedKnot = firstNode.knot.clone().add(directionToLast.multiplyScalar(prependDistance));
      const prependedNode = new SplineNode("prepended_lining", prependedKnot, undefined, prependedKnot.clone().add(directionToLast));
      extendedNodes.unshift(prependedNode);

      // Append a node: start from last node towards first node, but stop 3 inches short
      const directionToFirst = new THREE.Vector3().subVectors(firstNode.knot, lastNode.knot).normalize();
      const totalDistance = firstNode.knot.distanceTo(lastNode.knot);
      const appendedKnot = lastNode.knot.clone().add(directionToFirst.multiplyScalar(totalDistance - appendDistance));
      const appendedNode = new SplineNode("appended_lining", appendedKnot, undefined, appendedKnot.clone().add(directionToFirst));
      extendedNodes.push(appendedNode);
    }

    // Create curve segments from all sequential pairs of extended nodes
    for (let n = 0; n < extendedNodes.length - 1; n++) {
      const curveSegment = this.createCurveSegment(extendedNodes[n], extendedNodes[n + 1]);
      curve.add(curveSegment);
    }

    return curve;
  }
  /**
   * Create a single cubic bezier segment from two nodes.
   *
   * @param {SplineNode} nodeIN `SplineNode` node to curve from.
   * @param {SplineNode} nodeOUT `SplineNode` node to curve to.
   * @returns {THREE.CubicBezierCurve3}  `THREE.CubicBezierCurve3` generated curve.
   */
  createCurveSegment(nodeIN, nodeOUT) {
    const curvePoints = [nodeIN.knot.clone(), nodeIN.controlAfter.clone(), nodeOUT.controlBefore.clone(), nodeOUT.knot.clone()];
    const curveSegment = new THREE.CubicBezierCurve3(curvePoints[0], curvePoints[1], curvePoints[2], curvePoints[3]);
    return curveSegment;
  }

  /**
   * Calculates cubic Bezier control points to approximate a circular arc
   * @param {SplineNode} nodeA Starting node of the arc
   * @param {SplineNode} nodeB Ending node of the arc
   * @param {THREE.Vector3} wheelCenter Center of the wheel circle
   * @param {Number} wheelRadius Radius of the wheel
   */
  calculateArcControlPoints(nodeA, nodeB, wheelCenter, wheelRadius) {
    // Convert back from XZ to YZ coordinate system for calculations
    const pointA = new THREE.Vector3(nodeA.knot.y, nodeA.knot.x, nodeA.knot.z);
    const pointB = new THREE.Vector3(nodeB.knot.y, nodeB.knot.x, nodeB.knot.z);
    const center = new THREE.Vector3(wheelCenter.y, wheelCenter.x, wheelCenter.z);

    // Calculate vectors from center to arc endpoints
    const vectorA = pointA.clone().sub(center).normalize();
    const vectorB = pointB.clone().sub(center).normalize();

    // Calculate the angle of the arc
    const dotProduct = vectorA.dot(vectorB);
    const arcAngle = Math.acos(Math.max(-1, Math.min(1, dotProduct)));

    // Calculate tangent vectors at A and B (perpendicular to radius vectors)
    // For a counterclockwise arc in YZ plane, tangent at A points in direction of increasing angle
    // The tangent is perpendicular to the radius vector in the YZ plane
    const tangentA = new THREE.Vector3(0, -vectorA.z, vectorA.y).normalize();
    const tangentB = new THREE.Vector3(0, -vectorB.z, vectorB.y).normalize();

    // Check if we need to reverse tangent directions based on arc direction
    const crossProduct = new THREE.Vector3().crossVectors(vectorA, vectorB);
    if (crossProduct.x < 0) {
      // Arc goes clockwise, reverse tangent directions
      tangentA.multiplyScalar(-1);
      tangentB.multiplyScalar(-1);
    }

    // Calculate control point distance using the standard formula for cubic Bezier arc approximation
    // For small angles: distance ≈ (4/3) * tan(angle/4) * radius
    // For better approximation across larger angles, we use: distance = (4/3) * tan(angle/4) * radius
    const controlDistance = (4 / 3) * Math.tan(arcAngle / 4) * wheelRadius;

    // Calculate control points in YZ space
    const controlA = pointA.clone().add(tangentA.multiplyScalar(controlDistance));
    const controlB = pointB.clone().sub(tangentB.multiplyScalar(controlDistance));

    // Convert back to XZ coordinate system for the Plate nodes
    nodeA.controlAfter = new THREE.Vector3(controlA.y, controlA.x, controlA.z);
    nodeB.controlBefore = new THREE.Vector3(controlB.y, controlB.x, controlB.z);
  }
}

/**
 * Class for extruding a 2D shape along a 3D spline path
 */
class SplineExtruder {
  /**
   * Creates a mesh by extruding a shape along a path
   * @param {THREE.Shape} shapeSpline 2D shape to extrude
   * @param {THREE.CurvePath} pathSpline 3D path to extrude along
   * @param {THREE.Material} material Material for the resulting mesh
   * @param {Object} options Extrusion options
   */
  constructor(shapeSpline, pathSpline, material) {
    this.shapeSpline = shapeSpline;
    this.pathSpline = pathSpline;
    this.material = material;

    // Default options
    this.options = {
      steps: 50,
      curveSegments: 50,
      bevelEnabled: false,
      extrudePath: pathSpline,
    };
  }

  /**
   * Creates the extruded mesh
   * @returns {THREE.Mesh} The resulting extruded mesh
   */
  createMesh() {
    this.options.steps = Math.ceil(this.shapeSpline.getCurveLengths().reduce((sum, l) => sum + l, 0) * 2);
    const split_geometry = new THREE.ExtrudeGeometry(this.shapeSpline, this.options);
    split_geometry.deleteAttribute("normal");
    let geometry = BufferGeometryUtils.mergeVertices(split_geometry);
    geometry.computeVertexNormals();
    this.resetUVs(geometry);

    const mesh = new THREE.Mesh(geometry, this.material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    return mesh;
  }

  resetUVs(geometry) {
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

  /**
   * Static helper method to create a rounded rectangular shape
   * @param {number} width Width of the rectangle
   * @param {number} height Height of the rectangle
   * @param {number} radius Corner radius (default: width/8)
   * @returns {THREE.Shape} Rounded rectangular shape
   */
  static createRectangleShape(width, height, radius = null) {
    if (radius === null) {
      radius = Math.min(width, height) / 3; // Default to 1/8 of the smaller dimension
    }

    const shape = new THREE.Shape();
    const x = width / 2;
    const y = height / 2;

    // Start at bottom-left corner (after radius)
    shape.moveTo(-x + radius, -y);

    // Bottom edge
    shape.lineTo(x - radius, -y);

    // Bottom-right corner
    shape.quadraticCurveTo(x, -y, x, -y + radius);

    // Right edge
    shape.lineTo(x, y - radius);

    // Top-right corner
    shape.quadraticCurveTo(x, y, x - radius, y);

    // Top edge
    shape.lineTo(-x + radius, y);

    // Top-left corner
    shape.quadraticCurveTo(-x, y, -x, y - radius);

    // Left edge
    shape.lineTo(-x, -y + radius);

    // Bottom-left corner
    shape.quadraticCurveTo(-x, -y, -x + radius, -y);

    return shape;
  }

  /**
   * Static helper method to create a circular shape
   * @param {number} radius Radius of the circle
   * @param {number} segments Number of segments (default 32)
   * @returns {THREE.Shape} Circular shape
   */
  static createCircleShape(radius, segments = 32) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, radius, 0, Math.PI * 2, false);
    return shape;
  }
}

class ClothesGuard extends Decoration {
  /**
   * @todo camber riser and clothes guard need to be separate decorators (guard including mount)
   * @todo collect garbage
   * @todo document the `ClothesGuard` class
   * @todo rewrite to be guard only
   * @param {App} app Application infrastructure.
   * @param {Number} seatAngle Seat to ground angle in radians.
   * @param {Number} b distance from origin along frame
   */
  constructor(app, seatAngle, b) {
    super("clothesguard", app);

    this.useModel();

    const point = zAxis()
      .applyAxisAngle(xAxis(), -seatAngle)
      .multiplyScalar(b)
      .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2));

    // Create the procedurally generated clothes guard mesh
    const clothesGuardMesh = this.createClothesGuardMesh(app, seatAngle, b);
    this.model.add(clothesGuardMesh);
    app.garbageCollector.rememberObject3D(clothesGuardMesh);

    // Create the new Plate-based guard mesh
    const points = this.calculateClothesGuardPoints(app, seatAngle, b);
    const clothesGuardPlate = new ClothesGuardPlate(points, app);
    app.garbageCollector.rememberDisposable(clothesGuardPlate);

    clothesGuardPlate.plateOptions = {
      steps: 1,
      depth: in2mm(0.125) - 1, // 1/4 inch thickness
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 1,
      bevelOffset: 0,
      bevelSegments: 1,
    };

    const [rawPlateModel, plateDebug, plateMeshData] = clothesGuardPlate.generate(false, 50);

    /**
     * punch bolt holes in the plate
     */

    let plateModel = new Brush(plateMeshData.geometry, app.assetLibrary.getMaterial("roughABS"));
    plateModel.updateWorldMatrix();

    const evaluator = new Evaluator();

    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < Math.min(6 - i + 1, 6); j++) {
        const punch = new Brush(new THREE.CylinderGeometry(in2mm(0.125), in2mm(0.125), 50, 32), app.assetLibrary.getMaterial("roughABS"));
        punch.position.x += in2mm(1.2 + 0.125 + i * 0.5);
        punch.position.z += in2mm(-0.7 - 0.125 + j * 0.5);
        punch.updateWorldMatrix();
        plateModel = evaluator.evaluate(plateModel, punch, SUBTRACTION);
      }
    }
    // const plateModel = rawPlateModel;

    /* end punch bolt holes in the plate */

    // Rotate 90 degrees around Z axis since our coordinates were YZ but Plate expects XZ
    plateModel.name = "procedural_guard";
    plateModel.rotateZ(deg2rad(90));
    plateDebug.rotateZ(deg2rad(90));
    plateModel.position.x += 26.1;
    this.model.add(plateModel);
    // this.model.add(plateDebug);

    // smooth side
    const smoothPlateModel = plateModel.clone();
    smoothPlateModel.name = "smooth_guard";
    smoothPlateModel.position.x -= 0.1;
    smoothPlateModel.material = app.assetLibrary.getMaterial("shinyABS");
    this.model.add(smoothPlateModel);

    // Create lining using SplineExtruder
    const guardSpline = clothesGuardPlate.getSpline();
    const liningShape = SplineExtruder.createRectangleShape(in2mm(0.3), in2mm(0.3));
    const liningMaterial = app.assetLibrary.getMaterial("rubberLining");
    const splineExtruder = new SplineExtruder(liningShape, guardSpline, liningMaterial);

    const liningMesh = splineExtruder.createMesh();
    liningMesh.name = "procedural_lining";
    liningMesh.rotateZ(deg2rad(90));
    liningMesh.position.x += 27;

    this.model.add(liningMesh);
    app.garbageCollector.rememberObject3D(liningMesh);

    const debugMaterial = new THREE.MeshBasicMaterial({
      color: 0xff0000,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3,
    });

    const debugMaterial2 = new THREE.MeshBasicMaterial({
      color: 0x00ff00,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3,
    });

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
      } else if (object3D.name && object3D.name === "lining") {
        object3D.material = app.assetLibrary.getMaterial("rubberLining");
        object3D.visible = false;
      } else if (object3D.name && object3D.name === "guard") {
        object3D.material = app.assetLibrary.getMaterial("shinyABS");
        object3D.visible = false;
      } else if (object3D.name && object3D.name === "popsicle") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "riser") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "textured") {
        // object3D.material = app.assetLibrary.getMaterial("roughABS");
        object3D.material = debugMaterial;
        object3D.visible = false;
      } else if (object3D.name && object3D.name === "generatedClothesGuard") {
        object3D.material = app.assetLibrary.getMaterial("roughABS");
        object3D.material = debugMaterial2;
        object3D.visible = false;
      } else if (object3D.name && object3D.name === "wheelCircle") {
        object3D.material = debugMaterial;
      } else if (object3D.name && object3D.name === "seatPlane") {
        object3D.material = debugMaterial;
      } else if (object3D.name && object3D.name === "backrestPlane") {
        object3D.material = debugMaterial;
      }
    });

    this.model.rotateX(-seatAngle);

    this.attachAt(point);
  }

  /**
   * Calculates the three key points (A, B, C) that define the clothes guard geometry
   * @param {App} app Application infrastructure
   * @param {Number} seatAngle Seat to ground angle in radians
   * @param {Number} b distance from origin along frame
   * @returns {Object} Object containing points A (backrest intersection), B (seat intersection), C (corner), D, E, wheelCenter, and wheelRadius
   */
  calculateClothesGuardPoints(app, seatAngle, b) {
    // Calculate wheel center and radius using same logic as createWheelCircle
    const hubWidth = in2mm(3);
    const angleExtension = Math.sin(app.parameters.rearWheelCamber) * (app.parameters.rearWheelDiameter / 2);
    const wheelModelOffset = in2mm(0.5);

    const axle = new THREE.Vector3(
      (+app.parameters.rearSeatWidth + hubWidth) / 2 + app.parameters.rearWheelSpacing - 10 + angleExtension - wheelModelOffset,
      -(app.parameters.rearSeatHeight - tubeType.THICK / 2) + app.parameters.rearWheelDiameter / 2,
      app.parameters.centerOfGravity
    );

    const wheelRadius = app.parameters.rearWheelDiameter / 2;

    // Transform wheel position to ClothesGuard local coordinates
    const point = zAxis()
      .applyAxisAngle(xAxis(), -seatAngle)
      .multiplyScalar(b)
      .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2));

    const wheelRelativePosition = axle.clone().sub(point);
    wheelRelativePosition.applyAxisAngle(xAxis(), seatAngle);
    const wheelCenter = wheelRelativePosition;

    // Calculate seat plane position and normal
    const seatThicknessOffset = tubeType.THICK / 2 + in2mm(0.25);
    const seatPlaneWorldPosition = new THREE.Vector3(0, 0, 0).add(yAxis().applyAxisAngle(xAxis(), -seatAngle).multiplyScalar(seatThicknessOffset));
    const seatPlaneRelativePosition = seatPlaneWorldPosition.clone();
    seatPlaneRelativePosition.applyAxisAngle(xAxis(), seatAngle);
    const seatPlaneNormal = yAxis().applyAxisAngle(xAxis(), seatAngle);

    // Calculate backrest plane position and normal
    const backrestDistance = in2mm(2.65);
    const backDirection = zAxis(-1).applyAxisAngle(xAxis(), -seatAngle);
    const clothesGuardPosition = zAxis()
      .applyAxisAngle(xAxis(), -seatAngle)
      .multiplyScalar(b)
      .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2));
    const backrestPlaneWorldPosition = clothesGuardPosition.clone().add(backDirection.multiplyScalar(backrestDistance));
    const backrestPlanePos = backrestPlaneWorldPosition.clone().sub(point);
    backrestPlanePos.applyAxisAngle(xAxis(), seatAngle);
    const backrestPlaneNormal = zAxis().applyAxisAngle(xAxis(), seatAngle);

    // Find seat plane intersection with wheel circle (Point B)
    const wheelCenterToSeatPlane = wheelCenter.clone().sub(seatPlaneRelativePosition);
    const distanceToSeatPlane = wheelCenterToSeatPlane.dot(seatPlaneNormal);
    const projectedCenterOnSeat = wheelCenter.clone().sub(seatPlaneNormal.clone().multiplyScalar(distanceToSeatPlane));
    const seatChordHalfLength = Math.sqrt(wheelRadius * wheelRadius - distanceToSeatPlane * distanceToSeatPlane);
    const wheelPlaneNormal = new THREE.Vector3(1, 0, 0);
    const seatChordDirection = new THREE.Vector3().crossVectors(seatPlaneNormal, wheelPlaneNormal).normalize();
    const seatIntersection1 = projectedCenterOnSeat.clone().add(seatChordDirection.clone().multiplyScalar(seatChordHalfLength));
    const seatIntersection2 = projectedCenterOnSeat.clone().sub(seatChordDirection.clone().multiplyScalar(seatChordHalfLength));

    // Find backrest plane intersection with wheel circle (Point A)
    const wheelCenterToBackrestPlane = wheelCenter.clone().sub(backrestPlanePos);
    const distanceToBackrestPlane = wheelCenterToBackrestPlane.dot(backrestPlaneNormal);
    const projectedCenterOnBackrest = wheelCenter.clone().sub(backrestPlaneNormal.clone().multiplyScalar(distanceToBackrestPlane));
    const backrestChordHalfLength = Math.sqrt(wheelRadius * wheelRadius - distanceToBackrestPlane * distanceToBackrestPlane);
    const backrestChordDirection = new THREE.Vector3().crossVectors(backrestPlaneNormal, wheelPlaneNormal).normalize();
    const backrestIntersection1 = projectedCenterOnBackrest.clone().add(backrestChordDirection.clone().multiplyScalar(backrestChordHalfLength));
    const backrestIntersection2 = projectedCenterOnBackrest.clone().sub(backrestChordDirection.clone().multiplyScalar(backrestChordHalfLength));

    // Choose intersections that create the front segment (typically upper portion)
    const pointB = seatIntersection1.z > seatIntersection2.z ? seatIntersection1 : seatIntersection2;
    const pointBstar = seatIntersection1.z <= seatIntersection2.z ? seatIntersection1 : seatIntersection2;
    const pointA = backrestIntersection1.y > backrestIntersection2.y ? backrestIntersection1 : backrestIntersection2;
    const pointAstar = backrestIntersection1.y <= backrestIntersection2.y ? backrestIntersection1 : backrestIntersection2;

    // Find corner point C where seat and backrest planes intersect
    const projectedOnSeat = wheelCenter.clone().sub(seatPlaneNormal.clone().multiplyScalar(distanceToSeatPlane));
    const projectedToBackrest = projectedOnSeat.clone().sub(backrestPlanePos);
    const distanceToBackrestFromProjected = projectedToBackrest.dot(backrestPlaneNormal);
    const pointC = projectedOnSeat.clone().sub(backrestPlaneNormal.clone().multiplyScalar(distanceToBackrestFromProjected));

    // Create points D and E from corner point C
    // Point D: 1.25 inches towards B from C
    const directionCB = new THREE.Vector3().subVectors(pointB, pointC).normalize();
    const pointD = pointC.clone().add(directionCB.multiplyScalar(in2mm(1.25)));

    // Point E: 2.75 inches towards A from C
    const directionCA = new THREE.Vector3().subVectors(pointA, pointC).normalize();
    const pointE = pointC.clone().add(directionCA.multiplyScalar(in2mm(2.75)));

    pointA.applyAxisAngle(xAxis(), -seatAngle);
    pointAstar.applyAxisAngle(xAxis(), -seatAngle);
    pointB.applyAxisAngle(xAxis(), -seatAngle);
    pointBstar.applyAxisAngle(xAxis(), -seatAngle);
    pointC.applyAxisAngle(xAxis(), -seatAngle);
    pointD.applyAxisAngle(xAxis(), -seatAngle);
    pointE.applyAxisAngle(xAxis(), -seatAngle);

    return {
      pointA, // Backrest intersection
      pointAstar, // Backrest intersection (star)
      pointB, // Seat intersection
      pointBstar, // Seat intersection (star)
      pointC, // Corner where planes meet
      pointD, // Extension from corner towards seat
      pointE, // Extension from corner towards backrest
      wheelCenter,
      wheelRadius,
    };
  }

  /**
   * Creates a 2D mesh with outline defined by A → arc → B → line → D → line → E → line → A
   * @param {App} app Application infrastructure
   * @param {Number} seatAngle Seat to ground angle in radians
   * @param {Number} b distance from origin along frame
   * @returns {THREE.Mesh} The generated clothes guard mesh
   */
  createClothesGuardMesh(app, seatAngle, b) {
    const {pointA, pointB, pointC, pointD, pointE, wheelCenter, wheelRadius} = this.calculateClothesGuardPoints(app, seatAngle, b);

    const split_geometry = new THREE.BufferGeometry();
    const vertices = [];
    const indices = [];

    // Start with point A (backrest intersection)
    vertices.push(pointA.x, pointA.y, pointA.z);

    // Generate arc points from A to B
    const angleA = Math.atan2(pointA.z - wheelCenter.z, pointA.y - wheelCenter.y);
    const angleB = Math.atan2(pointB.z - wheelCenter.z, pointB.y - wheelCenter.y);

    // Determine arc direction (ensure we go from A to B via the shorter arc)
    let startAngle = angleA;
    let endAngle = angleB;
    let angleDiff = endAngle - startAngle;
    while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
    while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;

    if (Math.abs(angleDiff) > Math.PI) {
      if (angleDiff > 0) {
        endAngle -= 2 * Math.PI;
      } else {
        endAngle += 2 * Math.PI;
      }
    }

    // Generate arc vertices from A to B (excluding A, including B)
    const arcSegments = 16;
    for (let i = 1; i <= arcSegments; i++) {
      const t = i / arcSegments;
      const angle = startAngle + (endAngle - startAngle) * t;
      const x = wheelCenter.x;
      const y = wheelCenter.y + wheelRadius * Math.cos(angle);
      const z = wheelCenter.z + wheelRadius * Math.sin(angle);
      vertices.push(x, y, z);
    }

    // Add remaining points to complete the path: B → D → E → A
    vertices.push(pointD.x, pointD.y, pointD.z);
    vertices.push(pointE.x, pointE.y, pointE.z);

    // Create triangulation using triangle fan from first vertex (A)
    const numVertices = vertices.length / 3;
    for (let i = 1; i < numVertices - 1; i++) {
      indices.push(0, i, i + 1);
    }

    split_geometry.setIndex(indices);
    split_geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));

    // Initialize UV attribute with zeros - will be calculated later
    const uvArray = new Float32Array((vertices.length / 3) * 2); // 2 UV coordinates per vertex
    split_geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvArray, 2));

    split_geometry.computeVertexNormals();

    let geometry = BufferGeometryUtils.mergeVertices(split_geometry);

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

    const material = new THREE.MeshBasicMaterial({
      color: 0x888888,
      side: THREE.DoubleSide,
      transparent: false,
      opacity: 1.0,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = "generatedClothesGuard";
    mesh.position.x -= 37;

    return mesh;
  }
}
export default ClothesGuard;

// utils

/**
 * Finds the center of an inscribed circle within a circular segment defined by a chord.
 * Uses a simplified approach: intersection of a constraint circle and constraint line.
 * Returns the center with maximum value in the specified direction along with tangent points.
 *
 * @param {THREE.Vector3} circleCenter - 3D coordinates of the circle center
 * @param {number} circleRadius - Radius of the main circle
 * @param {THREE.Vector3} pointA - 3D coordinates of point A on the circle (chord endpoint)
 * @param {THREE.Vector3} pointB - 3D coordinates of point B on the circle (chord endpoint)
 * @param {number} inscribedRadius - Radius of the inscribed circles
 * @param {THREE.Vector3} dir - Cardinal direction unit vector (x, y, z, -x, -y, or -z)
 * @returns {Object} Object containing center, chordTangentPoint, arcTangentPoint, and radius
 */
export function arch_roundover(circleCenter, circleRadius, pointA, pointB, inscribedRadius, dir) {
  // Create working vectors to avoid modifying input vectors
  const center = circleCenter.clone();
  const A = pointA.clone();
  const B = pointB.clone();

  // Calculate chord properties
  const chordMidpoint = A.clone().add(B).multiplyScalar(0.5);
  const chordVector = B.clone().sub(A);
  const chordLength = chordVector.length();
  const chordDirection = chordVector.normalize();

  // Calculate perpendicular direction from chord midpoint to circle center
  const toCenter = center.clone().sub(chordMidpoint);
  const projOnChord = toCenter.dot(chordDirection);
  const perpDirection = toCenter.clone().sub(chordDirection.clone().multiplyScalar(projOnChord)).normalize();

  // Calculate segment height (sagitta) for validation
  const distToChord = Math.sqrt(circleRadius * circleRadius - chordLength * 0.5 * (chordLength * 0.5));
  const sagitta = circleRadius - distToChord;

  // Validate that inscribed circles can fit in the segment
  if (inscribedRadius >= sagitta * 0.5) {
    throw new Error("Inscribed radius is too large for the given segment");
  }

  // Find all four possible inscribed circles tangent to chord and main circle arc
  // One constraint circle: radius = (circleRadius - inscribedRadius), centered at main center
  // Two constraint lines: at +inscribedRadius and -inscribedRadius from chord

  const centers = [];
  const constraintRadius = circleRadius - inscribedRadius;
  const lineOffsets = [inscribedRadius, -inscribedRadius];

  for (const lineOffset of lineOffsets) {
    // Calculate constraint line position
    const constraintLinePoint = chordMidpoint.clone().add(perpDirection.clone().multiplyScalar(lineOffset));

    // Find perpendicular distance from main center to constraint line
    const centerToConstraintLine = center.clone().sub(constraintLinePoint);
    const perpDistance = Math.abs(centerToConstraintLine.dot(perpDirection));

    // Check if intersection exists
    if (perpDistance <= constraintRadius) {
      // Calculate intersection offset along chord direction
      const intersectionOffset = Math.sqrt(constraintRadius * constraintRadius - perpDistance * perpDistance);

      // Project main center onto constraint line
      const projectedCenter = center.clone().sub(perpDirection.clone().multiplyScalar(centerToConstraintLine.dot(perpDirection)));

      // Add both intersection points
      centers.push(projectedCenter.clone().add(chordDirection.clone().multiplyScalar(intersectionOffset)));
      centers.push(projectedCenter.clone().sub(chordDirection.clone().multiplyScalar(intersectionOffset)));
    }
  }

  // Select the center with maximum value in the specified direction
  let selectedCenter = centers[0];
  let maxValue = selectedCenter.dot(dir);

  for (let i = 1; i < centers.length; i++) {
    const value = centers[i].dot(dir);
    if (value > maxValue) {
      maxValue = value;
      selectedCenter = centers[i];
    }
  }

  // Calculate tangent points for the selected inscribed circle

  // Chord tangent point: closest point on chord to inscribed center
  const chordTangentPoint = chordMidpoint.clone().add(chordDirection.clone().multiplyScalar(selectedCenter.clone().sub(chordMidpoint).dot(chordDirection)));

  // Arc tangent point: point on main circle arc closest to inscribed center
  const centerToInscribed = selectedCenter.clone().sub(center);
  const arcTangentPoint = center.clone().add(centerToInscribed.clone().normalize().multiplyScalar(circleRadius));

  return {
    center: selectedCenter,
    chordTangentPoint: chordTangentPoint,
    arcTangentPoint: arcTangentPoint,
    radius: inscribedRadius,
    angle: chordTangentPoint.clone().sub(selectedCenter).angleTo(arcTangentPoint.clone().sub(selectedCenter)),
  };
}

/**
 * Finds the center of an inscribed circle at the intersection of two lines.
 * Returns the circle that is tangent to both lines and whose center lies in the specified direction.
 *
 * @param {THREE.Vector3} A - First point on line 1
 * @param {THREE.Vector3} B - Second point on line 1
 * @param {THREE.Vector3} C - First point on line 2
 * @param {THREE.Vector3} D - Second point on line 2
 * @param {number} inscribedRadius - Radius of the inscribed circle
 * @param {THREE.Vector3} dir - Direction unit vector to select the desired circle
 * @returns {Object} Object containing center, line1TangentPoint, line2TangentPoint, and radius
 */
export function line_intersection_roundover(A, B, C, D, inscribedRadius, dir) {
  // Create working vectors
  const pointA = A.clone();
  const pointB = B.clone();
  const pointC = C.clone();
  const pointD = D.clone();

  // Calculate line directions
  const line1Direction = pointB.clone().sub(pointA).normalize();
  const line2Direction = pointD.clone().sub(pointC).normalize();

  // Calculate line normals (perpendicular vectors in the plane)
  // We need to find a consistent plane normal first
  const planeNormal = line1Direction.clone().cross(line2Direction).normalize();
  const line1Normal = line1Direction.clone().cross(planeNormal).normalize();
  const line2Normal = line2Direction.clone().cross(planeNormal).normalize();

  // Find the intersection point of the two lines
  const line1ToLine2 = pointC.clone().sub(pointA);
  const denominator = line1Direction.clone().cross(line2Direction).length();

  const t1 = line1ToLine2.clone().cross(line2Direction).dot(planeNormal) / (denominator * denominator);
  const intersectionPoint = pointA.clone().add(line1Direction.clone().multiplyScalar(t1));

  // Calculate the four possible inscribed circle centers
  // Each circle is at distance = inscribedRadius from both lines
  // This gives us 4 combinations of +/- offsets from each line

  const centers = [];

  // Offset combinations: [line1_offset_sign, line2_offset_sign]
  const offsetCombinations = [
    [1, 1], // +line1Normal, +line2Normal
    [1, -1], // +line1Normal, -line2Normal
    [-1, 1], // -line1Normal, +line2Normal
    [-1, -1], // -line1Normal, -line2Normal
  ];

  for (const [sign1, sign2] of offsetCombinations) {
    // Start from intersection point and offset by radius distance from both lines
    const offset1 = line1Normal.clone().multiplyScalar(sign1 * inscribedRadius);
    const offset2 = line2Normal.clone().multiplyScalar(sign2 * inscribedRadius);

    // The inscribed center is at the intersection of the two offset lines
    // We can solve this by finding where the two offset lines intersect
    const offsetPoint1 = intersectionPoint.clone().add(offset1);
    const offsetPoint2 = intersectionPoint.clone().add(offset2);

    // Direction from offset point 1 to offset point 2
    const offsetVector = offsetPoint2.clone().sub(offsetPoint1);

    // Project this onto the bisector direction to find the actual center
    // The center lies on the angle bisector of the two lines
    const bisectorDirection = line1Direction.clone().add(line2Direction).normalize();

    // Distance along bisector from intersection to inscribed center
    const bisectorDistance = inscribedRadius / Math.sin(Math.acos(line1Direction.dot(line2Direction)) / 2);

    const center = intersectionPoint.clone().add(bisectorDirection.clone().multiplyScalar(sign1 * bisectorDistance));
    centers.push(center);
  }

  // Select the center with maximum value in the specified direction
  let selectedCenter = centers[0];
  let maxValue = selectedCenter.dot(dir);

  for (let i = 1; i < centers.length; i++) {
    const value = centers[i].dot(dir);
    if (value > maxValue) {
      maxValue = value;
      selectedCenter = centers[i];
    }
  }

  // Calculate tangent points for the selected inscribed circle

  // Line 1 tangent point: closest point on line 1 to inscribed center
  const line1TangentPoint = pointA.clone().add(line1Direction.clone().multiplyScalar(selectedCenter.clone().sub(pointA).dot(line1Direction)));

  // Line 2 tangent point: closest point on line 2 to inscribed center
  const line2TangentPoint = pointC.clone().add(line2Direction.clone().multiplyScalar(selectedCenter.clone().sub(pointC).dot(line2Direction)));

  return {
    center: selectedCenter,
    line1TangentPoint: line1TangentPoint,
    line2TangentPoint: line2TangentPoint,
    radius: inscribedRadius,
    angle: line1TangentPoint.clone().sub(selectedCenter).angleTo(line2TangentPoint.clone().sub(selectedCenter)),
  };
}
