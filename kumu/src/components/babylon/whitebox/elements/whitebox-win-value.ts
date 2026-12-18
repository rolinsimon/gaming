import { Scene } from '@babylonjs/core/scene';
import {
  IWhiteboxLabel,
  IWhiteboxLayoutLabel,
  createWhiteboxLabel,
} from './whitebox-label';

export class WhiteboxWinValue {
  static label: IWhiteboxLabel | undefined;
  static PROTO_WIN_VALUE_Y: number;

  static create(scene: Scene, layout?: IWhiteboxLayoutLabel): void {
    WhiteboxWinValue.dispose();
    WhiteboxWinValue.label = createWhiteboxLabel(
      scene,
      'whitebox-win-value',
      layout,
    );
    WhiteboxWinValue.PROTO_WIN_VALUE_Y = layout.y;
    WhiteboxWinValue.hide();
  }

  static show(amount: number): void {
    // WhiteboxWinValue.ensureCreated();
    if (!WhiteboxWinValue.label) {
      return;
    }
    WhiteboxWinValue.label.setText(String(amount));
    WhiteboxWinValue.label.mesh.setEnabled(true);
  }

  static hide(): void {
    WhiteboxWinValue.label?.mesh.setEnabled(false);
  }

  protected static dispose(): void {
    WhiteboxWinValue.label?.dispose();
    WhiteboxWinValue.label = undefined;
  }
}
