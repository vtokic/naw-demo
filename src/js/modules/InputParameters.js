import("../typedef");
import { backrestType, camberRiserClampType, seatType, tubeType } from "../enum";
import { deg2rad, in2mm, mm2in, rad2deg, roundToIncrement } from "../util";

class InputParameters {
  /**
   * Converts and constrains input data. Expects inputs in inches (due to US market)
   * and converts to milimeters (imported 3D model units).
   *
   * @param {ImperialInputOptions} inputs `ImperialInputOptions` object with inputs in inches and degrees.
   */
  constructor(inputs) {
    this.applyImperial(inputs);
  }

  /**
   * Digest inputs
   * @param {ImperialInputOptions} inputs
   */
  applyImperial(inputs) {
    /**
     * Type of the camberRiserClamp, either `NOGUARD` or `GUARD`.
     * @type {camberRiserClampType}
     */
    this.camberRiserClampType = +inputs.camberRiserClampType;

    /**
     * Type of the seat, either `HARD` or `SOFT`.
     * @type {seatType}
     */
    this.seatType = +inputs.seatType;

    /**
     * `Number` The width of the chair at the back of the seat measured from outside to outside of the main frame.
     *
     * @type {Number}
     */
    this.rearSeatWidth = this.sanitizeRearSeatWidth(inputs.rearSeatWidth); // expecting input in inches

    /**
     * `Boolean` flag indicating whether the seat has back to front taper. (unused for now)
     *
     * @todo ignored for now, will probably be implemented as an alternative input for `frontSeatWidth`
     * @type {Boolean}
     */
    this.seatTaper = inputs.seatTaper;

    /**
     * `Number` width in milimeters.
     *
     * @todo rework `frontSeatWidth` to match the documentation updates
     * @type {Number}
     */
    this.frontSeatWidth = this.sanitizeFrontSeatWidth(inputs.frontSeatWidth, this.rearSeatWidth);

    /**
     * `Number` length of the seat plate in milimeters.
     *
     * @type {Number}
     */
    this.seatDepth = this.sanitizeSeatDepth(inputs.seatDepth);

    /**
     * `Number` extension of the frame depth beyond the seat depth.
     *
     * @type {Number}
     */
    this.frameDepthExtension = this.sanitizeFrameDepthExtension(
      inputs.frameDepthExtension,
      this.seatDepth
    );

    /**
     * `Number` distance from ground to rear edge of the seat in milimeters.
     * @type {Number}
     */
    this.rearSeatHeight = this.sanitizeRearSeatHeight(inputs.rearSeatHeight);

    /**
     * `Number` distance from ground to front edge of the seat in milimeters.
     * @type {Number}
     */
    this.frontSeatHeight = this.sanitizeFrontSeatHeight(
      inputs.frontSeatHeight,
      this.rearSeatHeight
    );

    /**
     * `Number` angle between frame legs and ground in radians.
     * @type {Number}
     */
    this.frontAngle = this.sanitizeFrontAngle(inputs.frontAngle);

    /**
     * `Number` distance from the seat plane to the footrest tube in milimeters.
     * @type {Number}
     */
    this.seatToFootrest = this.sanitizeSeatToFootrest(inputs.seatToFootrest, this.frontSeatHeight);

    /**
     * `Number` angle of the footrest plate around the footrest tube in radians.
     * @type {Number}
     */
    this.footrestAngle = this.sanitizeFootrestAngle(inputs.footrestAngle);

    /**
     * `Number` width of the footrest in milimeters.
     * Directly derived from `frontSeatWidth` for the "no taper" frame. Will become an input when we add "V" and "Y" frames.
     *
     * @type {Number}
     */
    this.footrestWidth = this.sanitizeFootrestWidth(inputs.footrestWidth, this.frontSeatWidth);

    /**
     * Type of the backrest post by size: Small, Medium, or Large.
     * @type {backrestType}
     */
    this.backrestType = +inputs.backrestType;

    /**
     * `Number` height at which the backrest is attached in milimeters.
     * @type {Number}
     */
    this.backrestHeight = this.sanitizeBackrestHeight(inputs.backrestHeight, this.backrestType);

    /**
     * `Number` tilt of the backrest in radians.
     * @type {Number}
     */
    this.backrestAngle = this.sanitizeBackrestAngle(inputs.backrestAngle);

    /**
     * `Number` horizontal distance from back edge of the seat to the wheel axle in milimeters.
     * @type {Number}
     */
    this.centerOfGravity = this.sanitizeCenterOfGravity(inputs.centerOfGravity);

    /**
     * `Number` distance between rear wheels (bearings?) in milimeters.
     * @type {Number}
     */
    this.rearWheelSpacing = this.sanitizeRearWheelSpacing(inputs.rearWheelSpacing);

    /**
     * `Number` tilt of the wheels in radians.
     * @type {Number}
     */
    this.rearWheelCamber = this.sanitizeRearWheelCamber(
      inputs.rearWheelCamber,
      this.rearWheelSpacing
    );

    /**
     * `Number` wheel diameter in milimeters.
     * @type {Number}
     */
    this.rearWheelDiameter = this.sanitizeRearWheelDiameter(inputs.rearWheelDiameter);
  }

