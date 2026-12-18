import {
suffixImg,
suffixSvg,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { AssetService } from '@kumu/services/assets/asset-service';
import { svgSheet } from '@kumu/services/services-enums';

import cheatToolSymbolTemplate from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-symbol-content.html.ejs';
import { registry } from '@kumu/registry/registry';
import { renderTemplate } from '@kumu/utils';

/**
 * Create container with svg image in the symbol format
 * @param container - Container to insert svg into
 * @param id - Id used to create the svg
 * @param svgName - Name of the to be displayed
 * @param position - InsertPosition
 * @returns return the div containing the SVG
 */
export const createCtSvgSymbol = (
  container: HTMLDivElement,
  id: string,
  svgName: string,
  position: InsertPosition = 'afterbegin'
): HTMLDivElement => {
  const assetService = registry.getService(AssetService);
  const futureSymbolText = renderTemplate(cheatToolSymbolTemplate, {
    symbol_select_img_id: id + suffixImg,
    symbol_select_svg_id: id + suffixSvg,
    symbol_img: assetService.svgFromSheet(svgSheet.debug, svgName),
  });
  container.insertAdjacentHTML(position, futureSymbolText);
  const futureImgSymbol = document.getElementById(
    id + suffixImg
  ) as HTMLImageElement;
  futureImgSymbol.remove();
  const futureSymbol = document.getElementById(
    id + suffixSvg
  ) as HTMLImageElement;
  futureSymbol.id = '';
  return futureSymbol.parentElement.parentElement as HTMLDivElement;
};
