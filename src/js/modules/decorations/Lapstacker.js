import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { deg2rad, in2mm, xAxis, yAxis, zAxis } from "../../util";
import { tubeType, color } from "../../enum";
import VectorHelper from "../helpers/VectorHelper.js";

/**
 * Lapstacker class represents a lap belt/restraint component for a wheelchair.
 * This decoration attaches to the wheelchair frame and provides a safety restraint for the user.
 * It handles positioning, scaling, and rendering of the lap belt model with proper materials.
 * @extends Decoration
 */
class Lapstacker extends Decoration {
  /**
   * Creates a new Lapstacker decoration
   * @param {App} app - Application infrastructure providing access to assets, parameters, and scene
   * @param {Object} node - Node object containing attachment point information
   * @param {THREE.Vector3} node.knot - Position vector for one of the attachment points
   * @param {Number} seatAngle - Seat to ground angle in radians, affects final rotation
   * @param {THREE.Vector3} attachmentPoint - Secondary attachment point vector for positioning
   */
  constructor(app, node, seatAngle, attachmentPoint) {
    super("lapstacker", app);

    // Create visual helpers to display attachment points for debugging
    new VectorHelper(xAxis().multiplyScalar(100), attachmentPoint, 0x882222, app);
    new VectorHelper(yAxis().multiplyScalar(100), attachmentPoint, 0x99ff00, app);
    new VectorHelper( zAxis().multiplyScalar(100), attachmentPoint, 0x0099ff, app);

    // Add visual helpers for the node knot point
    new VectorHelper(xAxis().multiplyScalar(100), node.knot, 0x882222, app);
    new VectorHelper(yAxis().multiplyScalar(100), node.knot, 0x99ff00, app);
    new VectorHelper( zAxis().multiplyScalar(100), node.knot, 0x0099ff, app);

    // Load and prepare the 3D model
    this.useModel();

    // Calculate positioning to avoid overlap with brake component
    const softPoint = new THREE.Vector3(0, 0, 0).copy(node.knot);
    const brakeDist = node.knot.distanceTo(attachmentPoint);
    const direction = new THREE.Vector3().subVectors(node.knot, attachmentPoint).normalize();

    // Apply a nudge offset based on seat taper setting, 
    // if there is no taper we'll hide the wedge 
    // and snuggle the lapstacker against frame tube
    const nudge = +app.parameters.seatTaper > 0 ? 0 : 2;

    // Check if the node is in front of the attachment point along their connecting axis
    // We project the world Z axis onto the direction vector to determine "forward"
    const nodeIsInFront = zAxis().dot(direction) > 0;

    if(brakeDist < 40) {
      // When points are close enough for collision, always place lapstacker behind the brake
      // We need to reverse the direction if the node is in front of the attachment point
      const behindDirection = nodeIsInFront ? 
        direction.clone().negate() : // If node is in front, go in opposite direction of node->attachment
        direction.clone();           // If node is behind, keep same direction
      
      // Position lapstacker 40mm behind the attachment point along the connecting axis
      softPoint.copy(attachmentPoint).add(behindDirection.multiplyScalar(40));
    } else {
      // if there is room, slide the lapstacker over the seat for better positioning
      const slack = Math.min(Math.max(0, brakeDist-40), 40);
      softPoint.copy(node.knot).add(direction.multiplyScalar(-slack));
    }

    // Calculate belt scaling factors based on position
    const x = softPoint.x;
    // Belt over the seat calculations
    const belt_over_offset = -54.169 - nudge;
    const belt_over_diff = Math.abs(x)-Math.abs(belt_over_offset);
    const belt_over_scale = belt_over_diff / 100

    // Belt under the seat calculations
    const belt_under_offset = -117.03 - nudge;
    const belt_under_diff = Math.abs(x)-Math.abs(belt_under_offset);
    const belt_under_scale = belt_under_diff / 100

    // Add visual helpers for the final position point
    new VectorHelper(xAxis().multiplyScalar(100), softPoint, 0x882222, app);
    new VectorHelper(yAxis().multiplyScalar(100), softPoint, 0x99ff00, app);
    new VectorHelper( zAxis().multiplyScalar(100), softPoint, 0x0099ff, app);
    
    // Process each part of the model to apply materials and positioning
    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      // Apply specific materials and transformations based on part name
      if (object3D.name && object3D.name === "body") {
        object3D.material = app.assetLibrary.getMaterial("plasticSatin");
        object3D.position.x -= nudge;
      } else if (object3D.name && object3D.name === "belt") {
        object3D.material = app.assetLibrary.getMaterial("fabricCloth");
        object3D.position.x -= nudge;
      } else if (object3D.name && object3D.name === "wedge") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin", color.ANODIZED_BLACK);
        object3D.visible = +app.parameters.seatTaper >0;
        object3D.position.x -= nudge;
      } else if (object3D.name && object3D.name === "belt_over") {
        object3D.material = app.assetLibrary.getMaterial("fabricCloth");
        object3D.scale.set(belt_over_scale, 1, 1);
        object3D.position.x -= nudge;
      } else if (object3D.name && object3D.name === "belt_under") {
        object3D.material = app.assetLibrary.getMaterial("fabricCloth");
        object3D.scale.set(belt_under_scale, 1, 0.92);
        object3D.position.x -= nudge;
      } else if (object3D.name && object3D.name === "buckle_over") {
        object3D.material = app.assetLibrary.getMaterial("plasticSatin");
        object3D.position.x -= nudge;
      } else if (object3D.name && object3D.name === "buckle_under") {
        object3D.material = app.assetLibrary.getMaterial("plasticSatin");
        object3D.position.x -= nudge;
      } else if (object3D.name && object3D.name === "stitch_over") {
        object3D.material = app.assetLibrary.getMaterial("fabricCloth");
        object3D.position.x -= nudge;
      } else if (object3D.name && object3D.name === "stitch_under") {
        object3D.position.x -= nudge;
        object3D.material = app.assetLibrary.getMaterial("fabricCloth");
      } 
    });

    // Rotate the model according to the seat angle
    this.model.rotateX(-seatAngle);

    // Attach the lapstacker at the calculated position
    this.attachAt(softPoint);
  }
}
export default Lapstacker;
