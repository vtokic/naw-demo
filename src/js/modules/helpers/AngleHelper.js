import("../../typedef.js");
import * as THREE from "three";
import {assert, deg2rad, rad2deg, xAxis} from "../../util.js";
import {Text} from "troika-three-text";

class AngleHelper {
  /**
   * Creates a visual angle measurement helper
   * @param {Boolean} use - If true, the angle helper will be created. If false, it will not be created.
   * @param {THREE.Vector3} vertex - The vertex point where the angle is measured
   * @param {THREE.Vector3} point1 - Point defining the direction of the first arm of the angle
   * @param {THREE.Vector3} point2 - Point defining the direction of the second arm of the angle
   * @param {Number} color - Color for the angle visualization
   * @param {Number} arcRadius - Radius of the arc showing the angle
   * @param {THREE.Vector3} normal - Normal vector defining the plane of the angle (optional)
   * @param {App} app - The application instance
   * @param {String} testName - Name for testing/assertion
   * @param {Number} testValue - Expected angle value in degrees for testing
   * @param {String} groupName - Optional group name to add the helper to a specific group (default: false)
   * @param {String} displayUnit - Unit to display with the angle measurement (default: "°")
   */
  constructor(
    use,
    vertex,
    point1,
    point2,
    color,
    arcRadius,
    normal,
    app,
    testName,
    testValue,
    groupName = false,
    displayUnit = "°"
  ) {
    if (!use) {
      return;
    }

    this.testName = testName;
    this.testValue = testValue;
    this.displayUnit = displayUnit;
    if (app.config.debug && app.config.distanceHelpers) {
      this.app = app;
      this.group = new THREE.Group();
      this.vertex = vertex.clone();
      this.point1 = point1.clone();
      this.point2 = point2.clone();
      this.arcRadius = arcRadius || 50;

      // color = 0x666666;

      // Calculate the angle between the two vectors
      const vector1 = point1.clone().sub(vertex).normalize();
      const vector2 = point2.clone().sub(vertex).normalize();
      this.angle = vector1.angleTo(vector2);
      this.angleDegrees = rad2deg(this.angle);

      // Determine the normal vector for the angle plane
      if (normal) {
        this.normal = normal.clone().normalize();
      } else {
        this.normal = vector1.clone().cross(vector2).normalize();
        // If vectors are parallel, use a default normal
        if (this.normal.length() < 0.001) {
          this.normal = new THREE.Vector3(0, 0, 1);
        }
      }

      // Test the angle value if provided
      if (typeof testValue !== "undefined") {
        assert(
          testName,
          () => {
            if (Math.abs(this.angleDegrees - testValue) > 0.1) {
              color = 0xff0000;
            }
            return this.angleDegrees;
          },
          testValue,
          0.1
        );
      }

      // Set up materials
      this.lineMaterial = app.assetLibrary.getMaterial("splineLine", color);
      this.lineMaterial.color = new THREE.Color(color);
      this.lineMaterial.transparent = true;
      this.lineMaterial.opacity = 0.8;

      this.arcMaterial = app.assetLibrary.getMaterial("splineLine", color);
      this.arcMaterial.color = new THREE.Color(color);
      this.arcMaterial.transparent = true;
      this.arcMaterial.opacity = 0.2;

      this.arrowMaterial = app.assetLibrary.getMaterial("splineLine", color);
      this.arrowMaterial.color = new THREE.Color(color);
      this.arrowMaterial.transparent = false;

      // Create the angle visualization
      this.createAngleLines();
      this.createAngleArc();
      this.createAngleLabel();

      if (groupName) {
        // console.trace(`Angle helper ${testName} added to ${groupName}`, app.stage[groupName + "Group"]);
        app.stage[groupName + "Group"].add(this.group);
        app.stage?.debug.add(this.group.clone());
      } else {
        app.stage?.debug.add(this.group);
        // console.trace(`Angle helper ${testName} added to debug`, app.stage.debug);
      }
      app.garbageCollector.rememberObject3D(this.group);
    }
  }

  /**
   * Creates the lines from vertex to the points defining the angle
   */
  createAngleLines() {
    // Calculate direction vectors from vertex to the points
    const vector1 = this.point1.clone().sub(this.vertex).normalize();
    const vector2 = this.point2.clone().sub(this.vertex).normalize();

    // Extend arms slightly beyond arc radius for better visualization
    const armLength = this.arcRadius + 20;

    // Create end points for the arms
    const arm1End = this.vertex.clone().add(vector1.multiplyScalar(armLength));
    const arm2End = this.vertex.clone().add(vector2.multiplyScalar(armLength));

    // Line from vertex to arm1 end
    const line1Geometry = new THREE.BufferGeometry().setFromPoints([
      this.vertex,
      arm1End,
    ]);
    const line1 = new THREE.Line(line1Geometry, this.lineMaterial);
    line1.computeLineDistances();
    this.add(line1);

    // Line from vertex to arm2 end
    const line2Geometry = new THREE.BufferGeometry().setFromPoints([
      this.vertex,
      arm2End,
    ]);
    const line2 = new THREE.Line(line2Geometry, this.lineMaterial);
    line2.computeLineDistances();
    this.add(line2);
  }

