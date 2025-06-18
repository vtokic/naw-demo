import("../../typedef.js");
import Parameter from "../Parameter.js";
import {in2mm, mm2in, rad2deg} from "../../util.js";

/**
 * Class representing the distance parameter from seat to footrest
 * @extends Parameter
 */
class SeatToFootrestParameter extends Parameter {
  /**
   * Create a seat to footrest parameter
   * @param {InputParameters} inputParameters - The input parameters object containing all wheelchair parameters
   * @param {Object} app - The application object containing configuration
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "seatToFootrest";
    this.label = app.config.inputLabels.seatToFootrest;
    this.unit = '"';
    this.min = 13.5;
    this.max = 19;
    this.step = 0.5;
    this.default = app.config.defaultInput.seatToFootrest;

    // Generate labels for UI display with empty labels for odd numbers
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

    this.dependents = [];
  }

  /**
   * Constrain the seat to footrest distance based on other parameters
   * @param {number} value - The initial value to constrain
   * @param {string} name - The name of the parameter (unused but part of interface)
   * @returns {number} - The constrained value
   */
  constrain(value, name) {
    // Ensure the footrest isn't too close to the front seat height
    if (value > +this.inputParameters.frontSeatHeight - in2mm(2)) {
      value = +this.inputParameters.frontSeatHeight - in2mm(2);
    }
    if (value < +this.inputParameters.frontSeatHeight - in2mm(4)) {
      value = +this.inputParameters.frontSeatHeight - in2mm(4);
    }

    /*
    // seat angle, front angle, front seat height constrain min value

    // get angle along the depth of the seat from height rise (as oposing) and depth (as hypotenuse)
    const rise = +this.inputParameters.frontSeatHeight - this.inputParameters.rearSeatHeight;

    // make the derived value available to the `WheelChair` class
    const seatAngle = Math.asin(rise / this.inputParameters.seatDepth);

    // Calculate the front arc angle by combining front angle and seat angle
    const frontArcAngle = +this.inputParameters.frontAngle + seatAngle;

    // Calculate arc length using tangent of half the front arc angle
    const arcLength = in2mm(4.5) * Math.tan(frontArcAngle / 2);

    // Calculate dimensions for determining the minimum footrest distance
    const b = +this.inputParameters.seatDepth + this.inputParameters.frameDepthExtension + arcLength;
    const a = b * Math.tan(seatAngle);

    // Calculate the vertical component using the Pythagorean theorem
    const vc = (a * b) / Math.sqrt(a * a + b * b);

    // Calculate leg height by adjusting rear seat height with vertical component
    const legHeight = +this.inputParameters.rearSeatHeight - in2mm(7) + vc;

    // Calculate leg length based on leg height and front angle
    const legLength = legHeight / Math.sin(+this.inputParameters.frontAngle);

    // Calculate gamma angle for determining minimum seat to footrest distance
    const gamma = Math.PI / 2 - (Math.PI / 2 - seatAngle + (Math.PI / 2 - this.inputParameters.frontAngle));

    // Calculate minimum seat to footrest distance with additional clearance
    const minS2F = legLength * Math.cos(gamma) + in2mm(2.5);

    // Ensure value isn't less than minimum calculated distance
    if (value < minS2F) {
      value = minS2F;
    }
    */

    // Apply standard min/max constraints from parent class
    value = super.constrain(value);
    return value;
  }
}

export default SeatToFootrestParameter;
