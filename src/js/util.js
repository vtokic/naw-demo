import("./typedef.js");
import * as THREE from "three";
import { config } from "./config.js";

/**
 * Utility - Converts milimeters to inches.
 *
 * @param {Number} milimeters `Number` length in milimeters.
 * @returns {Number} `Number` length converted to inches.
 */
export function mm2in(milimeters) {
  return milimeters / 25.4;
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
 * Utility - Converts degrees to radians.
 *
 * @param {Number} deg `Number` angle in degrees.
 * @returns {Number} `Number` angle in radians.
 */
export function deg2rad(deg) {
  return deg * (Math.PI / 180);
}

/**
 * Utility - Converts radians to degrees.
 *
 * @param {Number} rad `Number` angle in radians.
 * @returns {Number} `Number` angle in degrees.
 */
export function rad2deg(rad) {
  return rad * (180 / Math.PI);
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
 * Recursively dispose of a traversible three.js object
 * @param {THREE.Object3D} obj3D `THREE.Object3D` to be destroyed
 * @param {Number} depth `Number` recursion depth;
 */
export function doDispose(obj3D, depth = 0) {
  if (obj3D?.isObject3D) {
    // recursion over children
    for (var i = 0; i < obj3D.children.length; i++) {
      doDispose(obj3D.children[i], depth + 1);
    }

    // dispose of material
    obj3D?.geometry?.dispose();
    if (obj3D?.material?.isMaterial) {
      obj3D.material?.map?.dispose();
      obj3D.material?.lightMap?.dispose();
      obj3D.material?.bumpMap?.dispose();
      obj3D.material?.normalMap?.dispose();
      obj3D.material?.specularMap?.dispose();
      obj3D.material?.envMap?.dispose();
      obj3D.material?.dispose();
    } else if (Array.isArray(obj3D.material)) {
      for (let i in obj3D.material) {
        obj3D.material[i]?.map?.dispose();
        obj3D.material[i]?.lightMap?.dispose();
        obj3D.material[i]?.bumpMap?.dispose();
        obj3D.material[i]?.normalMap?.dispose();
        obj3D.material[i]?.specularMap?.dispose();
        obj3D.material[i]?.envMap?.dispose();
        obj3D.material[i]?.dispose();
      }
    }

    // destroy references to and from parent
    obj3D?.parent?.remove(obj3D);
    delete obj3D.parent;
  }
}

/**
 *
 * @param {String} name
 * @param {Function} test
 * @param {Number} expectedResult
 * @param {Number} tolerance
 * @param {String} unit
 * @param {Function} format
 */
export function assert(name, test, expectedResult, tolerance = 0, unit = "", format = (n) => n) {
  function f(n) {
    return Math.round(format(n) * 100) / 100 + unit;
  }
  if (config.debug) {
    const result = test();
    const diff = Math.abs(expectedResult - result);
    if (diff > tolerance) {
      console.error(`Test "${name}" failed!
      expected:   ${f(expectedResult)}
      got:        ${f(result)}
      difference: ${f(diff)}
      tolerance:  ${f(tolerance)}
    `);
    } else if (config.loudAsserts) {
      console.log(`Test "${name}" passed!`);
    }
  }
}

/**
 * @todo document this
 * @param {*} value
 * @param {*} increment
 * @returns {*}
 */
export function roundToIncrement(value, increment) {
  const dist = value % increment;
  if (dist < increment / 2) {
    return value - dist;
  } else {
    return value + (increment - dist);
  }
}

export const origin = () => new THREE.Vector3(0, 0, 0);
export const xAxis = (s = 1) => new THREE.Vector3(s, 0, 0);
export const yAxis = (s = 1) => new THREE.Vector3(0, s, 0);
export const zAxis = (s = 1) => new THREE.Vector3(0, 0, s);
