import * as THREE from "three";

/**
 * Utility - Converts milimeters to inches.
 *
 * @param {Number} milimeters `Number` length in milimeters.
 * @returns {Number} `Number` length converted to inches.
 */
export function mm2in(milimeters) {
  return milimeters * 25.4;
}

/**
 * Utility - Converts inches to milimeters.
 *
 * @param {Number} inches `Number` length in inches.
 * @returns {Number} `Number` length in milimeters.
 */
export function in2mm(inches) {
  return inches * 25.4;
}

/**
 * Utility - Mirros a point around another point
 *
 * @param {THREE.Vector3} targetPoint `THREE.Vector3` point to be mirrored.
 * @param {THREE.Vector3} axisPoint `THREE.Vector3` point to be mirrored around.
 * @returns {THREE.Vector3} `THREE.Vector3` new point.
 */
export function mirror(targetPoint, axisPoint) {
  return new THREE.Vector3()
    .copy(targetPoint)
    .add(axisPoint.negate())
    .negate()
    .add(axisPoint.negate());
}

/**
 * @typedef {Object} InputOptions
 * @description Unsanitized inputs in inches and degrees.
 *
 * @property {Number} rearSeatWidth `Number` rear seat width in inches.
 * @property {boolean} seatTaper `Boolean` flag indicating whether the seat has back to front taper
 * @property {Number} frontSeatWidth `Number` front seat width in inches.
 * @property {Number} frameDepth `Number` length of the seat plate in inches.
 * @property {Number} rearSeatHeight `Number` distance from ground to rear edge of the seat in inches.
 * @property {Number} frontSeatHeight `Number` distance from ground to front edge of the seat in inches.
 * @property {Number} frontAngle `Number` angle between frame legs and ground in degrees.
 * @property {Number} seatToFootrest `Number` distance from te seat plane to the footrest tube in inches.
 * @property {Number} footrestAngle `Number` angle of the footrest plate around the footrest tube in degrees.
 * @property {Number} footrestWidth `Number` width of the footrest in inches.
 * @property {Number} seatBackPostHeight `Number` height of the posts that carry the backrest in inches.
 * @property {Number} seatBackHeight `Number` height at which the backrest is attached in inches.
 * @property {Number} seatBackAngle `Number` tilt of the backrest in degrees.
 * @property {Number} centerOfGravity `Number` horizontal distance from back edge of the seat to the wheel axle in inches.
 * @property {Number} rearWheelSpacing `Number`distance between rear wheels in inches.
 * @property {Number} rearWheelCamber `Number` tilt of the wheels in degrees.
 * @property {Number} rearWheelDiameter `Number` wheel diameter in inches.
 */
