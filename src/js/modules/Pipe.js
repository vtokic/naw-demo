import * as THREE from "three";
import SplineNode from "./SplineNode";

/**
 * Abstract Object for generating a pipe spline and the resulting pipe
 * @param {Number} tubeRadius
 * @param {Boolean} debug flag that determines if spline and node helpers are added to the output
 */
class Pipe {
  constructor(tubeRadius = 31.9, debug = false) {
    this.tubeRadius = tubeRadius;
    this.arcRadius = tubeRadius * 4;
    this.nodes = []; // array of SplineNodes
    this.cursor = 0;
    this.attachments = [];
    this.debug = debug;
  }
  /**
   * create a single cubic bezier segment from two nodes
   * @param {SplineNode} nodeIN
   * @param {SplineNode} nodeOUT
   */
  createPathSegment(nodeIN, nodeOUT) {
    const curvePoints = [nodeIN.knot, nodeIN.controlAfter, nodeOUT.controlBefore, nodeOUT.knot];
  }

  /**
   * Set path origin that will be used as the first point of the first segment. Sets the first `SplineNode` in the nodes array
   * @param {THREE.Vector3} origin
   * @param {THREE.Vector3} lookAt
   * @returns {Pipe} itself for chaining
   */
  setOrigin(origin, lookAt) {
    const node = new SplineNode(origin, undefined, lookAt);
    this.nodes.push(node);
    return this;
  }

  /**
   * create a linear pipe segment `distance` milimeters long
   * from previous node position and lookAt
   * @param {Number} distance
   * @returns {Pipe} itself for chaining
   */
  extend(distance) {
    return this;
  }

  /**
   * Create and orient an arc from previous node's `knot` and `lookAt`
   *
   * @param {Number} angle `Number` arc angle "θ" in radians
   * @param {Number} orientation `Number` arc orientation around the `lookAt` axis of the previous node
   * @returns {Pipe} `Pipe` itself for chaining
   * @example
   * // create new Pipe
   * const pipe = new Pipe();
   *
   * // start at world origin and point along z axis
   * pipe.setOrigin(new Three.Vector3(0,0,0), new Three.Vector(0,0,1));
   *
   * // create a 90° bend down
   * pipe.arc(Math.PI/2, 0);
   *
   * // generate and attach to stage
   * stage.add(pipe.generate(new THREE.MeshPhongMaterial()));
   */
  arc(angle, orientation) {
    return this;
  }

  /**
   * Attach and position a decoration at last node's knot.
   * @param {THREE.Group} decoration `THREE.Group` to be attached.
   * @param {Number} angle `Number` angle from `lookAt` direction of the last node in radians.
   * @param {Number} orientation `Number` angle around the `lookAt` direction of the last node in radians.
   * @param {THREE.Vector3} offset `THREE.Vector3` position vector in milimeters, where the `lookAt` direction is used as the z axis.
   * @returns {Pipe} `Pipe` itself for chaining.
   */
  attach(decoration, angle = 0, orientation = 0, offset = new THREE.Vector3(0, 0, 0)) {
    return this;
  }

  /**
   * Generate the 3D object that can be added to the `THREE.Scene`.
   * @param {THREE.Material} material `THREE.Material` used on the generated meshes (decorations and helpers should have their own materials already).
   * @returns {THREE.Group} `THREE.Group` a constructed group of pipes, decorations and helpers.
   */
  generate(material) {
    const group = new THREE.Group();
    return group;
  }
}

export default Pipe;
