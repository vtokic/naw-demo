import { deg2rad, in2mm, yAxis, zAxis } from "../../util";
import Tube from "../Tube";
import * as THREE from "three";
import InputParameters from "../InputParameters";
import AssetLibrary from "../AssetLibrary";
import GarbageCollector from "../GarbageCollector";

class SeatSling extends Tube {
  /**
   *
   * @param {InputParameters} parameters
   * @param {AssetLibrary} assetLibrary
   * @param {GarbageCollector} garbageCollector
   */
  constructor(parameters, assetLibrary, garbageCollector) {
    super(assetLibrary);
    this.assetLibrary = assetLibrary;
    this.material = assetLibrary.getMaterial("tube");

    this.setOrigin(
      new THREE.Vector3(parameters.frontSeatWidth / 2, 0, 254),
      new THREE.Vector3(parameters.frontSeatWidth / 2 - 1, 0, 254)
    );
    this.extend(parameters.frontSeatWidth);
  }

  generate() {
    return super.generate(this.material);
  }
}

export default SeatSling;
