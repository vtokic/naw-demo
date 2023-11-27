import { in2mm } from "../util";

/**
 * @description Converts and constrains input data. Expects inputs in inches (US market) and converts to milimeters (imported 3D model units).
 * @todo Ask if `seatTaper` is actually needed or if it can be implied by `frontSeatWidth` missing or equal to `rearSeatWidth`.
 * @todo Account for all 18 parameters.
 * @todo Constrain all parameters.
 *
 * @param {InputOptions} inputs `InputOptions` object with inputs in inches.
 */
class InputParameters {
  constructor(inputs) {
    /**
     * `Number` Rear seat width in milimeters
     * @type {Number}
     */
    this.rearSeatWidth = this.sanitizeRearSeatWidth(in2mm(inputs.rearSeatWidth)); // expecting input in inches

    /**
     * `Boolean` flag indicating whether the seat has back to front taper.
     * @type {Boolean}
     */
    this.seatTaper = inputs.seatTaper;

    /**
     * `Number` width in milimeters.
     * @todo Ask if this can be lower than 10" since the documentation is ambiguous.
     * @type {Number}
     */
    this.frontSeatWidth = this.sanitizeFrontSeatWidth(in2mm(inputs.frontSeatWidth));

    /**
     * `Number` length of the seat plate in milimeters.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.frameDepth;

    /**
     * `Number` distance from ground to rear edge of the seat in milimeters.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.rearSeatHeight;

    /**
     * `Number` distance from ground to front edge of the seat in milimeters.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.frontSeatHeight;

    /**
     * `Number` angle between frame legs and ground in radians.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.frontAngle;

    /**
     * `Number` distance from te seat plane to the footrest tube in milimeters.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.seatToFootrest;

    /**
     * `Number` angle of the footrest plate around the footrest tube in radians.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.footrestAngle;

    /**
     * `Number` width of the footrest in milimeters.
     * @todo Ask for clarification since there are different conflicting definitions in the dcumentation.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.footrestWidth;

    /**
     * `Number` height of the posts that carry the backrest in milimeters.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.seatBackPostHeight;

    /**
     * `Number` height at which the backrest is attached in milimeters.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.seatBackHeight;

    /**
     * `Number` tilt of the backrest in radians.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.seatBackAngle;

    /**
     * `Number` horizontal distance from back edge of the seat to the wheel axle in milimeters.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.centerOfGravity;

    /**
     * `Number` distance between rear wheels (bearings?) in milimeters.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.rearWheelSpacing;

    /**
     * `Number` tilt of the wheels in radians.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.rearWheelCamber;

    /**
     * `Number` wheel diameter in milimeters.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.rearWheelDiameter;
  }

  /**
   * Constrain rear seat width to between 10" and 20" in 0.5" increments and convert to milimeters.
   *
   * @param {Number} width `Number` rear seat width in inches.
   * @returns {Number} Constrained width in milimeters.
   */
  sanitizeRearSeatWidth(width) {
    let constrained = width;
    const lowerBound = in2mm(10);
    const upperBound = in2mm(20);
    const increment = in2mm(0.5);

    if (width < lowerBound) {
      constrained = lowerBound;
    } else if (width < upperBound) {
      constrained = upperBound;
    }

    // floor to nearest increment
    constrained = constrained - (constrained % increment);
    return constrained;
  }

  /**
   * If seat width is tapered (see `InputParameters.seatTaper`) then this is
   * constrained to a value between 0.25" and 1.5" smaller than rearSeatWidth in 0.25" increments.
   *
   * If the seat is not tapered then this is equal to rearSeatWidth and input is ignored.
   *
   * @param {Number} width `Number` front seat width in inches.
   * @returns {Number} Constrained width in milimeters.
   */
  sanitizeFrontSeatWidth(width) {
    let constrained = width;
    const lowerBound = this.rearSeatWidth - in2mm(1.5);
    const upperBound = this.rearSeatWidth - in2mm(0.25);
    const increment = in2mm(0.25);

    if (!this.seatTaper) {
      return this.rearSeatWidth;
    }

    if (width < lowerBound) {
      constrained = lowerBound;
    } else if (width < upperBound) {
      constrained = upperBound;
    }

    // floor to nearest increment
    constrained = constrained - (constrained % increment);
    return constrained;
  }
}

export default InputParameters;