  /**
   * Creates an arc to visualize the angle
   */
  createAngleArc() {
    const vector1 = this.point1.clone().sub(this.vertex).normalize();
    const vector2 = this.point2.clone().sub(this.vertex).normalize();

    // Create arc points
    const arcPoints = [];
    const segments = Math.max(8, Math.floor(this.angleDegrees / 5)); // More segments for larger angles

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const currentAngle = this.angle * t;

      // Rotate vector1 towards vector2 by currentAngle around the normal
      const rotatedVector = vector1.clone();
      rotatedVector.applyAxisAngle(this.normal, currentAngle);

      const arcPoint = this.vertex
        .clone()
        .add(rotatedVector.multiplyScalar(this.arcRadius));
      arcPoints.push(arcPoint);
    }

    // Create the arc geometry
    const arcGeometry = new THREE.BufferGeometry().setFromPoints(arcPoints);
    const arc = new THREE.Line(arcGeometry, this.arcMaterial);
    arc.computeLineDistances();
    this.add(arc);

    // Add small arrows at the end of the arc
    // this.createArcArrows(arcPoints);
  }

  /**
   * Creates small arrows at the ends of the arc
   * @param {THREE.Vector3[]} arcPoints - Points defining the arc
   */
  createArcArrows(arcPoints) {
    if (arcPoints.length < 2) return;

    const arrowLength = 8;
    const arrowAngle = deg2rad(20);

    // Arrow at start of arc
    const startPoint = arcPoints[0];
    const startDirection = arcPoints[1].clone().sub(arcPoints[0]).normalize();
    this.createArrowHead(startPoint, startDirection, arrowLength, arrowAngle);

    // Arrow at end of arc
    const endPoint = arcPoints[arcPoints.length - 1];
    const endDirection = arcPoints[arcPoints.length - 1]
      .clone()
      .sub(arcPoints[arcPoints.length - 2])
      .normalize();
    this.createArrowHead(endPoint, endDirection, arrowLength, arrowAngle);
  }

  /**
   * Creates an arrow head at the specified point and direction
   * @param {THREE.Vector3} point - Point where arrow is placed
   * @param {THREE.Vector3} direction - Direction the arrow points
   * @param {Number} length - Length of arrow wings
   * @param {Number} angle - Angle of arrow wings
   */
  createArrowHead(point, direction, length, angle) {
    // Create two arrow wings
    const wing1 = direction.clone().multiplyScalar(length);
    wing1.applyAxisAngle(this.normal, angle);
    const wing1Point = point.clone().add(wing1);

    const wing2 = direction.clone().multiplyScalar(length);
    wing2.applyAxisAngle(this.normal, -angle);
    const wing2Point = point.clone().add(wing2);

    // Create the arrow lines
    const arrow1Geometry = new THREE.BufferGeometry().setFromPoints([
      point,
      wing1Point,
    ]);
    const arrow1 = new THREE.Line(arrow1Geometry, this.arrowMaterial);
    arrow1.computeLineDistances();
    this.add(arrow1);

    const arrow2Geometry = new THREE.BufferGeometry().setFromPoints([
      point,
      wing2Point,
    ]);
    const arrow2 = new THREE.Line(arrow2Geometry, this.arrowMaterial);
    arrow2.computeLineDistances();
    this.add(arrow2);
  }

  /**
   * Creates a text label showing the angle measurement
   */
  createAngleLabel() {
    // Calculate position for the label (midpoint of the arc, offset outward)
    const vector1 = this.point1.clone().sub(this.vertex).normalize();
    const vector2 = this.point2.clone().sub(this.vertex).normalize();

    // Find the bisector direction
    const bisector = vector1.clone().add(vector2).normalize();
    const labelDistance = this.arcRadius;
    const labelPosition = this.vertex
      .clone()
      .add(bisector.multiplyScalar(labelDistance));

    // Create the text
    const angleText = new Text();
    angleText.text = `${this.angleDegrees.toFixed(0)}${this.displayUnit}`;
    angleText.fontSize = 24;
    angleText.position.copy(labelPosition);
    angleText.color = 0x888888;

    this.group.add(angleText);
    angleText.sync();
    this.app.stage.wait(1);
    angleText.addEventListener("synccomplete", () => {
      this.app.stage.wait(-1);
      // this.app.stage.render();
      // this.app.stage.renderOrthographicCameras();
    });

    // Make text face camera
    this.app.garbageCollector.addListener({
      target: this.app.stage,
      event: "beforeRender",
      listener: (e) => {
        // Copy camera's rotation to make text parallel to camera orientation
        angleText.rotation.copy(this.app.stage.camera.rotation);

        if (this.app.stage.useOrthographicCamera) {
          switch (this.app.stage.useOrthographicCamera) {
            case 1: // front
              angleText.rotation.copy(
                this.app.stage.frontOrthographicCamera.rotation
              );
              angleText.position
                .copy(labelPosition)
                .add(new THREE.Vector3(0, 50, 0));
              break;
            case 2: // side
              angleText.rotation.copy(
                this.app.stage.sideOrthographicCamera.rotation
              );
              angleText.position
                .copy(labelPosition)
                .add(new THREE.Vector3(0, 50, 0));
              break;
            case 3: // top
              angleText.rotation.copy(
                this.app.stage.topOrthographicCamera.rotation
              );
              angleText.position
                .copy(labelPosition)
                .add(new THREE.Vector3(-10, 0, -50));
              break;
          }
        }

        angleText.sync();
      },
    });
  }

  /**
   * Adds a mesh to the group
   * @param {THREE.Mesh} mesh - Mesh to add
   */
  add(mesh) {
    mesh.computeLineDistances();
    this.group.add(mesh);
  }
}

export default AngleHelper;
