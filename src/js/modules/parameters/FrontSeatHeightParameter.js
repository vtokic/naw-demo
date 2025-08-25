import("../../typedef.js");
import {frameType, casterType} from "../../enum.js";
import {deg2rad, floorToIncrement, in2mm} from "../../util.js";
import Parameter from "../Parameter.js";

class FrontSeatHeightParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.app = app;
    this.inputParameters = inputParameters;
    this.name = "frontSeatHeight";
    this.label = app.config.inputLabels.frontSeatHeight;
    this.unit = '"';
    this.min = 16;
    this.max = 21;
    this.step = 0.5;
    this.default = app.config.defaultInput.frontSeatHeight;
    this.labels = (() => {
      const array = [];
      for (let i = this.min; i <= this.max; i += this.step) {
        if (i % 1) {
          array.push("");
        } else {
          array.push(`${i}${this.unit}`);
        }
      }
      return array;
    })();
    this.dependents = ["seatToFootrest"];
  }

  constrain(value, name) {
    const seatAngle = Math.asin((value - this.inputParameters.rearSeatHeight.value) / this.inputParameters.seatDepth.value);

    if (seatAngle > deg2rad(this.app.config.seatAngleHardLimit)) {
      value = floorToIncrement(Math.sin(deg2rad(this.app.config.seatAngleHardLimit)) * this.inputParameters.seatDepth.value + this.inputParameters.rearSeatHeight.value, this.step, this.min);
    }

    if (this.inputParameters.frameType === frameType.YTAPER && value < in2mm(17.5)) {
      value = in2mm(17.5);
    }

    // Constraint for frog legs caster + y taper combination
    if (this.inputParameters.frameType === frameType.YTAPER && this.inputParameters.casterType === casterType.FROG && value < in2mm(18)) {
      value = in2mm(18);
    }

    if (value < +this.inputParameters.rearSeatHeight) {
      value = +this.inputParameters.rearSeatHeight;
    }

    value = super.constrain(value);
    return value;
  }
}

export default FrontSeatHeightParameter;
