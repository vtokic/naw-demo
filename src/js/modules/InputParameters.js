import { deg2rad, in2mm, backrestType } from "../util";

class InputParameters {
  /**
   * Converts and constrains input data. Expects inputs in inches (due to US market)
   * and converts to milimeters (imported 3D model units).
   *
   * @todo @question Documentation for design logic and constraints mentions "Ergonomic Seat" as an input. This needs to be elaborated.
   * - @to Tanner
   *
   * @todo Constrain all parameters.
   *
   * @todo @done Account for all 18 parameters.
   *
   * @param {ImperialInputOptions} inputs `ImperialInputOptions` object with inputs in inches and degrees.
   */
  constructor(inputs) {
    /**
     * `Number` Rear seat width in milimeters
     *
     * @type {Number}
     */
    this.rearSeatWidth = this.sanitizeRearSeatWidth(inputs.rearSeatWidth); // expecting input in inches

    /**
     * `Boolean` flag indicating whether the seat has back to front taper.
     *
     * @todo @question Is `seatTaper` actually needed or can it be implied by `frontSeatWidth`
     * missing or equal to `rearSeatWidth`?
     * - @to Tanner
     *
     * @type {Boolean}
     */
    this.seatTaper = inputs.seatTaper;

    /**
     * `Number` width in milimeters.
     *
     * @todo @question Can `frontSeatWidth` be lower than 10" since the documentation is ambiguous?
     * - @to Tanner
     *
     * @type {Number}
     */
    this.frontSeatWidth = this.sanitizeFrontSeatWidth(
      inputs.frontSeatWidth,
      this.rearSeatWidth,
      this.seatTaper
    );

    /**
     * `Number` length of the seat plate in milimeters.
     *
     * @todo @question Is the upper bound of `seatDepth` 19" or 20", the documentation is ambiguous?
     * - @to Tanner
     *
     * @todo @done Missing logic.
     * @todo @done Missing sanitization.
     * @type {Number}
     */
    this.seatDepth = this.sanitizeSeatDepth(inputs.seatDepth);

    /**
     * `Number` extension of the frame depth beyond the seat depth.
     *
     * @todo @question Can the value of `frameDepthExtension` be 0 since the documentation is ambiguous?
     * - @to Tanner
     *
     * @todo @done Missing logic.
     * @todo @done Missing sanitization.
     * @type {Number}
     */
    this.frameDepthExtension = this.sanitizeFrameDepthExtension(
      inputs.frameDepthExtension,
      this.seatDepth
    );

    /**
     * `Number` distance from ground to rear edge of the seat in milimeters.
     * @todo @done Missing logic.
     * @todo @done Missing sanitization.
     * @type {Number}
     */
    this.rearSeatHeight = this.sanitizeRearSeatHeight(inputs.rearSeatHeight);

    /**
     * `Number` distance from ground to front edge of the seat in milimeters.
     * @todo @done Missing logic.
     * @todo @done Missing sanitization.
     * @type {Number}
     */
    this.frontSeatHeight = this.sanitizeFrontSeatHeight(
      inputs.frontSeatHeight,
      this.rearSeatHeight
    );

    /**
     * `Number` angle between frame legs and ground in radians.
     * @todo @done Missing logic.
     * @todo @done Missing sanitization.
     * @type {Number}
     */
    this.frontAngle = this.sanitizeFrontAngle(inputs.frontAngle);

    /**
     * `Number` distance from the seat plane to the footrest tube in milimeters.
     * @todo @done Missing logic.
     * @todo @done Missing sanitization.
     * @type {Number}
     */
    this.seatToFootrest = this.sanitizeSeatToFootrest(inputs.seatToFootrest, this.frontSeatHeight);

    /**
     * `Number` angle of the footrest plate around the footrest tube in radians.
     * @todo @question The documentation implies another input relating to `footrest angle`:
     * whether footrest angle is adjustable or not.
     * Do we need to add another `Boolean` input?
     * - @to Tanner
     * @todo @done Missing logic.
     * @todo @done Missing sanitization.
     * @type {Number}
     */
    this.footrestAngle = this.sanitizeFootrestAngle(inputs.footrestAngle);

    /**
     * `Number` width of the footrest in milimeters.
     *
     * @todo @question `footrestWidth` is defined in several different ways in the documentation.
     * What is the canonical definition?
     * - @to Tanner
     * @todo @question Based on some documentation, this seems to be directly derived from `frontSeatWidth`
     * for the "no taper" frame. Does this even need an input at this point?
     * - @to Tanner
     *
     * @todo @done Missing logic.
     * @todo @done Missing sanitization.
     * @type {Number}
     */
    this.footrestWidth = this.sanitizeFootrestWidth(inputs.footrestWidth, this.frontSeatWidth);

    /**
     * Type of the backrest post by size: Small, Medium, or Large.
     *
     * @todo @done Implement enum value.
     * @type {backrestType}
     */
    this.backrestType = inputs.backrestType;

    /**
     * `Number` height at which the backrest is attached in milimeters.
     * @todo @done Missing logic.
     * @todo @done Missing sanitization.
     * @type {Number}
     */
    this.backrestHeight = this.sanitizeBackrestHeight(inputs.backrestHeight, this.backrestType);

    /**
     * `Number` tilt of the backrest in radians.
     * @todo @done Missing logic.
     * @todo @done Missing sanitization.
     * @type {Number}
     */
    this.backrestAngle = this.sanitizeBackrestAngle(inputs.backrestAngle);

    /**
     * `Number` horizontal distance from back edge of the seat to the wheel axle in milimeters.
     * @todo @done Missing logic.
     * @todo @done Missing sanitization.
     * @type {Number}
     */
    this.centerOfGravity = this.sanitizeCenterOfGravity(inputs.centerOfGravity);

    /**
     * `Number` distance between rear wheels (bearings?) in milimeters.
     * @todo @done Missing logic.
     * @todo @done Missing sanitization.
     * @type {Number}
     */
    this.rearWheelSpacing = this.sanitizeRearWheelSpacing(inputs.rearWheelSpacing);

    /**
     * `Number` tilt of the wheels in radians.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.rearWheelCamber = this.sanitizeRearWheelCamber(
      inputs.rearWheelCamber,
      this.rearWheelSpacing
    );

    /**
     * `Number` wheel diameter in milimeters.
     * @todo Missing logic.
     * @todo Missing sanitization.
     * @type {Number}
     */
    this.rearWheelDiameter;
  }

