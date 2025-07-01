import("../../typedef");
import * as THREE from "three";
import {color, seatType, tubeType} from "../../enum";
import {deg2rad, in2mm, xAxis, zAxis} from "../../util";
import Plate from "../Plate";
import SplineNode from "../SplineNode";
import Bolt from "../decorations/Bolt";

class SeatPlate extends Plate {
  /**
   * We've already done most of the complex calculations while creating the mainframe.
   * We can just steal the spline nodes from there and create our spline by adapting those.
   *
   * @param {SplineNode[]} frameNodes MainFrame nodes.
   * @param {Number} seatAngle mainframe angle so that we can reduce it back to flat geometry.
   * @param {*} app
   */
  constructor(frameNodes, seatAngle, app) {
    super("seat_plate", app);
    if (this.app.parameters.seatType === seatType.SOFT) {
      this.plateMaterial = app.assetLibrary.getMaterial("fabricPerforated");
      this.plateMaterial.normalMap = app.assetLibrary.getTexture("cloth_normals", -0.0075, -0.0075);
    } else if (this.app.parameters.seatType === seatType.HARD) {
      const ts = -0.003; // texture scale
      const tr = -Math.PI / 16; // texture rotation
      this.plateMaterial = app.assetLibrary.getMaterial("forgedCF");
      this.plateMaterial.map = app.assetLibrary.getTexture("forgedCF", ts, ts);
      this.plateMaterial.map.rotation = tr;
      this.plateMaterial.normalMap = app.assetLibrary.getTexture("forgedCF_normals", ts, ts);
      this.plateMaterial.normalMap.rotation = tr;
    } else {
      const ts = -0.02; // texture scale
      const surfaceImperfectionsRoughness = app.assetLibrary.getTexture("surface_imperfections_roughness", ts, ts);
      const surfaceImperfectionsNormals = app.assetLibrary.getTexture("surface_imperfections_normals", ts, ts);
      this.plateMaterial = app.assetLibrary.getMaterial("powderCoatMatte", color.POWDER_BLACK);
      this.plateMaterial.normalMap = surfaceImperfectionsNormals;
      this.plateMaterial.roughnessMap = surfaceImperfectionsRoughness;
      this.plateMaterial.clearcoat = 0;
      this.plateMaterial.clearcoatRoughness = 0.1;
    }
    this.cornerRadius = in2mm(0.5);
    this.thickness = 4;

    // create one side of the seat plate (along the frame).

    let cursor = 0;

    const origin = frameNodes[cursor].clone();
    const originOffset = new THREE.Vector3(-this.cornerRadius, -origin.knot.y, -origin.knot.z /*+this.cornerRadius*/);
    this.nodes.push(adjustToTube(adjust(origin, originOffset)));

    origin.controlAfter = origin.knot.clone().add(xAxis().multiplyScalar(5));
    origin.mirrorBefore();

    // corner
    this.arc("back corner", this.cornerRadius, deg2rad(90), new THREE.Vector3(0, 0, 1));

    // taper start
    this.nodes.push(adjustToTube(frameNodes[cursor].clone()));

    // taper end
    const arcAngle = this.taperTest(this.getNode().knot, app);
    if (arcAngle) {
      cursor++;
      this.nodes.push(adjustToTube(frameNodes[cursor].clone()));
    }

    // seat sling
    cursor++;
    this.nodes.push(adjustToTube(frameNodes[cursor].clone()));

    // seat front
    cursor++;
    const seatFront = adjustToTube(frameNodes[cursor].clone());

    // nudge back to make room for corner
    const beta = deg2rad(90) - arcAngle;
    const b = (1 - Math.cos(beta)) * this.cornerRadius;
    const a = (Math.cos(beta) * b) / Math.sin(beta);
    adjust(seatFront, zAxis(-1).multiplyScalar(b).add(xAxis().multiplyScalar(a)));

    this.nodes.push(seatFront);

    // front corner
    this.arc("front corner", this.cornerRadius, deg2rad(90) - arcAngle, new THREE.Vector3(-1, 0, 0));

    // push all nodes across the tube
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      adjust(this.nodes[i], xAxis().multiplyScalar(tubeType.THICK / 4));
    }

