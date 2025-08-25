import("../../typedef.js");
import {in2mm, xAxis, yAxis, zAxis} from "../../util";
import Tube from "../Tube";
import * as THREE from "three";
import {backrestType, flipUpHandles, tubeType} from "../../enum.js";
import {pinOrigin} from "../decorations/Hinge.js";
import Endcap from "../decorations/Endcap.js";
import BackrestClamp from "../decorations/BackrestClamp.js";
import Handle from "../decorations/Handle.js";
import AngleHelper from "../helpers/AngleHelper.js";

class BackrestRiser extends Tube {
  constructor(app, seatAngle) {
    super("backrest_riser", app, tubeType.MEDIUM);
    const localPinOrigin = pinOrigin
      .clone()
      .applyAxisAngle(xAxis(-1), seatAngle);
    const pinOffset = new THREE.Vector3(0, in2mm(0.42), 0);
    const pinPosition = pinOrigin
      .clone()
      .add(pinOffset)
      .applyAxisAngle(xAxis(-1), seatAngle);

    const upperBound = in2mm(12.75);

    this.setOrigin(
      yAxis()
        .applyAxisAngle(xAxis(-1), seatAngle)
        .add(pinPosition)
        .add(
          xAxis().multiplyScalar(
            (app.parameters.rearSeatWidth - tubeType.THICK) / 2
          )
        )
        .add(localPinOrigin.clone().negate())
        .add(localPinOrigin),
      yAxis(2)
        .applyAxisAngle(xAxis(-1), seatAngle)
        .add(pinPosition)
        .add(
          xAxis().multiplyScalar(
            (app.parameters.rearSeatWidth - tubeType.THICK) / 2
          )
        )
        .add(localPinOrigin.clone().negate())
        .add(localPinOrigin)
    );

    const hingeSize = pinPosition.length() - in2mm(0.5);

    this.attach(new BackrestClamp(app, this.getNode(), seatAngle));
    this.extend("crossbar", in2mm(2.25));

    this.crossBarNode = this.getNode();
    this.crossBarAngle = seatAngle + Math.PI / 2;

    this.extend("end", upperBound - hingeSize - in2mm(1));

    if (this.app.parameters.flipUpHandles === flipUpHandles.YES) {
      this.attach(new Handle(app, this.getNode(), this.tubeRadius, seatAngle));
    } else {
      this.attach(new Endcap(app, this.getNode(), this.tubeRadius));
    }

    this.midpoint = this.crossBarNode.knot
      .clone()
      .add(
        yAxis().applyAxisAngle(xAxis(-1), seatAngle).multiplyScalar(in2mm(2.25))
      );
    this.midpoint.x = 0;

    this.seatAngle = this.midpoint
      .clone()
      .add(zAxis(1).applyAxisAngle(xAxis(-1), seatAngle).multiplyScalar(100));

    this.backrestAngle = this.midpoint.clone().add(
      zAxis(1)
        .applyAxisAngle(xAxis(-1), app.parameters.backrestAngle + seatAngle)
        .multiplyScalar(100)
    );

    new AngleHelper(
      true,
      this.midpoint,
      this.backrestAngle,
      this.seatAngle,
      0x000000,
      200,
      xAxis(1),
      app,
      "backrestAngle",
      undefined,
      "side",
      "°"
    );
  }
}
export default BackrestRiser;