  /**
   * Constrain `rearSeatWidth` to between 10" and 20" in 0.5" increments and convert to milimeters.
   *
   * @param {Number} rearSeatWidth `Number` rear seat width in inches.
   * @returns {Number} Constrained width in milimeters.
   */
  sanitizeRearSeatWidth(rearSeatWidth) {
    let sanitizedRearSeatWidth = in2mm(rearSeatWidth);
    const lowerBound = in2mm(10);
    const upperBound = in2mm(20);
    const increment = in2mm(0.5);

    if (sanitizedRearSeatWidth < lowerBound) {
      sanitizedRearSeatWidth = lowerBound;
    } else if (sanitizedRearSeatWidth < upperBound) {
      sanitizedRearSeatWidth = upperBound;
    }

    // floor to nearest increment
    sanitizedRearSeatWidth = sanitizedRearSeatWidth - (sanitizedRearSeatWidth % increment);
    return sanitizedRearSeatWidth;
  }

  /**
   * If seat width is tapered then this is constrained to a value
   * between 0.25" and 1.5" smaller than rearSeatWidth in 0.25" increments.
   *
   * If the seat is not tapered then this is equal to rearSeatWidth and input is ignored.
   *
   * @param {Number} frontSeatWidth `Number` front seat width in inches.
   * @param {Number} rearSeatWidth `Number` sanitized rear seat width.
   * @param {Number} seatTaper `Number` seat taper flag.
   * @returns {Number} Constrained width in milimeters.
   */
  sanitizeFrontSeatWidth(frontSeatWidth, rearSeatWidth, seatTaper) {
    let sanitizedFrontSeatWidth = in2mm(frontSeatWidth);
    const lowerBound = rearSeatWidth - in2mm(1.5);
    const upperBound = rearSeatWidth - in2mm(0.25);
    const increment = in2mm(0.25);

    if (!seatTaper) {
      return rearSeatWidth;
    }

    if (sanitizedFrontSeatWidth < lowerBound) {
      sanitizedFrontSeatWidth = lowerBound;
    } else if (sanitizedFrontSeatWidth < upperBound) {
      sanitizedFrontSeatWidth = upperBound;
    }

    // floor to nearest increment
    sanitizedFrontSeatWidth = sanitizedFrontSeatWidth - (sanitizedFrontSeatWidth % increment);
    return sanitizedFrontSeatWidth;
  }

