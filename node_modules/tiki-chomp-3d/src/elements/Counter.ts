import { Color4 } from "@babylonjs/core/Maths/math.color";
import { Quaternion } from "@babylonjs/core/Maths/math.vector";
import { InstancedMesh } from "@babylonjs/core/Meshes/instancedMesh";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Tools } from "@babylonjs/core/Misc/tools";

import { LocalisationService } from "@kumu/services/localisation/localisation-service";
import { registry } from "@kumu/registry/registry";
import { GameSettingsService } from "@kumu/services/game-settings/game-settings-service";

import { FontCreator } from "@3d/creators/font-creator";
import { ShaderCreator, SHADERS } from "@3d/creators/shader-creator";

const colorBlack = new Color4(0, 0, 0, 1);

const step = 0.4;
const stepDot = 0.17;
const stepSpace = 0.1;

export class Counter {
  protected localisation: LocalisationService;
  protected tn: TransformNode;

  protected digits: Record<string, Mesh> = {};
  protected digitsInst: Array<InstancedMesh> = [];

  protected value: number = 0;
  protected valueEnd: number = 0;

  protected edgesWidth: number;

  protected textMesh: Mesh;

  protected initialized = false;

  protected onOffValue: boolean = false;

  constructor(name: string = "CounterTN", edgesWidth = 1) {
    this.localisation = registry.getService(LocalisationService);
    this.edgesWidth = edgesWidth;

    this.tn = new TransformNode(name);
  }

  public async initialize(): Promise<void> {
    const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ".", ","];

    for (let index = 0; index < digits.length; index++) {
      const key = digits[index];

      const text = this.createText(key, 1);
      text.material = ShaderCreator.getShader(`${SHADERS.colors}_red`);
      this.digits[key] = text;
    }

    await new Promise((resolve) => setTimeout(resolve, 100));

    Object.values(this.digits).forEach((digit) => {
      digit.setEnabled(false);
    });

    this.initialized = true;
  }

  public setParent(tn: TransformNode): void {
    this.tn.parent = tn;
  }

  public setScale(scale: number = 1): void {
    this.tn.scaling.setAll(scale);
  }

  public setPosition(x: number = 0, y: number = 0, z: number = 0): void {
    this.tn.position.x = x;
    this.tn.position.y = y;
    this.tn.position.z = z;
  }

  public setRotation(x: number = 0, y: number = 0, z: number = 0): void {
    this.tn.rotationQuaternion = Quaternion.FromEulerAngles(
      Tools.ToRadians(x),
      Tools.ToRadians(y),
      Tools.ToRadians(z),
    );
  }

  public async onOff(on = false): Promise<void> {
    if (this.onOffValue !== on) {
      this.onOffValue = on;

      this.tn.setEnabled(on);

      if (!on) {
        this.value = 0;
        this.set(0);
      }
    }
  }

  public set(value: number): void {
    this.valueEnd = value;
    this.updateValue(value);
  }

  public update(
    amountTo: number,
    amountFrom: number | null = null,
    duration: number = 1,
    delay: number = 0,
    animate = true,
  ): void {
    if (animate) {
      const gameSettingsService = registry.getService(GameSettingsService);
      const spinBehavior = gameSettingsService.getSpinBehavior();
      const isTurboMode = spinBehavior.isTurboActived();
      if (isTurboMode) {
        duration = duration * 0.2;
        delay = delay * 0.2;
      }
      this.animate(amountTo, amountFrom, duration, delay);
    } else {
      this.valueEnd = amountTo;
      this.updateValue(amountTo);
    }
  }

  protected animate(
    amountTo: number,
    amountFrom: number | null,
    duration: number,
    delay: number = 0,
  ): void {
    const data = {
      x: amountFrom !== null ? amountFrom : this.valueEnd,
      interval: 0,
    };

    this.valueEnd = amountTo;

    gsap.to(data, {
      x: amountTo,
      duration,
      delay,
      ease: "power4.out",
      onUpdate: () => this.onUpdateHandler(data, false),
      onComplete: () => this.onUpdateHandler(data, true),
    });
  }

  protected updateValue(value: number): void {
    this.value = value;

    this.removeDigits();

    const digitsValue = this.localisation.toMoney(value);

    const n = digitsValue.length;
    const posXOffset = (n - 1) * step + stepDot;

    let posX = posXOffset;

    for (let i = 0; i < n; i++) {
      const digitValue = digitsValue[i];

      const digit = this.getDigit(digitValue);

      let space = step;

      if (digitValue === "." || digitValue === ",") {
        space = stepDot;
      }

      if (digitValue === " " || digitValue === " ") {
        space = stepSpace;
      }

      posX -= space;
      if (digit) {
        digit.position.x = posX;
        digit.position.y = -0.5;

        this.digitsInst.push(digit);
      }

      posX -= space;
    }
  }

  protected createText(value = "", resolution = 4): Mesh {
    const text = FontCreator.createText(
      `TEXT_${value}`,
      value,
      0.6,
      0.03,
      resolution,
      true,
    );

    text.rotation.y = Tools.ToRadians(180);

    text.enableEdgesRendering();
    text.edgesWidth = this.edgesWidth;
    text.edgesColor = colorBlack;

    text.parent = this.tn;

    return text;
  }

  protected removeDigits(): void {
    const n = this.digitsInst.length;

    if (n) {
      for (let i = 0; i < n; i++) {
        const digitInst = this.digitsInst[i];
        digitInst.dispose();
      }

      this.digitsInst.length = 0;
    }
  }

  protected getDigit(value = ""): InstancedMesh {
    if (this.digits[value]) {
      const digit = this.digits[value].createInstance(`inst_${value}`);

      digit.enableEdgesRendering();
      digit.edgesWidth = this.edgesWidth;
      digit.edgesColor = colorBlack;

      digit.setEnabled(true);

      return digit;
    }
  }

  protected onUpdateHandler = (
    data: {
      x: number;
      interval: number;
    },
    skip: boolean,
  ): void => {
    if (!this.initialized) {
      return;
    }

    data.interval++;

    if (!skip && data.interval % 2 !== 0) {
      return;
    }

    this.updateValue(data.x);
  };
}
