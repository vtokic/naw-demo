import("../../typedef.js");
import Parameter from "../Parameter.js";
import { in2mm, mm2in, rad2deg } from "../../util.js";

class SeatToFootrestParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "seatToFootrest";
    this.label = "Seat to Footrest";
    this.unit = '"';
    this.min = 13.5;
    this.max = 19;
    this.step = 0.5;
    this.default = app.config.defaultInput.seatToFootrest;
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

  constrain(value, name) {
    if (value > +this.inputParameters.frontSeatHeight - in2mm(2)) {
      value = +this.inputParameters.frontSeatHeight - in2mm(2);
    }

    // seat angle, front angle, front seat height constrain min value

    // get angle along the depth of the seat from height rise (as oposing) and depth (as hypotenuse)
    const rise = +this.inputParameters.frontSeatHeight - this.inputParameters.rearSeatHeight;

    // make the derived value available to the `WheelChair` class
    const seatAngle = Math.asin(rise / this.inputParameters.seatDepth);

    const frontArcAngle = +this.inputParameters.frontAngle + seatAngle;
    const arcLength = in2mm(4.5) * Math.tan(frontArcAngle / 2);

    const b =
      +this.inputParameters.seatDepth + this.inputParameters.frameDepthExtension + arcLength;
    const a = b * Math.tan(seatAngle);
    const vc = (a * b) / Math.sqrt(a * a + b * b);

    const legHeight = +this.inputParameters.rearSeatHeight - in2mm(7) + vc;

    const legLength = legHeight / Math.sin(+this.inputParameters.frontAngle);
    const gamma =
      Math.PI / 2 - (Math.PI / 2 - seatAngle + (Math.PI / 2 - this.inputParameters.frontAngle));
    /*
    console.log(`90 - ((90 - ${rad2deg(seatAngle).toFixed(2)}) + (90 - ${rad2deg(this.inputParameters.frontAngle).toFixed(2)}))`);
    console.log(`90 - (( ${(90 -rad2deg(seatAngle)).toFixed(2)}) + (${(90 -rad2deg(this.inputParameters.frontAngle)).toFixed(2)}))`);
    console.log(`90 -  ${((90-rad2deg(seatAngle)) + (90-rad2deg(this.inputParameters.frontAngle))).toFixed(2)}`);
    console.log(`${90 -  ((90-rad2deg(seatAngle)) + (90-rad2deg(this.inputParameters.frontAngle))).toFixed(2)}`);
    */

    const minS2F = legLength * Math.cos(gamma) + in2mm(2.5);

    if (value < minS2F) {
      value = minS2F;
    }

    //console.log(rad2deg(gamma).toFixed(2), mm2in(legLength).toFixed(2), mm2in(minS2F).toFixed(2));

    value = super.constrain(value);
    return value;
  }
}

export default SeatToFootrestParameter;
