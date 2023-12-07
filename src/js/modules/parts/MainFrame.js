import("../../typedef.js");
import { deg2rad, in2mm, mm2in, rad2deg, vectorHelper, xAxis, yAxis, zAxis } from "../../util";
import Tube from "../Tube";
import * as THREE from "three";
import Hinge from "../decorations/Hinge.js";
import MainFrameExtension from "../decorations/MainFrameExtension.js";
import Caster from "../decorations/Caster.js";

class MainFrame extends Tube {
  /**
   * Builds the main frame part
   * @todo collect garbage
   * @todo document the `MainFrame` class
   * @todo `arcAngle` needs to be a compound angle such that the `frontAngle` applies on the YZ plane.
   * - at the moment this is true for `taperAngle=0`, but it needs to wotk with any `taperAngle`.
   * @todo `arcOrientation` needs to adjust so that the front of the frame stays square ("legs" must be parallel).
   * - at the moment this is true for `taperAngle=0`, but it needs to wotk with any `taperAngle`.
   * @param {App} app Application infrastructure.
   */
  constructor(app) {
    super(app);

    const tubeOriginOffset = 242.7 - in2mm(3);
    const offsetX = app.parameters.frontSeatWidth / 2;

    const seatHeightDiff = app.parameters.frontSeatHeight - app.parameters.rearSeatHeight;

    // make the derived value available to the `WheelChair` class
    this.frameAngle = Math.asin(seatHeightDiff / app.parameters.seatDepth);

    this.setOrigin(
      new THREE.Vector3(
        offsetX,
        Math.sin(this.frameAngle) * tubeOriginOffset,
        Math.cos(this.frameAngle) * tubeOriginOffset
      ),
      new THREE.Vector3(
        offsetX,
        Math.sin(this.frameAngle) * app.parameters.seatDepth,
        Math.cos(this.frameAngle) * app.parameters.seatDepth
      )
    );
    this.nodes[this.nodes.length - 1].stubAfter();

    this.attach(new Hinge(app, this.frameAngle));
    this.attach(new MainFrameExtension(app, this.nodes[this.nodes.length - 1]));

    const taperOrientation = xAxis(-1).applyAxisAngle(yAxis(1), deg2rad(0));
    const seatWidthDiff = app.parameters.rearSeatWidth - app.parameters.frontSeatWidth;
    const taperAngle = Math.atan(seatWidthDiff / app.parameters.seatDepth);

    let arcLengthZY = 0;
    if (taperAngle) {
      this.arc(taperAngle, taperOrientation);
      const n1 = this.nodes[this.nodes.length - 1].knot;
      const n2 = this.nodes[this.nodes.length - 2].knot;
      const x = n1.z - n2.z;
      const y = n1.y - n2.y;
      arcLengthZY = Math.sqrt(x * x + y * y);
    }

    this.extend(
      app.parameters.seatDepth + app.parameters.frameDepthExtension - tubeOriginOffset - arcLengthZY
    );

    const frameCompoundAngle = Math.atan(
      Math.tan(app.parameters.frontAngle) * Math.cos(taperAngle)
    );
    const arcAngle = this.frameAngle + frameCompoundAngle;

    const arcOrientation = this.nodes[this.nodes.length - 1]
      .getOrientation()
      .applyAxisAngle(xAxis(1), arcAngle)
      .applyAxisAngle(zAxis(1), taperAngle);
    this.arc(arcAngle, arcOrientation);

    let ay = this.nodes[this.nodes.length - 1].knot.y;
    let cy = app.parameters.rearSeatHeight - 236.9;
    let a = Math.abs(ay + cy);
    /**
     * @todo check that the extension distance works after reworking the ark angle
     */
    let c = a / Math.sin(app.parameters.frontAngle);

    this.extend(c);

    this.attach(new Caster(app, this.nodes[this.nodes.length - 1]));

    this.extend(in2mm(2.5));
  }
}

export default MainFrame;
