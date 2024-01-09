import("../../typedef.js");
import { tubeType } from "../../enum.js";
import { deg2rad, in2mm, xAxis, yAxis, zAxis } from "../../util.js";
import Tube from "../Tube";
import VectorHelper from "../../helpers/VectorHelper.js";
import DistanceHelper from "../../helpers/DistanceHelper.js";
import SplineNode from "../SplineNode.js";
import Backrest from "../decorations/Backrest.js";

class BackrestSling extends Tube {
  /**
   * @todo collect garbage
   * @todo document the `BackrestSling` class
   * @param {App} app Application infrastructure.
   * @param {Number} crossBarAngle
   * @param {SplineNode[]} nodes
   */
  constructor(app, crossBarAngle, nodes) {
    super("backrest_sling", app, tubeType.MEDIUM);

    const slingNode = nodes[1];
    const seatNode = nodes[2];

    this.crossBarAngle = crossBarAngle;
    this.slingNode = slingNode;
    this.softAngle = deg2rad(60);
    this.softDepth = in2mm(4);

    this.material = app.assetLibrary.getMaterial("tube");

    this.setOrigin(slingNode.knot, slingNode.knot.clone().add(xAxis(-1)));

    const node = this.getNode();
    new VectorHelper(node.getOrientation().multiplyScalar(100), node.knot, 0xff0000, app);
    node.setOrientation(
      xAxis(-1)
        .applyAxisAngle(zAxis(-1), this.softAngle)
        .applyAxisAngle(xAxis(-1), this.crossBarAngle)
    );
    new VectorHelper(node.getOrientation().multiplyScalar(100), node.knot, 0x00ff00, app);
    const toArc =
      (this.softDepth - (1 - Math.cos(this.softAngle)) * this.arcRadius) / Math.sin(this.softAngle);
    this.extend("descend", toArc);
    this.arc("arc in", this.softAngle, xAxis(-1));

    // midpoint
    this.midpoint = seatNode.knot.clone();
    // .add(yAxis(-1).applyAxisAngle(xAxis(-1), this.crossBarAngle).multiplyScalar(this.softDepth / 4));
    this.midpoint.x = 0;
    this.attach(new Backrest(app, this.midpoint, this.crossBarAngle));

    this.extend("bar", this.getNode().knot.x * 2);
    this.arc("arc out", this.softAngle, yAxis(-1).applyAxisAngle(xAxis(-1), this.crossBarAngle));
    this.extend("arc in", toArc);

    this.dimensionHelpers(app);
  }

  dimensionHelpers(app) {
    new DistanceHelper(
      [
        this.slingNode.knot
          .clone()
          .add(xAxis(-1).multiplyScalar(app.parameters.rearSeatWidth - tubeType.THICK + 100)),

        this.slingNode.knot
          .clone()
          .add(xAxis(-1).multiplyScalar(app.parameters.rearSeatWidth - tubeType.THICK + 100))
          .add(
            yAxis(1).applyAxisAngle(xAxis(-1), this.crossBarAngle).multiplyScalar(this.softDepth)
          ),
      ],
      0x000000,
      50,
      (app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 100,
      xAxis(),
      app
    );
  }
}

export default BackrestSling;