  /**
   * Constrain `seatDepth` to between 10" and 20" in 0.5" increments and convert to milimeters.
   *
   * @param {Number} seatDepth `Number` seat depth in inches
   * @returns {Number} Constrained `seatDepth` in milimeters.
   */
  sanitizeSeatDepth(seatDepth) {
    let sanitizedSeatDepth = in2mm(seatDepth);
    const lowerBound = in2mm(10);
    const upperBound = in2mm(19);
    const increment = in2mm(0.5);

    if (sanitizedSeatDepth < lowerBound) {
      sanitizedSeatDepth = lowerBound;
    } else if (sanitizedSeatDepth < upperBound) {
      sanitizedSeatDepth = upperBound;
    }

    // floor to nearest increment
    sanitizedSeatDepth = sanitizedSeatDepth - (sanitizedSeatDepth % increment);
    return sanitizedSeatDepth;
  }

  /**
   * Constrain `frameDepthExtension` to 0" or in a range between 0.5" and 3"
   * in 0.25" increments and convert to milimeters.
   *
   * `seatDepth` plus `frameDepthExtension` cannot be greater than `seatDepth` upper bound.
   *
   * @param {Number} frameDepthExtension `Number` custom frame depth in inches
   * @param {Number} seatDepth `Number` sanitized seat depth
   * @returns {Number} Constrained frame depth in milimeters.
   */
  sanitizeFrameDepthExtension(frameDepthExtension, seatDepth) {
    if (!frameDepthExtension) {
      return 0;
    } else {
      let sanitizedFrameDepthExtension = in2mm(frameDepthExtension);
      const lowerBound = in2mm(0.5);
      const upperBound = Math.min(in2mm(3), in2mm(20) - seatDepth);
      const increment = in2mm(0.25);

      if (sanitizedFrameDepthExtension < lowerBound) {
        sanitizedFrameDepthExtension = lowerBound;
      } else if (sanitizedFrameDepthExtension < upperBound) {
        sanitizedFrameDepthExtension = upperBound;
      }

      // floor to nearest increment
      sanitizedFrameDepthExtension =
        sanitizedFrameDepthExtension - (sanitizedFrameDepthExtension % increment);

      return sanitizedFrameDepthExtension;
    }
  }

  /**
   * Constrain `rearSeatHeight` to between 12.5" and 20" in 0.5" increments and convert to milimeters.
   *
   * @param {Number} rearSeatHeight `Number` rear seat height in inches.
   * @returns {Number} `Number` constrained height in milimeters.
   */
  sanitizeRearSeatHeight(rearSeatHeight) {
    let sanitizedRearSeatHeight = in2mm(rearSeatHeight);
    const lowerBound = in2mm(12.5);
    const upperBound = in2mm(20);
    const increment = in2mm(0.5);

    if (sanitizedRearSeatHeight < lowerBound) {
      sanitizedRearSeatHeight = lowerBound;
    } else if (sanitizedRearSeatHeight < upperBound) {
      sanitizedRearSeatHeight = upperBound;
    }

    // floor to nearest increment
    sanitizedRearSeatHeight = sanitizedRearSeatHeight - (sanitizedRearSeatHeight % increment);

    return sanitizedRearSeatHeight;
  }

