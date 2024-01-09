import("../../typedef.js");
import { config } from "../../config.js";
import Parameter from "../Parameter.js";

class BackrestTypeParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.fromImperial = (n) => n;
    this.toImperial = (n) => n;

    this.name = "backrestType";
    this.unit = "";
    this.min = 0;
    this.max = 2;
    this.step = 1;
    this.default = config.defaultInput.backrestType;
    this.labels = ["SHORT", "MEDIUM", "TALL"];
    this.valueMap = (n) => this.labels[n];
    this.dependents = ["backrestHeight"];
  }
}

export default BackrestTypeParameter;