  /**
   * Convert current state to imperial (inches and degrees) and return the object.
   * @returns {ImperialInputOptions}
   */
  getImperial() {
    return {
      camberRiserClampType: this.camberRiserClampType,
      seatType: this.seatType,
      rearSeatWidth: mm2in(this.rearSeatWidth),
      seatTaper: this.seatTaper,
      frontSeatWidth: mm2in(this.frontSeatWidth),
      seatDepth: mm2in(this.seatDepth),
      frameDepthExtension: mm2in(this.frameDepthExtension),
      rearSeatHeight: mm2in(this.rearSeatHeight),
      frontSeatHeight: mm2in(this.frontSeatHeight),
      frontAngle: rad2deg(this.frontAngle),
      seatToFootrest: mm2in(this.seatToFootrest),
      footrestAngle: rad2deg(this.footrestAngle),
      footrestWidth: mm2in(this.footrestWidth),
      backrestType: this.backrestType,
      backrestHeight: mm2in(this.backrestHeight),
      backrestAngle: rad2deg(this.backrestAngle),
      centerOfGravity: mm2in(this.centerOfGravity),
      rearWheelSpacing: mm2in(this.rearWheelSpacing),
      rearWheelCamber: rad2deg(this.rearWheelCamber),
      rearWheelDiameter: mm2in(this.rearWheelDiameter),
    };
  }

  /**
   * Constrain `rearSeatWidth` to between 10" and 20" in 0.5" increments and convert to milimeters.
   *
   * If seat has taper, must be greater than 12".
   *
   *
   *
   * @todo update logic to reflect constraints above.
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
    } else if (sanitizedRearSeatWidth > upperBound) {
      sanitizedRearSeatWidth = upperBound;
    }

    sanitizedRearSeatWidth = roundToIncrement(sanitizedRearSeatWidth, increment);
    return sanitizedRearSeatWidth;
  }

  /**
   * If seat width is tapered then this is constrained to a value
   * between 0 and 1.5" smaller than (rearSeatWidth - 2 tube thicknesses) in 0.25" increments.
   *
   * @todo implement it such that the narrowest point of the frame must be at least 10"
   *
   * @param {Number} frontSeatWidth `Number` front seat width in inches.
   * @param {Number} rearSeatWidth `Number` sanitized rear seat width.
   * @returns {Number} Constrained width in milimeters.
   */
  sanitizeFrontSeatWidth(frontSeatWidth, rearSeatWidth) {
    let sanitizedFrontSeatWidth = in2mm(frontSeatWidth);
    const lowerBound = rearSeatWidth - tubeType.THICK - in2mm(1.5);
    const upperBound = rearSeatWidth - tubeType.THICK - in2mm(0);
    const increment = in2mm(0.25);

    if (sanitizedFrontSeatWidth < lowerBound) {
      sanitizedFrontSeatWidth = lowerBound;
    } else if (sanitizedFrontSeatWidth > upperBound) {
      sanitizedFrontSeatWidth = upperBound;
    }

    sanitizedFrontSeatWidth = roundToIncrement(sanitizedFrontSeatWidth, increment);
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
    } else if (sanitizedSeatDepth > upperBound) {
      sanitizedSeatDepth = upperBound;
    }