  /**
   * Constrain `frontSeatHeight` to between 16" and 21" in 0.5" increments and convert to milimeters.
   * Cannot be greater than `rearSeatHeight`.
   *
   * @param {Number} frontSeatHeight `Number`
   * @param {Number} rearSeatHeight `Number` sanitized rear seat height.
   * @returns {Number} `Number` constrained height in milimeters.
   */
  sanitizeFrontSeatHeight(frontSeatHeight, rearSeatHeight) {
    let sanitizedFrontSeatHeight = in2mm(frontSeatHeight);
    const lowerBound = in2mm(16);
    const upperBound = in2mm(21);
    const increment = in2mm(0.5);

    if (sanitizedFrontSeatHeight < lowerBound) {
      sanitizedFrontSeatHeight = lowerBound;
    } else if (sanitizedFrontSeatHeight < upperBound) {
      sanitizedFrontSeatHeight = upperBound;
    }

    if (sanitizedFrontSeatHeight > rearSeatHeight) {
      sanitizedFrontSeatHeight = rearSeatHeight;
    }

    // floor to nearest increment
    sanitizedFrontSeatHeight = sanitizedFrontSeatHeight - (sanitizedFrontSeatHeight % increment);

    return sanitizedFrontSeatHeight;
  }

  /**
   * Constrain `frontAngle` to between 70° and 90° in 5° increments and convert to radians.
   *
   * @param {Number} frontAngle `Number` angle in degrees
   * @returns {Number} `Number` sanitized angle in radians
   */
  sanitizeFrontAngle(frontAngle) {
    let sanitizedFrontAngle = deg2rad(frontAngle);
    const lowerBound = deg2rad(70);
    const upperBound = deg2rad(90);
    const increment = deg2rad(5);

    if (sanitizedFrontAngle < lowerBound) {
      sanitizedFrontAngle = lowerBound;
    } else if (sanitizedFrontAngle < upperBound) {
      sanitizedFrontAngle = upperBound;
    }

    // floor to nearest increment
    sanitizedFrontAngle = sanitizedFrontAngle - (sanitizedFrontAngle % increment);

    return sanitizedFrontAngle;
  }

  /**
   * Constrain `seatToFootrest` to between 13.5" and 19" in 0.5" increments and convert to milimeters.
   * Must be at least 2" smaller than `frontSeatHeight`.
   *
   * @param {Number} seatToFootrest `Number` distance from the seat plane to the footrest tube in inches.
   * @param {Number} frontSeatHeight `Number` sanitized front seat height.
   * @returns {Number} `Number` constrained distance in milimeters.
   */
  sanitizeSeatToFootrest(seatToFootrest, frontSeatHeight) {
    let sanitizedSeatToFootrest = in2mm(seatToFootrest);
    const lowerBound = in2mm(13.5);
    const upperBound = in2mm(19);
    const frontSeatHeightConstraint = in2mm(2);
    const increment = in2mm(0.5);

    if (sanitizedSeatToFootrest < lowerBound) {
      sanitizedSeatToFootrest = lowerBound;
    } else if (sanitizedSeatToFootrest < upperBound) {
      sanitizedSeatToFootrest = upperBound;
    }

    if (frontSeatHeight - sanitizedSeatToFootrest > frontSeatHeightConstraint) {
      sanitizedSeatToFootrest = frontSeatHeight - frontSeatHeightConstraint;
    }

    // floor to nearest increment
    sanitizedSeatToFootrest = sanitizedSeatToFootrest - (sanitizedSeatToFootrest % increment);

    return sanitizedSeatToFootrest;
  }

