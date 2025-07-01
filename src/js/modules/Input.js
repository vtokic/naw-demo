import("../typedef.js");

import {handrimType, inputGroup, paintGroup, tubeType, seatType, footrestType, frameType} from "../enum.js";
import {compare, in2mm} from "../util.js";

/**
 * Input class manages form input elements for the wheelchair configurator.
 * Handles rendering, binding events, and managing input state changes.
 *
 * @class Input
 * @example
 * const input = new Input(parameter, 'seatWidth', app, garbageCollector);
 */
class Input {
  /**
   * Creates an Input instance for managing form input elements.
   *
   * @param {Object} parameter - Configuration object for the input parameter
   * @param {string} parameter.name - Name of the input parameter
   * @param {string} parameter.inputType - Type of input (e.g., 'range')
   * @param {string} [parameter.label] - Display label for the input
   * @param {number} [parameter.min] - Minimum value for range inputs
   * @param {number} [parameter.max] - Maximum value for range inputs
   * @param {number} [parameter.step] - Step value for range inputs
   * @param {string} [parameter.unit] - Unit of measurement
   * @param {Function} [parameter.bind] - Custom bind function
   * @param {Function} [parameter.valueMap] - Function to map values for display
   * @param {Array} [parameter.labels] - Labels for range tick marks
   * @param {Function} [parameter.test] - Function to test if value is available
   * @param {string} propName - Property name if parameter.name is not provided
   * @param {Object} app - Main application instance
   * @param {Object} garbageCollectorAll - Global event listener garbage collector
   */
  constructor(parameter, propName, app, garbageCollectorAll) {
    /** @type {Object} Global garbage collector for event listeners */
    this.garbageCollectorAll = garbageCollectorAll;

    /** @type {Object} Parameter configuration object */
    this.parameter = parameter;

    /** @type {string} Name/ID of the input element */
    this.name = parameter.name || propName;

    /** @type {Object} Main application instance */
    this.app = app;

    /** @type {HTMLElement|null} Container element for the input */
    this.inputContainer;

    /** @type {HTMLElement|null} The actual input element */
    this.target;

    // Initialize the input by rendering and binding events
    this.render();
    this.bind();
  }

  /**
   * Renders the HTML structure for the input element based on its type.
   * Currently supports range input type with labels, value output, and price output.
   *
   * @returns {void}
   */
  render() {
    // Find the container element using data attribute
    this.inputContainer = document.querySelector(`[data-cfg-input-container="${this.name}"]`);

    if (this.inputContainer) {
      if (this.parameter.inputType === "range") {
        // Render range input with all associated elements
        this.inputContainer.innerHTML = `
          <label for="${this.name}" class="form-label">
            ${this.parameter.label ? this.parameter.label : this.name}
          </label>
          <input
            data-bind="configurator"
            type="range"
            class="form-range"
            id="${this.name}"
            data-cfg-input="${this.name}"
            name="${this.name}"
            min="${this.parameter.min}"
            max="${this.parameter.max}"
            step="${this.parameter.step}"
            value="${this.parameter.imperial}"
          />
          <div class="datalist"></div>
          <div class="price-output" data-cfg-price-output="${this.name}"></div>
          <div class="value-output" data-cfg-value-output="${this.name}"></div>
        `;
      }
    }
  }

  /**
   * Binds event listeners to the input element and sets up initial state.
   * Handles change, input, focus, blur, mouseup events on the input element,
   * and mouseenter/mouseleave events on the container.
   *
   * @returns {void}
   */
  bind() {
    // Find the input element using data attribute
    this.target = document.querySelector(`[data-cfg-input="${this.name}"]`);

    if (this.target) {
      // Execute custom bind function if provided
      if (this.parameter.bind) {
        this.parameter.bind(this);
      }

      // Update the value output display
      const currentValueOutput = document.querySelector(`[data-cfg-value-output="${this.name}"]`);
      if (currentValueOutput) {
        if (this.parameter.valueMap) {
          currentValueOutput.innerHTML = this.parameter.valueMap(+this.parameter);
        } else {
          currentValueOutput.innerHTML = +this.parameter.imperial + this.parameter.unit;
        }
      }

      // Set up range-specific functionality
      if (this.target.getAttribute("type") === "range") {
        // Create tick marks and labels for the range input
        this.target.value = +this.parameter.imperial;
        this.rangeTicks(this.target);
      }

      // Bind all event listeners using garbage collector for cleanup
      this.garbageCollectorAll.addListener({
        target: this.target,
        event: "change",
        listener: (e) => {
          this.changeListener(e);
        },
      });

      this.garbageCollectorAll.addListener({
        target: this.target,
        event: "input",
        listener: (e) => {
          this.inputListener(e);
        },
      });

      this.garbageCollectorAll.addListener({
        target: this.target,
        event: "focus",
        listener: (e) => {
          this.focusListener(e);
        },
      });

      this.garbageCollectorAll.addListener({
        target: this.target,
        event: "blur",
        listener: (e) => {
          this.blurListener(e);
        },
      });

      this.garbageCollectorAll.addListener({
        target: this.target,
        event: "mouseup",
        listener: (e) => {
          this.upListener(e);
        },
      });

      this.garbageCollectorAll.addListener({
        target: this.inputContainer,
        event: "mouseenter",
        listener: (e) => {
          this.overListener(e);
        },
      });

      this.garbageCollectorAll.addListener({
        target: this.inputContainer,
        event: "mouseleave",
        listener: (e) => {
          this.outListener(e);
        },
      });
    }
  }

