import("../../typedef.js");
import Parameter from "../Parameter.js";
import { deg2rad, rad2deg } from "../../util.js";

class FootrestAngleParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.fromImperial = deg2rad;
    this.toImperial = rad2deg;

    this.name = "footrestAngle";
    this.label = app.config.inputLabels.footrestAngle;
    this.unit = "°";
    this.min = 0;
    this.max = 10;
    this.step = 1;
    this.default = app.config.defaultInput.footrestAngle;
    this.labels = (() => {
      const array = [];
      for (let i = this.min; i <= this.max; i += this.step) {
        if (i % 5) {
          array.push("");
        } else {
          array.push(`${i}${this.unit}`);
        }
      }
      return array;
    })();
    this.dependents = [];
  }
}

export default FootrestAngleParameter;
