import("./typedef.js");
import * as THREE from "three";
import {config} from "./config.js";
import {backrestType, camberRiserClampType, seatType} from "./enum.js";

/**
 * Utility - Converts milimeters to inches.
 *
 * @param {Number} milimeters `Number` length in milimeters.
 * @returns {Number} `Number` length converted to inches.
 */
export function mm2in(milimeters) {
  let result = milimeters / 25.4;
  // round to nearest thousandth to avoid conversion errors
  result = Math.round(result * 1000) / 1000;
  return result;
}

/**
 * Utility - Converts inches to milimeters.
 *
 * @param {Number} inches `Number` length in inches.
 * @returns {Number} `Number` length in milimeters.
 */
export function in2mm(inches) {
  let result = inches * 25.4;
  // round to nearest thousandth to avoid conversion errors
  result = Math.round(result * 1000) / 1000;
  return result;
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
  let result = rad * (180 / Math.PI);
  result = Math.round(result * 1000) / 1000;
  return result;
}

/**
 * Utility - Mirros a point around another point
 *
 * @param {THREE.Vector3} targetPoint `THREE.Vector3` point to be mirrored.
 * @param {THREE.Vector3} axisPoint `THREE.Vector3` point to be mirrored around.
 * @returns {THREE.Vector3} `THREE.Vector3` new point.
 */
export function mirror(targetPoint, axisPoint) {
  return new THREE.Vector3().copy(targetPoint).add(axisPoint.negate()).negate().add(axisPoint.negate());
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
export function roundToIncrement(value, increment, offset = 0) {
  const dist = (value - offset) % increment;
  let ret;
  if (dist < increment / 2) {
    ret = value - offset - dist;
  } else {
    ret = value - offset + (increment - dist);
  }

  return ret + offset;
}

/**
 * @todo document this
 * @param {*} value
 * @param {*} increment
 * @returns {*}
 */
export function floorToIncrement(value, increment, offset = 0) {
  const dist = (value - offset) % increment;
  let ret;
  ret = value - offset - dist;

  return ret + offset;
}

export const origin = () => new THREE.Vector3(0, 0, 0);
export const xAxis = (s = 1) => new THREE.Vector3(s, 0, 0);
export const yAxis = (s = 1) => new THREE.Vector3(0, s, 0);
export const zAxis = (s = 1) => new THREE.Vector3(0, 0, s);

function gaussianRand() {
  var rand = 0;

  for (var i = 0; i < 6; i += 1) {
    rand += Math.random();
  }

  return rand / 6;
}

function randomArrayElement(array) {
  let r = Math.floor(Math.random() * array.length);
  return array[r];
}

function randomInRange(min, max) {
  const res = Math.round(Math.random() * (max - min) + min);
  return res;
}

/**
 * Randomizes the inputs for a new chair
 * @returns {ImperialInputOptions} random input options for generation testing
 */
export function randomInput() {
  return {
    camberRiserClampType: randomArrayElement([camberRiserClampType.GUARD, camberRiserClampType.NOGUARD]),
    seatType: randomArrayElement([seatType.HARD, seatType.SOFT, seatType.METAL]),
    rearSeatWidth: randomInRange(10, 20),
    seatTaper: !!randomInRange(0, 1),
    frontSeatWidth: randomInRange(10, 20),
    seatDepth: randomInRange(10, 20),
    frameDepthExtension: randomInRange(0, 3),
    rearSeatHeight: randomInRange(12.5, 20),
    frontSeatHeight: randomInRange(16, 21),
    frontAngle: randomInRange(70, 90),
    frontFrameWidth: randomInRange(8, 17.5),
    seatToFootrest: randomInRange(13.5, 19),
    footrestAngle: randomInRange(0, 10),
    footrestWidth: 1, // does nothing at the moment
    backrestType: randomArrayElement([backrestType.SHORT, backrestType.MEDIUM, backrestType.TALL]),
    backrestHeight: randomInRange(8.5, 20.5),
    backrestAngle: randomInRange(80, 110),
    centerOfGravity: randomInRange(0, 5),
    rearWheelSpacing: randomInRange(0.5, 1.75),
    rearWheelCamber: randomInRange(0, 4),
    rearWheelDiameter: randomInRange(24, 26),
  };
}

/**
 * deep replaces the values of the base object with the values of a sparse extension object
 */
export function deepExtend(base, extension) {
  for (var key in extension) {
    if (typeof extension[key] === "object") {
      base[key] = deepExtend(base[key], extension[key]);
    } else {
      base[key] = extension[key];
    }
  }
  return base;
}

/**
 * compare before and after objects and return the keys of values that have changed
 */
export function compare(before, after) {
  const changedKeys = [];
  const allKeys = new Set([...Object.keys(before), ...Object.keys(after)]);

  allKeys.forEach((key) => {
    if (before[key] !== after[key]) {
      changedKeys.push(key);
    }
  });

  return changedKeys;
}