  /**
   * Programmatically sets the value of the input and updates related UI elements.
   *
   * @param {number|string} value - The value to set for the input
   * @returns {void}
   */
  set(value) {
    this.target.value = value;
    this.rangeTicks(this.target);

    // Update value output display
    const currentValueOutput = document.querySelector(`[data-cfg-value-output="${this.name}"]`);
    if (currentValueOutput) {
      if (this.parameter.valueMap) {
        currentValueOutput.innerHTML = this.parameter.valueMap(+this.parameter);
      } else {
        currentValueOutput.innerHTML = +this.parameter.imperial + this.parameter.unit;
      }
    }
  }

  /**
   * Creates tick marks and labels for range inputs based on parameter configuration.
   * Sets min, max, step attributes and generates option elements for the datalist.
   *
   * @param {HTMLInputElement} target - The range input element to add ticks to
   * @returns {void}
   */
  rangeTicks(target) {
    const parent = target.parentElement;

    // Set range attributes from parameter configuration
    if (this.parameter.max) {
      target.setAttribute("max", this.parameter.max);
    }
    if (this.parameter.min) {
      target.setAttribute("min", this.parameter.min);
    }
    if (this.parameter.step) {
      target.setAttribute("step", this.parameter.step);
    }

    const datalist = parent.querySelector(".datalist");

    if (datalist) {
      datalist.innerHTML = "";

      // Generate tick marks with labels if provided
      if (this.parameter.labels) {
        let i = 0;
        for (let v = this.parameter.min; v <= this.parameter.max; v += this.parameter.step) {
          const label = this.parameter.labels[i];
          const option = document.createElement("div");
          option.classList.add("option");

          // Mark unavailable options based on test function
          if (!this.parameter.test(v)) {
            option.classList.add("unavailable");
          }

          option.innerHTML = label;
          datalist.appendChild(option);
          i++;
        }
      }
    }
  }

  /**
   * Handles input events (fired while user is actively changing the input value).
   * Updates value display and shows input helpers with camera focus.
   *
   * @param {Event} e - The input event object
   * @returns {void}
   */
  inputListener(e) {
    // Update the current value output display
    const currentValueOutput = document.querySelector(`[data-cfg-value-output="${e.target.id}"]`);
    if (currentValueOutput) {
      if (this.parameter.valueMap) {
        currentValueOutput.innerHTML = this.parameter.valueMap(e.target.value);
      } else {
        currentValueOutput.innerHTML = e.target.value + this.parameter.unit;
      }
    }

    // Show input helpers if available for this input
    if (typeof this.app.inputHelpers[e.target.id] !== "undefined") {
      this.app.inputHelpers[e.target.id].show().focus().set(e.target.value);
      this.app.stage.render();
    }

    // Focus camera on relevant area if configured
    if (this.app.config.cameraPositions[inputGroup[e.target.id]]) {
      this.app.controls.focus(inputGroup[e.target.id]);
    }
  }

