import { FragmentOutputBlock } from '@babylonjs/core/Materials/Node/Blocks/Fragment/fragmentOutputBlock';
import { InputBlock } from '@babylonjs/core/Materials/Node/Blocks/Input/inputBlock';
import { TransformBlock } from '@babylonjs/core/Materials/Node/Blocks/transformBlock';
import { InstancesBlock } from '@babylonjs/core/Materials/Node/Blocks/Vertex/instancesBlock';
import { VertexOutputBlock } from '@babylonjs/core/Materials/Node/Blocks/Vertex/vertexOutputBlock';
import { NodeMaterialModes } from '@babylonjs/core/Materials/Node/Enums/nodeMaterialModes';
import { NodeMaterialSystemValues } from '@babylonjs/core/Materials/Node/Enums/nodeMaterialSystemValues';
import { NodeMaterial } from '@babylonjs/core/Materials/Node/nodeMaterial';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';

export const getColorNodeMaterial = (
  name: string,
  color3: Color3
): NodeMaterial => {
  const nodeMaterial = new NodeMaterial(name);
  nodeMaterial.mode = NodeMaterialModes.Material;

  const position = new InputBlock('position');
  position.setAsAttribute('position');

  const WorldPos = new TransformBlock('WorldPos');
  WorldPos.complementZ = 0;
  WorldPos.complementW = 1;

  const Instances = new InstancesBlock('Instances');

  const world = new InputBlock('world0');
  world.setAsAttribute('world0');

  const world1 = new InputBlock('world1');
  world1.setAsAttribute('world1');

  const world2 = new InputBlock('world2');
  world2.setAsAttribute('world2');

  const world3 = new InputBlock('world3');
  world3.setAsAttribute('world3');

  const world4 = new InputBlock('world');
  world4.setAsSystemValue(NodeMaterialSystemValues.World);

  const WorldPosViewProjectionTransform = new TransformBlock(
    'WorldPos * ViewProjectionTransform'
  );
  WorldPosViewProjectionTransform.complementZ = 0;
  WorldPosViewProjectionTransform.complementW = 1;

  const ViewProjection = new InputBlock('ViewProjection');
  ViewProjection.setAsSystemValue(NodeMaterialSystemValues.ViewProjection);

  const VertexOutput = new VertexOutputBlock('VertexOutput');

  const Color = new InputBlock('Color');
  Color.value = Color4.FromColor3(color3, 1);
  Color.isConstant = false;

  const FragmentOutput = new FragmentOutputBlock('FragmentOutput');
  FragmentOutput.convertToGammaSpace = false;
  FragmentOutput.convertToLinearSpace = false;
  FragmentOutput.useLogarithmicDepth = false;

  position.output.connectTo(WorldPos.vector);
  world.output.connectTo(Instances.world0);
  world1.output.connectTo(Instances.world1);
  world2.output.connectTo(Instances.world2);
  world3.output.connectTo(Instances.world3);
  world4.output.connectTo(Instances.world);
  Instances.output.connectTo(WorldPos.transform);
  WorldPos.output.connectTo(WorldPosViewProjectionTransform.vector);
  ViewProjection.output.connectTo(WorldPosViewProjectionTransform.transform);
  WorldPosViewProjectionTransform.output.connectTo(VertexOutput.vector);
  Color.output.connectTo(FragmentOutput.rgba);

  nodeMaterial.addOutputNode(VertexOutput);
  nodeMaterial.addOutputNode(FragmentOutput);
  nodeMaterial.build();

  return nodeMaterial;
};