    // run backwards on the other side
    const rightSideNodes = [];
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const node = this.nodes[i].clone();
      node.controlBefore.x *= -1;
      node.knot.x *= -1;
      node.controlAfter.x *= -1;
      node.reverse();
      rightSideNodes.push(node);
    }

    this.nodes = this.nodes.concat(rightSideNodes);

    this.attachBolts(this.nodes, rightSideNodes.length);

    if (this.app.parameters.seatType === seatType.SOFT) {
      this.attachStraps();
    }

    // helper functions
    /**
     * Adapt mainframe nodes by pushing them up and to the outer side of the tube.
     *
     * @param {SplineNode} node node to be adjusted
     * @returns {SplineNode} node adjusted by offsets
     */
    function adjustToTube(node) {
      node.controlBefore.applyAxisAngle(xAxis(), seatAngle);
      node.knot.applyAxisAngle(xAxis(), seatAngle);
      node.controlAfter.applyAxisAngle(xAxis(), seatAngle);

      return node;
    }

    /**
     *  Translate the components of the node by adding the offset vector.
     *
     * @param {SplineNode} node node to be adjusted
     * @param {THREE.Vector3} offset vector that should offset the position of the components of the node.
     * @returns {SplineNode} node adjusted by offsets
     */
    function adjust(node, offset) {
      node.controlBefore.add(offset);
      node.knot.add(offset);
      node.controlAfter.add(offset);
      return node;
    }
  }

  attachStraps() {
    const strapGeometry = new THREE.BoxGeometry(25.4, 4, this.app.parameters.seatDepth + 4, 1, 1, 10);

    const strapMaterial = this.app.assetLibrary.getMaterial("nylon", 0x222222);
    strapMaterial.normalMap = this.app.assetLibrary.getTexture("cloth_normals", 0.5, 1);
    strapMaterial.map = undefined;

    const strapMesh = new THREE.Mesh(strapGeometry, strapMaterial);
    strapMesh.position.set(this.app.parameters.rearSeatWidth / 2 - 100, 0, this.app.parameters.seatDepth / 2 + 0.5);

    this.attach({
      model: strapMesh.clone(),
    });

    strapMesh.position.set(-(this.app.parameters.rearSeatWidth / 2 - 100), -0.4, this.app.parameters.seatDepth / 2 + 0.5);
    this.attach({
      model: strapMesh.clone(),
    });
  }

  attachBolts(nodes, n) {
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      if (i % n == 1) {
        if (i < n) {
          this.attach(new Bolt(this.app, this.nodes[i].knot.clone().add(new THREE.Vector3(-8, 0.5, 9))));
        } else {
          this.attach(new Bolt(this.app, this.nodes[i].knot.clone().add(new THREE.Vector3(8, 0.5, -9))));
        }
      } else if (i % n == n - 2) {
        if (i < n) {
          this.attach(new Bolt(this.app, this.nodes[i].knot.clone().add(new THREE.Vector3(-8, 0.5, -9))));
        } else {
          this.attach(new Bolt(this.app, this.nodes[i].knot.clone().add(new THREE.Vector3(8, 0.5, 9))));
        }
      } else if (i % n == Math.floor(n / 2)) {
        if (i < n) {
          this.attach(new Bolt(this.app, this.nodes[i].knot.clone().add(new THREE.Vector3(-8, 0.5, 0))));
        } else {
          this.attach(new Bolt(this.app, this.nodes[i].knot.clone().add(new THREE.Vector3(8, 0.5, 0))));
        }
      }
    }
  }

  taperTest(arcStart, app) {
    const arcRadius = in2mm(4.5);

    // arc center
    const arcCenter = arcStart.clone().add(xAxis(-1).multiplyScalar(arcRadius));

    // tangent target
    const target = new THREE.Vector3(app.parameters.frontSeatWidth / 2, 0, app.parameters.seatDepth);

    // angle from tilt to the direction from arc center to target
    const directAngle = arcCenter.clone().negate().add(target).angleTo(zAxis());

    // distance from arc center to target is the hypothenuse of the triangle
    const hypotenuse = arcCenter.distanceTo(target);

    // arc radius is the adjacent leg
    const adjacent = arcRadius;

    // derive adjacent angle
    const adjacentAngle = Math.acos(adjacent / hypotenuse);

    // derive the direction of the tangent relative to the original node direction
    const arcAngle = Math.PI / 2 - adjacentAngle - directAngle;

    // account for trig imprecision and skip arc if the angle is effectively 0
    if (arcAngle > 1e-10) {
      return arcAngle;
    }

    return 0;
  }
}
export default SeatPlate;