  /**
   * Handles change events (fired when input value change is complete).
   * Updates application parameters, handles special cases for wheel/handrim interactions,
   * rebuilds the 3D model, and shows constraint warnings if needed.
   *
   * @param {Event} e - The change event object
   * @returns {void}
   */
  changeListener(e) {
    // Clean up any temporary resources
    this.app.garbageCollector.dispose();

    // Store current state for comparison
    const inputBefore = JSON.parse(JSON.stringify(this.app.parameters.getImperial()));

    // Handle direct parameter updates
    if (typeof this.app.parameters[e.target.id].imperial !== "undefined") {
      this.app.parameters[e.target.id].imperial = +e.target.value;
    } else {
      // Handle special cases for wheel and handrim interactions

      // Toggle rear wheels affects handrim color
      if (e.target.id === "includeRearWheels") {
        if (!+e.target.value) {
          // No wheels = no handrim color
          this.app.materialMemo[paintGroup.RIMS] = this.app.materialControls.groupOptions["colorHandrim"]["none"];
          document.querySelector(`input[name="colorHandrim"]`).value = "none";
          this.app.parameters.colorHandrim = "none";
        } else {
          // Wheels enabled = set appropriate handrim color based on type
          if (this.app.parameters.handrimType === handrimType.ROUND) {
            this.app.materialMemo[paintGroup.RIMS] = this.app.materialControls.groupOptions["colorHandrim"]["alublack"];
            document.querySelector(`input[name="colorHandrim"]`).value = "alublack";
            this.app.parameters.colorHandrim = "alublack";
          } else {
            this.app.materialMemo[paintGroup.RIMS] = this.app.materialControls.groupOptions["colorHandrim"]["natural"];
            document.querySelector(`input[name="colorHandrim"]`).value = "natural";
            this.app.parameters.colorHandrim = "natural";
          }
        }
      }

      // Handrim type changes affect handrim color
      if (e.target.id === "handrimType" && !this.app.parameters.includeRearWheels) {
        // No wheels = no handrim color regardless of type
        this.app.materialMemo[paintGroup.RIMS] = this.app.materialControls.groupOptions["colorHandrim"]["none"];
        document.querySelector(`input[name="colorHandrim"]`).value = "none";
        this.app.parameters.colorHandrim = "none";
      } else if (e.target.id === "handrimType" && +e.target.value === handrimType.ROUND) {
        // Round handrim = black color
        this.app.materialMemo[paintGroup.RIMS] = this.app.materialControls.groupOptions["colorHandrim"]["alublack"];
        document.querySelector(`input[name="colorHandrim"]`).value = "alublack";
        this.app.parameters.colorHandrim = "alublack";
      } else if (e.target.id === "handrimType" && +e.target.value === handrimType.OBLONG) {
        // Oblong handrim = natural wood color
        this.app.materialMemo[paintGroup.RIMS] = this.app.materialControls.groupOptions["colorHandrim"]["natural"];
        document.querySelector(`input[name="colorHandrim"]`).value = "natural";
        this.app.parameters.colorHandrim = "natural";
      }

      // Apply the parameter change
      const input = this.app.parameters.getImperial();
      input[e.target.id] = +e.target.value;
      this.app.parameters.applyImperial(input);

      // Handle frame type changes requiring recalculation of dependent parameters
      if (e.target.id === "frameType") {
        this.app.parameters.rearSeatWidth.set(this.app.parameters.rearSeatWidth.value);
        this.app.parameters.seatTaper.set(this.app.parameters.seatTaper.value);
        if (this.app.parameters.frameType !== frameType.SQUARE && inputBefore.frameType === frameType.SQUARE) {
          this.app.parameters.frameTaper.set(in2mm(1.5)); // Default taper for non-square frames
        } else {
          this.app.parameters.frameTaper.set(this.app.parameters.frameTaper.value);
        }
      }
    }

    // handle footrest type constraint
    if (e.target.id === "frameType" || e.target.id === "frameTaper" || e.target.id === "footrestType") {
      if (this.app.parameters.frameType === frameType.VTAPER && this.app.parameters.frameTaper.imperial > this.app.config.footrestTaperThreshold) {
        this.app.parameters.footrestType = footrestType.PLATE;
      }
    }

    // handle seat type constraint
    if (e.target.id === "rearSeatWidth" || e.target.id === "seatDepth" || e.target.id === "seatType") {
      if (this.app.parameters.rearSeatWidth.imperial > this.app.config.plateThreshold || this.app.parameters.seatDepth.imperial > this.app.config.plateThreshold) {
        if (this.app.parameters.seatType === seatType.HARD) {
          this.app.parameters.seatType = seatType.SOFT;
        }
      }
    }

    // Update value output display
    const currentValueOutput = document.querySelector(`[data-cfg-value-output="${e.target.id}"]`);
    if (currentValueOutput) {
      if (this.parameter.valueMap) {
        currentValueOutput.innerHTML = this.parameter.valueMap(e.target.value);
      } else {
        currentValueOutput.innerHTML = e.target.value + this.parameter.unit;
      }
    }

    // Update 3D scene position and rebuild model
    this.app.stage.plane.position.set(0, -(this.app.parameters.rearSeatHeight - tubeType.THICK / 2), 0);
    this.app.build();

    // Show input helper if focused
    if (this.app.inputHelpers[e.target.id] && this.focus) {
      this.app.inputHelpers[e.target.id].show().focus();
    }

    // Check for parameter constraint violations
    const inputAfter = JSON.parse(JSON.stringify(this.app.parameters.getImperial()));
    const inputDiff = compare(inputBefore, inputAfter);

    if (inputDiff.length > 1) {
      const data = [];
      for (let i in inputDiff) {
        const key = inputDiff[i];

        // Filter out expected changes and disabled parameters
        if (
          key !== e.target.id &&
          key !== "frontSeatWidth" && // frontSeatWidth has been disabled
          !(e.target.id === "supportFrame" && key === "supportFramePresent")
        ) {
          const unit = this.app.parameters[key]?.unit || "";

          data.push({
            name: key,
            label: this.app.config.inputLabels[key],
            oldValue: inputBefore[key],
            newValue: inputAfter[key],
            unit,
          });
        }
      }

      // Show constraint dialog if there are parameter conflicts
      if (data.length) {
        this.app.constraint(data, () => {
          // Revert callback: restore previous state
          this.app.parameters.applyImperial(inputBefore);
          this.app.build();
          this.app.revert();
        });
      }
    }
  }

