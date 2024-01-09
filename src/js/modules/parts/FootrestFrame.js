import("../../typedef.js");
import { seatType, tubeType } from "../../enum.js";
import { deg2rad, in2mm, origin, rad2deg, xAxis, yAxis, zAxis } from "../../util.js";
import Tube from "../Tube";
import VectorHelper from "../../helpers/VectorHelper.js";
import DistanceHelper from "../../helpers/DistanceHelper.js";
import * as THREE from "three";
import SplineNode from "../SplineNode.js";
import Footrest from "../decorations/Footrest.js";

class FootrestFrame extends Tube {
  /**
   * @todo collect garbage
   * @todo document the `FootrestFrame` class
   * @param {App} app Application infrastructure.
   * @param {SplineNode} legNode
   * @param {SplineNode} legExtensionNode
   * @param {Numbber} seatAngle
   */
  constructor(app, legNode, legExtensionNode, seatAngle) {
    super("footrest_frame", app, tubeType.THIN);
    this.tubeMaterial = app.assetLibrary.getMaterial("steel");

    this.frontAngle = app.parameters.frontAngle;
    this.slingNode = legNode;
    this.softAngle = deg2rad(90);
    this.softDepth = in2mm(6); // placeholder - this is what we're solving for

    let seatToFootrestOrigin = zAxis()
      .applyAxisAngle(xAxis(-1), seatAngle)
      .multiplyScalar(app.parameters.seatDepth + app.parameters.frameDepthExtension + 250)
      .add(
        yAxis()
          .applyAxisAngle(xAxis(-1), seatAngle)
          .multiplyScalar(tubeType.THICK / 2)
      );

    let seatToFootrestVector = zAxis()
      .applyAxisAngle(xAxis(-1), seatAngle)
      .multiplyScalar(app.parameters.seatDepth + app.parameters.frameDepthExtension + 250)
      .add(
        yAxis(-1).applyAxisAngle(xAxis(-1), seatAngle).multiplyScalar(app.parameters.seatToFootrest)
      )
      .add(
        yAxis()
          .applyAxisAngle(xAxis(-1), seatAngle)
          .multiplyScalar(tubeType.THICK / 2)
      );

    // solve in 2D on the Z,Y plane (I'm sorry, I had a fever while writing this... it's a mess - Barney)
    let v0 = new THREE.Vector2(
      legExtensionNode.knot.z - legNode.knot.z,
      legExtensionNode.knot.y - legNode.knot.y
    );

    let v1 = new THREE.Vector2(
      seatToFootrestVector.z - seatToFootrestOrigin.z,
      seatToFootrestVector.y - seatToFootrestOrigin.y
    );

    let alpha = v0.angleTo(v1);

    let b = v1.length();
    let a = Math.tan(alpha) * b;

    let c = a ? a / Math.sin(alpha) : b;

    v0 = new THREE.Vector3(0, v0.y, v0.x);
    v1 = new THREE.Vector3(0, v1.y, v1.x);
    const endpoint = yAxis(-1).applyAxisAngle(xAxis(), app.parameters.frontAngle);
    this.softDepth = endpoint.length();

    this.softDepth = in2mm(6);

    let seatPlane = new THREE.Plane().setFromCoplanarPoints(
      origin(),
      xAxis(),
      seatToFootrestOrigin
    );

    let legRay = new THREE.Ray(legNode.knot, v0.clone().normalize().negate());

    let legOrigin = legRay.intersectPlane(seatPlane, new THREE.Vector3());

    let legLength = legOrigin.distanceTo(legNode.knot);

    let footrestExtension = c - legLength;

    new VectorHelper(
      v0.clone().normalize().multiplyScalar(legLength).negate(),
      legNode.knot,
      0xff00ff,
      app
    );
    new VectorHelper(
      v0.clone().normalize().multiplyScalar(footrestExtension),
      legNode.knot,
      0xff6600,
      app
    );
    new VectorHelper(v1, seatToFootrestOrigin, 0x00ff00, app);
    new VectorHelper(endpoint, seatToFootrestOrigin, 0x0066ff, app);

    this.setOrigin(legNode.knot, legExtensionNode.knot);

    this.softDepth = footrestExtension + tubeType.THIN / 2 + in2mm(0.25);

    const toArc =
      (this.softDepth - (1 - Math.cos(this.softAngle)) * this.arcRadius) / Math.sin(this.softAngle);

    this.extend("descend", toArc);
    this.arc("arc in", this.softAngle, xAxis(-1));

    // midpoint
    this.midpoint = this.getNode().knot.clone();
    this.midpoint.x = 0;
    this.attach(new Footrest(app, this.midpoint));

    this.extend("bar", this.getNode().knot.x * 2);
    this.arc(
      "arc out",
      this.softAngle,
      zAxis(-1).applyAxisAngle(xAxis(), app.parameters.frontAngle)
    );
    this.extend("end", toArc);

    // seat to footrest
    new DistanceHelper(
      [seatToFootrestOrigin, seatToFootrestVector],
      0x000000,
      50,
      app.parameters.seatDepth,
      zAxis(-1).applyAxisAngle(xAxis(-1), seatAngle),
      app
    );
  }
}

export default FootrestFrame;
