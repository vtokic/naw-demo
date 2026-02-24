import("../../typedef.js");
import {in2mm, mm2in} from "../../util.js";
import Parameter from "../Parameter.js";

class RearWheelSpacingParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "rearWheelSpacing";
    this.label = app.config.inputLabels.rearWheelSpacing;
    this.unit = '"';
    this.min = 0.75;
    this.max = 1.75;
    this.step = 0.125;
    this.default = app.config.defaultInput.rearWheelSpacing;
    this.labels = (() => {
      const array = [];
      array.push(`${this.min}${this.unit}`);
      for (let i = this.min + this.step; i < this.max; i += this.step) {
        array.push("");
      }
      array.push(`${this.max}${this.unit}`);
      return array;
    })();
    this.dependents = [];
  }

  constrain(value, from) {
    if (+this.inputParameters.poweredAxle === 1) {
      value = in2mm(1.25);
      value = super.constrain(value);
      return value;
    }

    /*
    function constrain(rearSeatHeight, rearWheelCamber, inputRearWheelSpacing) {
      // Data representation of the table
      const minimalRWS = {
        "0deg": {
          14.5: 1.75,
          15: 1.75,
          15.5: 1.5,
          16: 1.5,
          16.5: 1.5,
          17: 1.5,
          17.5: 1.5,
          18: 1.5,
          18.5: 1.5,
          19: 1.5,
        },
        "2deg": {
          14.5: 1.5,
          15: 1.25,
          15.5: 1.25,
          16: 1.25,
          16.5: 1.25,
          17: 1,
          17.5: 1,
          18: 1,
          18.5: 1,
          19: 1,
        },
        "4deg": {
          14.5: 1,
          15: 1,
          15.5: 1,
          16: 1,
          16.5: 0.75,
          17: 0.75,
          17.5: 0.75,
          18: 0.75,
          18.5: 0.75,
          19: 0.75,
        },
      };

      // Convert rearWheelCamber to key format (e.g., '0deg')
      let camberKey = rearWheelCamber + "deg";

      // List of possible rearSeatHeight values from the table
      let rshValues = [14.5, 15, 15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19];

      // Parse rearSeatHeight and cap it at 19 if it's greater
      let rshValue = parseFloat(rearSeatHeight);
      if (rshValue > 19) {
        rshValue = 19;
      }

      // Find the largest rearSeatHeight from the table that is less than or equal to rshValue
      let rshKey = rshValues[0];
      for (let i = 0; i < rshValues.length; i++) {
        if (rshValues[i] <= rshValue) {
          rshKey = rshValues[i];
        } else {
          break;
        }
      }
      rshKey = rshKey.toString();

      // Look up the minimal rearWheelSpacing from the table
      let minRWS = minimalRWS[camberKey][rshKey];

      // Constrain the inputRearWheelSpacing
      if (inputRearWheelSpacing < minRWS) {
        return minRWS;
      } else {
        return inputRearWheelSpacing;
      }
    }

    value = in2mm(
      constrain(
        +this.inputParameters.rearSeatHeight.imperial,
        +this.inputParameters.rearWheelCamber.imperial,
        mm2in(value)
      )
    );
    */

    if (+this.inputParameters.rearWheelCamber.imperial === 0) {
      if (+this.inputParameters.rearSeatHeight.imperial <= 15) {
        value = in2mm(1.5);
      } else if (+this.inputParameters.rearSeatHeight.imperial <= 16) {
        if (value < in2mm(1.25)) {
          value = in2mm(1.25);
        } else if (value > in2mm(1.5)) {
          value = in2mm(1.5);
        }
      } else {
        if (value < in2mm(1)) {
          value = in2mm(1);
        } else if (value > in2mm(1.5)) {
          value = in2mm(1.5);
        }
      }
    } else if (+this.inputParameters.rearWheelCamber.imperial === 2) {
      if (value < in2mm(0.875)) {
        value = in2mm(0.875);
      } else if (value > in2mm(1.25)) {
        value = in2mm(1.25);
      }
    } else if (+this.inputParameters.rearWheelCamber.imperial === 4) {
      if (value < in2mm(0.75)) {
        value = in2mm(0.75);
      } else if (value > in2mm(1.25)) {
        value = in2mm(1.25);
      }
    }

    value = super.constrain(value);
    return value;
  }
}

export default RearWheelSpacingParameter;