  /**
   * Constrain `footrestAngle` to between 0° and 10° in 1° increments and convert to radians.
   *
   * @param {Number} footrestAngle `Number` angle in degrees
   * @returns {Number} `Number` sanitized angle in radians
   */
  sanitizeFootrestAngle(footrestAngle) {
    let sanitizedFootrestAngle = deg2rad(footrestAngle);
    const lowerBound = deg2rad(0);
    const upperBound = deg2rad(10);
    const increment = deg2rad(1);

    if (sanitizedFootrestAngle < lowerBound) {
      sanitizedFootrestAngle = lowerBound;
    } else if (sanitizedFootrestAngle < upperBound) {
      sanitizedFootrestAngle = upperBound;
    }

    // floor to nearest increment
    sanitizedFootrestAngle = sanitizedFootrestAngle - (sanitizedFootrestAngle % increment);

    return sanitizedFootrestAngle;
  }

  /**
   * For the existing "square frame" variant, simply constrain to 2.5" less than `frontSeatWidth`.
   *
   * @param {Number} footrestWidth `Number` input width in inches
   * @param {Number} frontSeatWidth `Number` sanitized front seat width
   * @returns {Number} `Number` sanitized footrest width in milimeters
   */
  sanitizeFootrestWidth(footrestWidth, frontSeatWidth) {
    let sanitizedFootrestWidth = in2mm(footrestWidth);
    const footrestWidthConstraint = in2mm(2.5);

    sanitizedFootrestWidth = frontSeatWidth - footrestWidthConstraint;
    return sanitizedFootrestWidth;
  }

  /**
   * Position of the backrest. Falls into ranges depending on backpost type:
   * - "Short": range between 8.5" and 11.5"
   * - "Medium": range between 12" and 16.5"
   * - "Tall": range between 16" and 20.5"
   *
   * @todo @question Backrest position does not have defined increments. I'm assuming it's 0.5"?
   * Even if it's fully unconstrained, I need some granularity in inputs.
   * - @to Tanner
   *
   * @param {Number} backrestHeight `Number` input width in inches
   * @param {backrestType} type value from backrestType enum
   * @returns {Number} `Number` sanitized footrest width in milimeters
   */
  sanitizeBackrestHeight(backrestHeight, type) {
    let sanitizedBackrestHeight = in2mm(backrestHeight);
    let lowerBound, upperBound, increment;

    if (type === backrestType.SHORT) {
      lowerBound = in2mm(8.5);
      upperBound = in2mm(11.5);
      increment = in2mm(0.5);
    } else if (type === backrestType.MEDIUM) {
      lowerBound = in2mm(12);
      upperBound = in2mm(16.5);
      increment = in2mm(0.5);
    } else if (type === backrestType.TALL) {
      lowerBound = in2mm(16);
      upperBound = in2mm(20.5);
      increment = in2mm(0.5);
    }

    if (sanitizedBackrestHeight < lowerBound) {
      sanitizedBackrestHeight = lowerBound;
    } else if (sanitizedBackrestHeight < upperBound) {
      sanitizedBackrestHeight = upperBound;
    }

    // floor to nearest increment
    sanitizedBackrestHeight = sanitizedBackrestHeight - (sanitizedBackrestHeight % increment);

    return sanitizedBackrestHeight;
  }

  /**
   * Constrain `backrestAngle` to between 80° and 110° in 5° increments and convert to radians.
   *
   * @param {Number} backrestAngle `Number` angle in degrees
   * @returns {Number} `Number` sanitized angle in radians
   */
  sanitizeBackrestAngle(backrestAngle) {
    let sanitizedBackrestAngle = deg2rad(backrestAngle);
    const lowerBound = deg2rad(80);
    const upperBound = deg2rad(110);
    const increment = deg2rad(5);

    if (sanitizedBackrestAngle < lowerBound) {
      sanitizedBackrestAngle = lowerBound;
    } else if (sanitizedBackrestAngle < upperBound) {
      sanitizedBackrestAngle = upperBound;
    }

    // floor to nearest increment
    sanitizedBackrestAngle = sanitizedBackrestAngle - (sanitizedBackrestAngle % increment);

    return sanitizedBackrestAngle;
  }

