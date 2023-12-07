import("../../typedef.js");
import Tube from "../Tube";
import * as THREE from "three";

class SeatSling extends Tube {
  /**
   * @todo collect garbage
   * @todo document the `SeatSling` class
   * @param {App} app Application infrastructure.
   */
  constructor(app, frameAngle) {
    super(app);

    this.material = app.assetLibrary.getMaterial("tube");
    const position = 254;

    this.setOrigin(
      new THREE.Vector3(
        app.parameters.frontSeatWidth / 2,
        Math.sin(frameAngle) * position,
        Math.cos(frameAngle) * position
      ),
      new THREE.Vector3(
        app.parameters.frontSeatWidth / 2 - 1,
        Math.sin(frameAngle) * position,
        Math.cos(frameAngle) * position
      )
    );
    this.extend(app.parameters.frontSeatWidth);
  }

  generate() {
    return super.generate(this.material);
  }
}

export default SeatSling;