    sanitizedSeatDepth = roundToIncrement(sanitizedSeatDepth, increment);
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
      } else if (sanitizedFrameDepthExtension > upperBound) {
        sanitizedFrameDepthExtension = upperBound;
      }

      sanitizedFrameDepthExtension = roundToIncrement(sanitizedFrameDepthExtension, increment);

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
    } else if (sanitizedRearSeatHeight > upperBound) {
      sanitizedRearSeatHeight = upperBound;
    }

    sanitizedRearSeatHeight = roundToIncrement(sanitizedRearSeatHeight, increment);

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
    } else if (sanitizedFrontSeatHeight > upperBound) {
      sanitizedFrontSeatHeight = upperBound;
    }

    if (sanitizedFrontSeatHeight < rearSeatHeight) {
      sanitizedFrontSeatHeight = rearSeatHeight;
    }

    sanitizedFrontSeatHeight = roundToIncrement(sanitizedFrontSeatHeight, increment);

    return sanitizedFrontSeatHeight;
  }

  /**
   * Constrain `frontAngle` to between 70° and 90° in 5° increments and convert to radians.
   *
   * @todo remove test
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
    } else if (sanitizedFrontAngle > upperBound) {
      sanitizedFrontAngle = upperBound;
    }

    sanitizedFrontAngle = roundToIncrement(sanitizedFrontAngle, increment);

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
    } else if (sanitizedSeatToFootrest > upperBound) {
      sanitizedSeatToFootrest = upperBound;
    }

    if (frontSeatHeight - sanitizedSeatToFootrest < frontSeatHeightConstraint) {
      sanitizedSeatToFootrest = frontSeatHeight - frontSeatHeightConstraint;
    }

    sanitizedSeatToFootrest = roundToIncrement(sanitizedSeatToFootrest, increment);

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
    } else if (sanitizedFootrestAngle > upperBound) {
      sanitizedFootrestAngle = upperBound;
    }

    sanitizedFootrestAngle = roundToIncrement(sanitizedFootrestAngle, increment);

    return sanitizedFootrestAngle;
  }

  /**
   * For the existing "square frame" variant, simply constrain to 2.5" less than `frontSeatWidth`.
   *
   * @todo The definition is false, and the logic is wrong. This input is unused for now and instead derived from model.
   * - note: It will become relevant in "V frame" and "Y frame" models.
   *
   * @param {Number} footrestWidth `Number` input width in inches.
   * @param {Number} frontSeatWidth `Number` sanitized front seat width.
   * @returns {Number} `Number` sanitized footrest width in milimeters.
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
   * In 0.375" increments based on the hole patterns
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
    } else if (type === backrestType.MEDIUM) {
      lowerBound = in2mm(12);
      upperBound = in2mm(16.5);
    } else if (type === backrestType.TALL) {
      lowerBound = in2mm(16);
      upperBound = in2mm(20.5);
    }
    increment = in2mm(0.375);

    if (sanitizedBackrestHeight < lowerBound) {
      sanitizedBackrestHeight = lowerBound;
    } else if (sanitizedBackrestHeight > upperBound) {
      sanitizedBackrestHeight = upperBound;
    }

    sanitizedBackrestHeight = roundToIncrement(sanitizedBackrestHeight, increment);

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
    } else if (sanitizedBackrestAngle > upperBound) {
      sanitizedBackrestAngle = upperBound;
    }

    sanitizedBackrestAngle = roundToIncrement(sanitizedBackrestAngle, increment);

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
    } else if (sanitizedCenterOfGravity > upperBound) {
      sanitizedCenterOfGravity = upperBound;
    }

    sanitizedCenterOfGravity = roundToIncrement(sanitizedCenterOfGravity, increment);

    return sanitizedCenterOfGravity;
  }

  /**
   * Constrain `rearWheelCamber` to between 0° and 4° in 2° increments and convert to radians.
   *
   * @param {Number} rearWheelCamber `Number` camber in degrees.
   * @returns {Number} `Number` sanitized camber in radians.
   */
  sanitizeRearWheelCamber(rearWheelCamber) {
    let sanitizedRearWheelCamber = deg2rad(rearWheelCamber);
    const lowerBound = deg2rad(0);
    const upperBound = deg2rad(4);
    const increment = deg2rad(2);

    if (sanitizedRearWheelCamber < lowerBound) {
      sanitizedRearWheelCamber = lowerBound;
    } else if (sanitizedRearWheelCamber > upperBound) {
      sanitizedRearWheelCamber = upperBound;
    }

    sanitizedRearWheelCamber = roundToIncrement(sanitizedRearWheelCamber, increment);

    return sanitizedRearWheelCamber;
  }

  /**
   * Constrain `rearWheelSpacing` to between 0.5" and 1.75" in 0.25" increments and convert to milimeters.
   *
   * @todo Implement compatibility matrix.
   *
   * @param {Number} rearWheelSpacing `Number` wheel spacing in inches.
   * @param {Number} rearWheelCamber `Number` sanitized camber in radians.
   * @returns {Number} `Number` constrained wheel spacing in milimeters.
   */
  sanitizeRearWheelSpacing(rearWheelSpacing, rearWheelCamber) {
    let sanitizedRearWheelSpacing = in2mm(rearWheelSpacing);
    const lowerBound = in2mm(0.5);
    const upperBound = in2mm(1.75);
    const increment = in2mm(0.25);

    if (sanitizedRearWheelSpacing < lowerBound) {
      sanitizedRearWheelSpacing = lowerBound;
    } else if (sanitizedRearWheelSpacing > upperBound) {
      sanitizedRearWheelSpacing = upperBound;
    }

    sanitizedRearWheelSpacing = roundToIncrement(sanitizedRearWheelSpacing, increment);

    return sanitizedRearWheelSpacing;
  }

  /**
   * Rear wheel diameter is either 24", 25", or 26".
   * @param {Number} rearWheelDiameter `Number` in inches.
   */
  sanitizeRearWheelDiameter(rearWheelDiameter) {
    let sanitizedRearWheelDiameter = in2mm(rearWheelDiameter);
    const lowerBound = in2mm(24);
    const upperBound = in2mm(25);
    const increment = in2mm(1);

    if (sanitizedRearWheelDiameter < lowerBound) {
      sanitizedRearWheelDiameter = lowerBound;
    } else if (sanitizedRearWheelDiameter > upperBound) {
      sanitizedRearWheelDiameter = upperBound;
    }

    sanitizedRearWheelDiameter = roundToIncrement(sanitizedRearWheelDiameter, increment);

    return sanitizedRearWheelDiameter;
  }
}

export default InputParameters;
