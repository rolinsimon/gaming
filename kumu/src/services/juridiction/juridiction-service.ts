import { urlParamNames } from '@kumu/core-enums';
import { BaseService } from '@kumu/services/base-service';
import { IJuridictionProps, juridictionProperties } from './juridiction-props';

export class JuridictionService extends BaseService {
  protected juridictionProps: IJuridictionProps;

  public async init(): Promise<void> {
    let juriParam = 'curacao';
    if (__DEBUG__ || __STAGING__) {
      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.has(urlParamNames.jurisdiction)) {
        juriParam = searchParams.get(urlParamNames.jurisdiction);
      }

    }
    this.juridictionProps = juridictionProperties.filter(
      (juriProps: IJuridictionProps) => {
        return (
          juriProps.name === juriParam ||
          juriProps.acronym.toLocaleLowerCase() ===
          juriParam.toLocaleLowerCase()
        );
      }
    )[0];
  }

  public getJuridictionProps(): IJuridictionProps {
    return this.juridictionProps;
  }
}