  /**
   * Handles focus events when input element receives focus.
   * Shows input helpers, sets camera focus, and updates application focus state.
   *
   * @param {FocusEvent} e - The focus event object
   * @returns {void}
   */
  focusListener(e) {
    if (typeof this.app.inputHelpers[e.target.id] !== "undefined") {
      this.focus = true;
      this.app.focus = this;

      // Set temporary camera focus if configured
      if (this.app.config.cameraPositions[inputGroup[e.target.id]]) {
        this.app.controls.tempFocus(inputGroup[e.target.id]);
      }

      // Show and focus input helper
      this.app.inputHelpers[e.target.id].show().focus();
      this.app.stage.render();
    }
  }

  /**
   * Handles blur events when input element loses focus.
   * Hides input helpers, restores camera focus, and clears application focus state.
   *
   * @param {FocusEvent} e - The blur event object
   * @returns {void}
   */
  blurListener(e) {
    if (typeof this.app.inputHelpers[e.target.id] !== "undefined") {
      this.focus = false;
      this.app.focus = undefined;

      // Restore previous camera focus
      this.app.controls.restoreFocus();

      // Hide and blur input helper
      this.app.inputHelpers[e.target.id].hide().blur();
      this.app.stage.render();
    }
  }

  /**
   * Handles mouseenter events when hovering over the input container.
   * Shows input helpers when not focused for preview functionality.
   *
   * @param {MouseEvent} e - The mouseenter event object
   * @returns {void}
   */
  overListener(e) {
    const targetInput = e.target.querySelector("input");

    // Only show helper if input is not currently focused
    if (!this.focus) {
      if (targetInput && typeof this.app.inputHelpers[targetInput.id] !== "undefined") {
        this.app.inputHelpers[targetInput.id].show();
        this.app.stage.render();
      }
    }
  }

  /**
   * Handles mouseleave events when mouse leaves the input container.
   * Hides input helpers when not focused.
   *
   * @param {MouseEvent} e - The mouseleave event object
   * @returns {void}
   */
  outListener(e) {
    const targetInput = e.target.querySelector("input");

    // Only hide helper if input is not currently focused
    if (!this.focus) {
      if (targetInput && typeof this.app.inputHelpers[targetInput.id] !== "undefined") {
        this.app.inputHelpers[targetInput.id].hide();
        this.app.stage.render();
      }
    }
  }

  /**
   * Handles mouseup events when mouse button is released while dragging input.
   * Triggers blur to complete the input interaction.
   *
   * @param {MouseEvent} e - The mouseup event object
   * @returns {void}
   */
  upListener(e) {
    if (this.focus) {
      this.target.blur();
    }
  }
}

export default Input;
