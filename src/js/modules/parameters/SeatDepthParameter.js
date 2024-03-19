import("../../typedef.js");
import { config } from "../../config.js";
import Parameter from "../Parameter.js";

class SeatDepthParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.name = "seatDepth";
    this.unit = '"';
    this.min = 10;
    this.max = 20;
    this.step = 0.5;
    this.default = config.defaultInput.seatDepth;
    this.labels = (() => {
      const array = [];
      for (let i = this.min; i <= this.max; i += this.step) {
        if (i % 2) {
          array.push("");
        } else {
          array.push(`${i}${this.unit}`);
        }
      }
      return array;
    })();
    this.dependents = ["frontSeatHeight"];
  }
}

export default SeatDepthParameter;
