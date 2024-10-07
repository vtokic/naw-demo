import("../typedef.js");

import { handrimType, inputGroup, paintGroup, tubeType } from "../enum.js";
import { compare } from "../util.js";

class Input {
  /**
   *
   * @param {*} parameter
   * @param {*} propName
   * @param {*} app
   * @param {*} garbageCollectorAll
   */
  constructor(parameter, propName, app, garbageCollectorAll) {
    this.garbageCollectorAll = garbageCollectorAll;
    this.parameter = parameter;
    this.name = parameter.name || propName;
    this.app = app;
    this.inputContainer;
    this.target;

    this.render();
    this.bind();
  }

  /**
   *
   */
  render() {
    this.inputContainer = document.querySelector(`[data-cfg-input-container="${this.name}"]`);
    if (this.inputContainer) {
      if (this.parameter.inputType === "range") {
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
   * bind input that has id same as this.name
   */
  bind() {
    // this.target = document.getElementById(this.name);
    this.target = document.querySelector(`[data-cfg-input="${this.name}"]`);
    if (this.target) {
      if (this.parameter.bind) {
        this.parameter.bind(this);
      }

      const currentValueOutput = document.querySelector(`[data-cfg-value-output="${this.name}"]`);

      if (currentValueOutput) {
        if (this.parameter.valueMap) {
          currentValueOutput.innerHTML = this.parameter.valueMap(+this.parameter);
        } else {
          currentValueOutput.innerHTML = +this.parameter.imperial + this.parameter.unit;
        }
      }

      if (this.target.getAttribute("type") === "range") {
        // add range ticks
        this.target.value = +this.parameter.imperial;
        this.rangeTicks(this.target);
      }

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
   *
   * @param {*} value
   */
  set(value) {
    this.target.value = value;
    this.rangeTicks(this.target);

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
   *
   * @param {*} target
   */
  rangeTicks(target) {
    const parent = target.parentElement;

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
      if (this.parameter.labels) {
        let i = 0;
        for (let v = this.parameter.min; v <= this.parameter.max; v += this.parameter.step) {
          const label = this.parameter.labels[i];
          const option = document.createElement("div");
          option.classList.add("option");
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
   * happens while editing the input
   *
   * @param {*} e
   */
  inputListener(e) {
    const currentValueOutput = document.querySelector(`[data-cfg-value-output="${e.target.id}"]`);
    if (currentValueOutput) {
      if (this.parameter.valueMap) {
        currentValueOutput.innerHTML = this.parameter.valueMap(e.target.value);
      } else {
        currentValueOutput.innerHTML = e.target.value + this.parameter.unit;
      }
    }

    if (typeof this.app.inputHelpers[e.target.id] !== "undefined") {
      this.app.inputHelpers[e.target.id].show().focus().set(e.target.value);
      this.app.stage.render();
    }

    if (this.app.config.cameraPositions[inputGroup[e.target.id]]) {
      //this.app.controls.tempFocus(inputGroup[e.target.id]);
      this.app.controls.focus(inputGroup[e.target.id]);
    }
  }

  /**
   *  happens when input is complete
   *
   * @param {*} e
   */
  changeListener(e) {
    this.app.garbageCollector.dispose();

    const inputBefore = JSON.parse(JSON.stringify(this.app.parameters.getImperial()));

    if (typeof this.app.parameters[e.target.id].imperial !== "undefined") {
      this.app.parameters[e.target.id].imperial = +e.target.value;
    } else {
      // on includeRearWheel input
      // if wheels are toggled, rimcolor changes too
      if (e.target.id === "includeRearWheels") {
        if (!+e.target.value) {
          this.app.materialMemo[paintGroup.RIMS] =
            this.app.materialControls.groupOptions["colorHandrim"]["none"];
          document.querySelector(`input[name="colorHandrim"]`).value = "none";
          this.app.parameters.colorHandrim = "none";
        } else {
          if (this.app.parameters.handrimType === handrimType.ROUND) {
            // set material to black
            this.app.materialMemo[paintGroup.RIMS] =
              this.app.materialControls.groupOptions["colorHandrim"]["alublack"];
            // set form value to alublack
            document.querySelector(`input[name="colorHandrim"]`).value = "alublack";
            this.app.parameters.colorHandrim = "alublack";
          } else {
            this.app.materialMemo[paintGroup.RIMS] =
              this.app.materialControls.groupOptions["colorHandrim"]["natural"];
            // set form value to natural
            document.querySelector(`input[name="colorHandrim"]`).value = "natural";
            this.app.parameters.colorHandrim = "natural";
          }
        }
      }

      // on handrimType input
      // if there are no wheels, there are no handrim colors
      if (e.target.id === "handrimType" && !this.app.parameters.includeRearWheels) {
        // no wheels no color
        this.app.materialMemo[paintGroup.RIMS] =
          this.app.materialControls.groupOptions["colorHandrim"]["none"];
        // set form value to none
        document.querySelector(`input[name="colorHandrim"]`).value = "none";
        this.app.parameters.colorHandrim = "none";
      } else if (e.target.id === "handrimType" && +e.target.value === handrimType.ROUND) {
        // set material to black
        this.app.materialMemo[paintGroup.RIMS] =
          this.app.materialControls.groupOptions["colorHandrim"]["alublack"];
        // set form value to alublack
        document.querySelector(`input[name="colorHandrim"]`).value = "alublack";
        this.app.parameters.colorHandrim = "alublack";
      } else if (e.target.id === "handrimType" && +e.target.value === handrimType.OBLONG) {
        // set material to wood
        this.app.materialMemo[paintGroup.RIMS] =
          this.app.materialControls.groupOptions["colorHandrim"]["natural"];
        // set form value to natural
        document.querySelector(`input[name="colorHandrim"]`).value = "natural";
        this.app.parameters.colorHandrim = "natural";
      }

      const input = this.app.parameters.getImperial();

      input[e.target.id] = +e.target.value;
      this.app.parameters.applyImperial(input);

      // if frame type changes, rear seat width sohuld be recalculated
      if (e.target.id === "frameType") {
        this.app.parameters.rearSeatWidth.set(this.app.parameters.rearSeatWidth.value);
        this.app.parameters.seatTaper.set(this.app.parameters.seatTaper.value);
      }
    }

    const currentValueOutput = document.querySelector(`[data-cfg-value-output="${e.target.id}"]`);
    if (currentValueOutput) {
      if (this.parameter.valueMap) {
        currentValueOutput.innerHTML = this.parameter.valueMap(e.target.value);
      } else {
        currentValueOutput.innerHTML = e.target.value + this.parameter.unit;
      }
    }
    this.app.stage.plane.position.set(
      0,
      -(this.app.parameters.rearSeatHeight - tubeType.THICK / 2),
      0
    );
    this.app.build();
    // this.app.controls.restoreFocus();
    if (this.app.inputHelpers[e.target.id] && this.focus) {
      this.app.inputHelpers[e.target.id].show().focus();
    }

    const inputAfter = JSON.parse(JSON.stringify(this.app.parameters.getImperial()));

    const inputDiff = compare(inputBefore, inputAfter);
    if (inputDiff.length > 1) {
      const data = [];
      for (let i in inputDiff) {
        const key = inputDiff[i];

        // frontSeatWidth has been bricked out so we need to brick it out here as well

        if (
          key !== e.target.id &&
          key !== "frontSeatWidth" &&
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
      if (data.length) {
        this.app.constraint(data, () => {
          this.app.parameters.applyImperial(inputBefore);
          this.app.build();
          this.app.revert();
        });
      }
    }
  }

  /**
   *  happens when input is focused
   *
   * @param {*} e
   */
  focusListener(e) {
    if (typeof this.app.inputHelpers[e.target.id] !== "undefined") {
      this.focus = true;
      this.app.focus = this;
      if (this.app.config.cameraPositions[inputGroup[e.target.id]]) {
        this.app.controls.tempFocus(inputGroup[e.target.id]);
      }
      this.app.inputHelpers[e.target.id].show().focus();
      this.app.stage.render();
    }
  }

  /**
   *  happens when input loses focus
   *
   * @param {*} e
   */
  blurListener(e) {
    if (typeof this.app.inputHelpers[e.target.id] !== "undefined") {
      this.focus = false;
      this.app.focus = undefined;
      this.app.controls.restoreFocus();
      this.app.inputHelpers[e.target.id].hide().blur();
      this.app.stage.render();
    }
  }

  /**
   *  happens when input parent is hovered over
   *
   * @param {*} e
   */
  overListener(e) {
    //e.target.style.backgroundColor = "#ccffcc";
    const targetInput = e.target.querySelector("input");
    if (!this.focus) {
      if (targetInput && typeof this.app.inputHelpers[targetInput.id] !== "undefined") {
        /*
        if (this.app.config.cameraPositions[inputGroup[targetInput.id]]) {
          // this.app.controls.tempFocus(inputGroup[targetInput.id]);
        }
        */
        this.app.inputHelpers[targetInput.id].show();
        this.app.stage.render();
      }
    }
  }

  /**
   *  happens when input parent loses hover state
   *
   * @param {*} e
   */
  outListener(e) {
    //e.target.style.backgroundColor = "";
    const targetInput = e.target.querySelector("input");
    if (!this.focus) {
      if (targetInput && typeof this.app.inputHelpers[targetInput.id] !== "undefined") {
        /*
        if (this.app.config.cameraPositions[inputGroup[targetInput.id]]) {
           this.app.controls.restoreFocus();
        }
        */
        this.app.inputHelpers[targetInput.id].hide();
        this.app.stage.render();
      }
    }
  }

  /**
   *  happens when mouse is released while dragging input
   *
   * @param {*} e
   */
  upListener(e) {
    if (this.focus) {
      this.target.blur();
    }
  }
}

export default Input;
