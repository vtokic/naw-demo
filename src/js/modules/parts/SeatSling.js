import("../../typedef.js");
import Tube from "../Tube";
import * as THREE from "three";

class SeatSling extends Tube {
  /**
   * @todo collect garbage
   * @todo document the `SeatSling` class
   * @param {App} app Application infrastructure.
   */
  constructor(app) {
    super(app);

    this.material = app.assetLibrary.getMaterial("tube");

    this.setOrigin(
      new THREE.Vector3(app.parameters.frontSeatWidth / 2, 0, 254),
      new THREE.Vector3(app.parameters.frontSeatWidth / 2 - 1, 0, 254)
    );
    this.extend(app.parameters.frontSeatWidth);
  }

  generate() {
    return super.generate(this.material);
  }
}

export default SeatSling;
