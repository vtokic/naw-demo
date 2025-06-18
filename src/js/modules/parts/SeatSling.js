import("../../typedef.js");
import {tubeType} from "../../enum.js";
import {deg2rad, in2mm, xAxis, yAxis, zAxis} from "../../util.js";
import Tube from "../Tube";
import VectorHelper from "../helpers/VectorHelper.js";
import DistanceHelper from "../helpers/DistanceHelper.js";
import SplineNode from "../SplineNode.js";

class SeatSling extends Tube {
  /**
   * @todo collect garbage
   * @todo document the `SeatSling` class
   * @param {App} app Application infrastructure.
   * @param {Number} seatAngle
   * @param {SplineNode} slingNode
   */
  constructor(app, seatAngle, slingNode) {
    super("seat_sling", app, tubeType.MEDIUM);

    this.seatAngle = seatAngle;
    this.slingNode = slingNode;
    this.softAngle = deg2rad(40);
    this.softDepth = in2mm(2.5);

    this.setOrigin(slingNode.knot, slingNode.knot.clone().add(xAxis(-1)));

    const node = this.getNode();
    new VectorHelper(node.getOrientation().multiplyScalar(100), node.knot, 0xff0000, app);
    node.setOrientation(xAxis(-1).applyAxisAngle(zAxis(), this.softAngle).applyAxisAngle(xAxis(-1), this.seatAngle));
    new VectorHelper(node.getOrientation().multiplyScalar(100), node.knot, 0x00ff00, app);
    const toArc = (this.softDepth - (1 - Math.cos(this.softAngle)) * this.arcRadius) / Math.sin(this.softAngle);
    this.extend("descend", toArc);
    this.arc("arc in", this.softAngle, xAxis(-1));
    this.barNode = this.getNode();
    this.extend("bar", this.getNode().knot.x * 2);
    this.arc("arc out", this.softAngle, yAxis(1).applyAxisAngle(xAxis(-1), this.seatAngle));
    this.extend("end", toArc);

    this.dimensionHelpers(app);
  }

  dimensionHelpers(app) {
    new DistanceHelper(
      false,
      [
        this.slingNode.knot.clone().add(xAxis(-1).multiplyScalar(app.parameters.rearSeatWidth - tubeType.THICK + 300)),

        this.slingNode.knot
          .clone()
          .add(xAxis(-1).multiplyScalar(app.parameters.rearSeatWidth - tubeType.THICK + 300))
          .add(yAxis(-1).applyAxisAngle(xAxis(-1), this.seatAngle).multiplyScalar(this.softDepth)),
      ],
      0x000000,
      50,
      (app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 300,
      xAxis(),
      app
    );
  }
}

export default SeatSling;
