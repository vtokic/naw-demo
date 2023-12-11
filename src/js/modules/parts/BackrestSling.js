import("../../typedef.js");
import { seatType, tubeType } from "../../enum.js";
import { deg2rad, in2mm, xAxis, yAxis, zAxis } from "../../util.js";
import Tube from "../Tube";
import VectorHelper from "../../helpers/VectorHelper.js";
import DistanceHelper from "../../helpers/DistanceHelper.js";
import * as THREE from "three";
import SplineNode from "../SplineNode.js";

class BackrestSling extends Tube {
  /**
   * @todo collect garbage
   * @todo document the `BackrestSling` class
   * @param {App} app Application infrastructure.
   * @param {Number} seatAngle
   * @param {SplineNode} slingNode
   */
  constructor(app, seatAngle, slingNode) {
    super(app, tubeType.MEDIUM);

    console.log(arguments);

    this.seatAngle = seatAngle;
    this.slingNode = slingNode;
    this.softAngle = deg2rad(60);
    this.softDepth = in2mm(4);

    this.material = app.assetLibrary.getMaterial("tube");

    this.setOrigin(slingNode.knot, slingNode.knot.clone().add(xAxis(-1)));

    const node = this.getNode();
    new VectorHelper(node.getOrientation().multiplyScalar(100), node.knot, 0xff0000, app);
    node.setOrientation(
      xAxis(-1).applyAxisAngle(zAxis(-1), this.softAngle).applyAxisAngle(xAxis(-1), seatAngle)
    );
    new VectorHelper(node.getOrientation().multiplyScalar(100), node.knot, 0x00ff00, app);
    const toArc =
      (this.softDepth - (1 - Math.cos(this.softAngle)) * this.arcRadius) / Math.sin(this.softAngle);
    this.extend("arc in", toArc);
    this.arc("end", this.softAngle, xAxis(-1));
    this.extend("end", this.getNode().knot.x * 2);
    this.arc("end", this.softAngle, yAxis(-1).applyAxisAngle(xAxis(-1), seatAngle));
    this.extend("arc in", toArc);

    console.log(this.nodes);
    this.dimensionHelpers(app);
  }

  dimensionHelpers(app) {
    new DistanceHelper(
      [
        this.slingNode.knot
          .clone()
          .add(xAxis(-1).multiplyScalar(app.parameters.rearSeatWidth + 100)),

        this.slingNode.knot
          .clone()
          .add(xAxis(-1).multiplyScalar(app.parameters.rearSeatWidth + 100))
          .add(yAxis(1).applyAxisAngle(xAxis(-1), this.seatAngle).multiplyScalar(this.softDepth)),
      ],
      0xffffff,
      50,
      app.parameters.rearSeatWidth / 2 + 100,
      xAxis(),
      app
    );
  }
}

export default BackrestSling;
