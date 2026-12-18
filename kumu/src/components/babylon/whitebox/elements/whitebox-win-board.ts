import gsap from 'gsap';

import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Scene } from '@babylonjs/core/scene';
import { IWhiteboxLabel, createWhiteboxLabel } from './whitebox-label';

const SHOW_DURATION = 0.45;
const HIDE_DURATION = 0.35;

export class WhiteboxWinBoard {
  protected root: TransformNode;
  protected plate: Mesh;
  protected title: IWhiteboxLabel;
  protected body: IWhiteboxLabel;
  protected visible = false;

  constructor(scene: Scene) {
    const root = new TransformNode('whitebox-win-board', scene);
    root.setEnabled(false);
    this.root = root;

    const plate = MeshBuilder.CreateBox(
      'whitebox-win-board-plate',
      { width: 1.7, height: 1.05, depth: 0.08 },
      scene,
    );
    plate.parent = root;
    plate.isPickable = false;
    plate.renderingGroupId = 1;
    const plateMat = new StandardMaterial(
      'whitebox-win-board-plate-mat',
      scene,
    );
    plateMat.disableLighting = true;
    plateMat.emissiveColor = Color3.FromHexString('#1f2937');
    plate.material = plateMat;
    this.plate = plate;

    this.title = createWhiteboxLabel(scene, 'whitebox-win-board-title', {
      width: 1.5,
      height: 0.28,
      x: 0,
      y: 0.22,
      z: 0.05,
      fontSize: 72,
    });
    this.title.mesh.parent = root;
    this.title.mesh.isPickable = false;
    this.title.mesh.renderingGroupId = 1;

    this.body = createWhiteboxLabel(scene, 'whitebox-win-board-body', {
      width: 1.5,
      height: 0.36,
      x: 0,
      y: -0.16,
      z: 0.05,
      fontSize: 64,
    });
    this.body.mesh.parent = root;
    this.body.mesh.isPickable = false;
    this.body.mesh.renderingGroupId = 1;
  }

  public setParent(parent: TransformNode): void {
    this.root.parent = parent;
  }

  public async onOff(on: boolean, title = '', body = ''): Promise<void> {
    gsap.killTweensOf(this.root.rotation);
    gsap.killTweensOf(this.root.position);

    if (on) {
      this.title.setText(title);
      this.body.setText(body);
      this.root.rotation.x = Math.PI * 0.6;
      this.root.position.y = 0;
      this.root.setEnabled(true);
      this.visible = true;
      await new Promise<void>((resolve) => {
        gsap.to(this.root.rotation, {
          x: 0,
          duration: SHOW_DURATION,
          ease: 'bounce.out',
          onComplete: () => resolve(),
        });
      });
      return;
    }

    if (!this.visible) {
      this.root.setEnabled(false);
      return;
    }

    await new Promise<void>((resolve) => {
      gsap.to(this.root.position, {
        y: -1.4,
        duration: HIDE_DURATION,
        ease: 'back.in(0.7)',
        onComplete: () => {
          this.root.setEnabled(false);
          this.root.position.y = 0;
          this.root.rotation.x = 0;
          this.visible = false;
          resolve();
        },
      });
    });
  }
}
