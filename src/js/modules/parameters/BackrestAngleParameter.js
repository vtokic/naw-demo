import("../../typedef.js");
import Parameter from "../Parameter.js";
import { deg2rad, rad2deg } from "../../util.js";

class BackrestAngleParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super(app);
    this.inputParameters = inputParameters;
    this.fromImperial = deg2rad;
    this.toImperial = rad2deg;

    this.name = "backrestAngle";
    this.label = app.config.inputLabels.backrestAngle;
    this.unit = "°";
    this.min = 80;
    this.max = 110;
    this.step = 5;
    this.default = app.config.defaultInput.backrestAngle;
    this.labels = (() => {
      const array = [];
      for (let i = this.min; i <= this.max; i += this.step) {
        if (i % 10) {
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

export default BackrestAngleParameter;
