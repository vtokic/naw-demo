import("../../typedef.js");
import {tubeType} from "../../enum.js";
import {deg2rad, in2mm, xAxis, yAxis, zAxis} from "../../util.js";
import Tube from "../Tube";
import * as THREE from "three";
import PoweredAxle from "../decorations/PoweredAxle.js";
import Camber from "../decorations/Camber.js";
import Endcap from "../decorations/Endcap.js";

class CamberTube extends Tube {
  /**
   * @todo collect garbage
   * @todo document the `CamberTube` class
   * @param {App} app Application infrastructure.
   */
  constructor(app, seatAngle) {
    super("camber_tube", app);

    //if (app.parameters.poweredAxle) {
    //  this.tubeMaterial = app.assetLibrary.getMaterial("plasticMatte");
    //} else {
    this.tubeMaterial = app.assetLibrary.getMaterial("aluSatin");
    //}

    let camberOffset;
    if (+app.parameters.rearWheelCamber === 0) {
      camberOffset = 5 - 5;
    } else if (+app.parameters.rearWheelCamber === deg2rad(2)) {
      camberOffset = 12 - 5;
    } else if (+app.parameters.rearWheelCamber === deg2rad(4)) {
      camberOffset = 12 - 5;
    }

    const wheelModelOffset = in2mm(0.5);

    // calculate additional length from the camber angle (since the rearwheelspacing is measured at the top of the wheel, not the hub)
    const angleExtension =
      Math.sin(app.parameters.rearWheelCamber) *
      (app.parameters.rearWheelDiameter / 2);

    const origin = new THREE.Vector3(
      +app.parameters.rearSeatWidth / 2 -
        tubeType.THICK / 2 +
        app.parameters.rearWheelSpacing -
        camberOffset +
        angleExtension -
        wheelModelOffset,
      -(app.parameters.rearSeatHeight - tubeType.THICK / 2) +
        app.parameters.rearWheelDiameter / 2,
      +app.parameters.centerOfGravity,
    );

    // rear wheel angle causes some vertical offset
    const hubWidth = in2mm(3);
    const wheelOffset = hubWidth / 2 + app.parameters.rearWheelSpacing;

    const clampHeightOffset =
      wheelOffset * Math.tan(app.parameters.rearWheelCamber);
    origin.add(yAxis(-1).multiplyScalar(clampHeightOffset));

    this.setOrigin(origin, origin.clone().add(xAxis(-1)));

    const startnode = this.getNode();
    this.attach(new Camber(app, startnode.knot, startnode.getOrientation()));

    this.extend("mid", origin.x);
    if (app.parameters.poweredAxle) {
      const midnode = this.getNode();
      const paxle = new PoweredAxle(app, midnode.knot, seatAngle);
      this.attach(paxle);
    }

    this.extend("end", origin.x);

    const endnode = this.getNode();
    this.attach(
      new Camber(app, endnode.knot, endnode.getOrientation().negate()),
    );
  }
}

export default CamberTube;
