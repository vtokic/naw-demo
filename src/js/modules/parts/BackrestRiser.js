import("../../typedef.js");
import { in2mm, xAxis, yAxis } from "../../util";
import Tube from "../Tube";
import * as THREE from "three";
import { backrestType, tubeType } from "../../enum.js";
import { pinOrigin } from "../decorations/Hinge.js";
import Endcap from "../decorations/Endcap.js";
import BackrestClamp from "../decorations/BackrestClamp.js";

class BackrestRiser extends Tube {
  constructor(app, seatAngle) {
    super("backrest_riser", app, tubeType.MEDIUM);
    const localPinOrigin = pinOrigin.clone().applyAxisAngle(xAxis(-1), seatAngle);
    const pinOffset = new THREE.Vector3(0, in2mm(0.42), 0);
    const pinPosition = pinOrigin.clone().add(pinOffset).applyAxisAngle(xAxis(-1), seatAngle);

    let lowerBound, upperBound, increment;
    // heights
    if (app.parameters.backrestType === backrestType.SHORT) {
      lowerBound = in2mm(8.5);
      upperBound = in2mm(11.5);
      increment = in2mm(0.5);
    } else if (app.parameters.backrestType === backrestType.MEDIUM) {
      lowerBound = in2mm(12);
      upperBound = in2mm(16.5);
      increment = in2mm(0.5);
    } else if (app.parameters.backrestType === backrestType.TALL) {
      lowerBound = in2mm(16);
      upperBound = in2mm(20.5);
      increment = in2mm(0.5);
    }

    this.setOrigin(
      yAxis()
        .applyAxisAngle(xAxis(-1), seatAngle)
        .add(pinPosition)
        .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2))
        .add(localPinOrigin.clone().negate())
        // .applyAxisAngle(xAxis(), Math.PI / 2 - app.parameters.backrestAngle)
        .add(localPinOrigin),
      yAxis(2)
        .applyAxisAngle(xAxis(-1), seatAngle)
        .add(pinPosition)
        .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2))
        .add(localPinOrigin.clone().negate())
        // .applyAxisAngle(xAxis(), Math.PI / 2 - app.parameters.backrestAngle)
        .add(localPinOrigin)
    );

    this.extend("crossbar", upperBound * 0.25);

    this.crossBarNode = this.getNode();
    this.crossBarAngle = seatAngle + Math.PI / 2; // + app.parameters.backrestAngle;

    this.extend("clamp", upperBound * 0.5);
    this.attach(new BackrestClamp(app, this.getNode(), seatAngle));
    this.extend("end", upperBound * 0.25);

    this.attach(new Endcap(app, this.getNode(), this.tubeRadius));
  }
}
export default BackrestRiser;
