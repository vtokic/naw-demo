import * as THREE from "three";

/**
 * Utility - Converts milimeters to inches.
 *
 * @param {Number} milimeters `Number` length in milimeters.
 * @returns {Number} `Number` length converted to inches.
 */
export function in2mm(milimeters) {
  return milimeters * 25.4;
}

/**
 * Utility - Converts inches to milimeters.
 *
 * @param {Number} inches `Number` length in inches.
 * @returns {Number} `Number` length in milimeters.
 */
export function mm2in(inches) {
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