  /**
   * Constrain `centerOfGravity` to between 0" and 5" in 0.25" increments and convert to milimeters.
   *
   * @param {Number} centerOfGravity `Number` center of gravity in inches.
   * @returns {Number} `Number` constrained center of gravity in milimeters.
   */
  sanitizeCenterOfGravity(centerOfGravity) {
    let sanitizedCenterOfGravity = in2mm(centerOfGravity);
    const lowerBound = in2mm(0);
    const upperBound = in2mm(5);
    const increment = in2mm(0.25);

    if (sanitizedCenterOfGravity < lowerBound) {
      sanitizedCenterOfGravity = lowerBound;
    } else if (sanitizedCenterOfGravity < upperBound) {
      sanitizedCenterOfGravity = upperBound;
    }

    // floor to nearest increment
    sanitizedCenterOfGravity = sanitizedCenterOfGravity - (sanitizedCenterOfGravity % increment);

    return sanitizedCenterOfGravity;
  }

  /**
   * Constrain `rearWheelSpacing` to between 0.5" and 1.75" in 0.25" increments and convert to milimeters.
   *
   * @todo Implement compatibility matrix.
   * @todo @question There is a compatibility matrix between wheel spacing and
   * camber in the documentation. Which way should I create the dependency?
   * Should the spacing constrain the camber or the other way around?
   * (Initially implementing so the spacing constrains the camber.
   * And having implemented it as such it seems obvious that I should have done it the other way.)
   * - @to Tanner
   *
   * @param {Number} rearWheelSpacing `Number` wheel spacing in inches.
   * @returns {Number} `Number` constrained wheel spacing in milimeters.
   */
  sanitizeRearWheelSpacing(rearWheelSpacing) {
    let sanitizedRearWheelSpacing = in2mm(rearWheelSpacing);
    const lowerBound = in2mm(0.5);
    const upperBound = in2mm(1.75);
    const increment = in2mm(0.25);

    if (sanitizedRearWheelSpacing < lowerBound) {
      sanitizedRearWheelSpacing = lowerBound;
    } else if (sanitizedRearWheelSpacing < upperBound) {
      sanitizedRearWheelSpacing = upperBound;
    }

    // floor to nearest increment
    sanitizedRearWheelSpacing = sanitizedRearWheelSpacing - (sanitizedRearWheelSpacing % increment);

    return sanitizedRearWheelSpacing;
  }

  /**
   * Constrain `rearWheelCamber` to between 0° and 4° in 2° increments and convert to radians.
   *
   * @todo @question The documentation is ambiguous whether upper bound on rear wheel camber
   * is 4° or 6°. Please confirm the correct value.
   * (Initially implementing as 4°)
   * - @to Tanner
   *
   * @param {Number} rearWheelCamber `Number` camber in degrees.
   * @param {Number} rearWheelSpacing `Number` sanitized `rearWheelSpacing` in milimeters.
   * @returns {Number} `Number` sanitized camber in radians.
   */
  sanitizeRearWheelCamber(rearWheelCamber, rearWheelSpacing) {
    let sanitizedRearWheelCamber = deg2rad(rearWheelCamber);
    const lowerBound = deg2rad(0);
    const upperBound = deg2rad(4);
    const increment = deg2rad(2);

    if (sanitizedRearWheelCamber < lowerBound) {
      sanitizedRearWheelCamber = lowerBound;
    } else if (sanitizedRearWheelCamber < upperBound) {
      sanitizedRearWheelCamber = upperBound;
    }

    // floor to nearest increment
    sanitizedRearWheelCamber = sanitizedRearWheelCamber - (sanitizedRearWheelCamber % increment);

    return sanitizedRearWheelCamber;
  }
}

export default InputParameters;
