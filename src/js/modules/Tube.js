import("../typedef");
import * as THREE from "three";
import SplineNode from "./SplineNode";

class Tube {
  /**
   * Abstract Object for generating a tube spline and the resulting tube model.
   *
   * @param {Number} tubeDiameter `Number` diameter of the genrated tube in milimeters (defaults to 31.9).
   * @param {Boolean} debug `Boolean` flag that determines if spline and node helpers are added to the output.
   * @example
   * import { in2mm } from "../util";
   *
   * // create new Tube
   * const tube = new Tube();
   *
   * // start at world origin and point along z axis
   * tube.setOrigin(new Three.Vector3(0,0,0), new Three.Vector(0,0,1));
   *
   * // create a straight section 10cm long, a 90° bend down and another 5' straight section
   * tube.extend(100);
   * tube.arc(Math.PI/2, 0);
   * tube.extend(in2mm(5));
   *
   * // generate and attach to stage
   * stage.add(tube.generate(new THREE.MeshPhongMaterial()));
   */
  constructor(tubeDiameter = 31.8, debug = false) {
    /**
     * Radius of the generated tube
     * @type {Number}
     */
    this.tubeRadius = tubeDiameter / 2;

    /**
     * Arc radius of the bends on the tube.
     *
     * @type {Number}
     */
    this.arcRadius = tubeDiameter * 4;

    /**
     * Array of `SplineNode`s that compose the spline.
     *
     * @type {Array<SplineNode>}
     */
    this.nodes = [];

    /**
     * Array of objects that define how decorations attach to the spline.
     * @todo Define object type and structure for storing attachments.
     *
     * @type {Array}
     */
    this.attachments = [];

    /**
     * Flag that determines if spline and node helpers are added to the output.
     *
     * @type {Boolean}
     */
    this.debug = debug;
  }

  /**
   * Create a single cubic bezier segment from two nodes.
   * @todo missing logic
   *
   * @param {SplineNode} nodeIN `SplineNode` node to curve from.
   * @param {SplineNode} nodeOUT `SplineNode` node to curve to.
   */
  createPathSegment(nodeIN, nodeOUT) {
    const curvePoints = [nodeIN.knot, nodeIN.controlAfter, nodeOUT.controlBefore, nodeOUT.knot];
  }

  /**
   * Set path origin that will be used as the first point of the first segment. Sets the first `SplineNode` in the nodes array.
   *
   * @param {THREE.Vector3} origin `THREE.Vector3` coordinates where the spline will start from.
   * @param {THREE.Vector3} lookAt `THREE.Vector3` defines how the start of the spline will be oriented.
   * @returns {Tube} `Tube` itself for chaining.
   */
  setOrigin(origin, lookAt) {
    const node = new SplineNode(origin, undefined, lookAt);
    this.nodes.push(node);
    return this;
  }

  /**
   * Create a linear tube segment `distance` milimeters long
   * from previous node position and lookAt.
   * @todo missing logic
   *
   * @param {Number} distance `Number` tube segment length.
   * @returns {Tube} `Tube` itself for chaining.
   */
  extend(distance) {
    return this;
  }

  /**
   * Create and orient an arc from previous node's `knot` and `lookAt`.
   * @todo missing logic
   *
   * @param {Number} angle `Number` arc angle "θ" in radians.
   * @param {Number} orientation `Number` arc orientation around the `lookAt` axis of the previous node.
   * @returns {Tube} `Tube` itself for chaining.
   */
  arc(angle, orientation) {
    return this;
  }

  /**
   * Attach and position a decoration at last node's knot.
   * @todo missing logic
   *
   * @param {THREE.Group} decoration `THREE.Group` to be attached.
   * @param {Number} angle `Number` angle from `lookAt` direction of the last node in radians.
   * @param {Number} orientation `Number` angle around the `lookAt` direction of the last node in radians.
   * @param {THREE.Vector3} offset `THREE.Vector3` position vector in milimeters, where the `lookAt` direction is used as the z axis.
   * @returns {Tube} `Tube` itself for chaining.
   */
  attach(decoration, angle = 0, orientation = 0, offset = new THREE.Vector3(0, 0, 0)) {
    return this;
  }

  /**
   * Generate the 3D object that can be added to the `THREE.Scene`.
   * @todo missing logic
   *
   * @param {THREE.Material} material `THREE.Material` used on the generated meshes (decorations and helpers should have their own materials already).
   * @returns {THREE.Group} `THREE.Group` a constructed group of tubes, decorations and helpers.
   */
  generate(material) {
    const group = new THREE.Group();
    return group;
  }
}

export default Tube;
