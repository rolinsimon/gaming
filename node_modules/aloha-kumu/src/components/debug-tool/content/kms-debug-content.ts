import { AbstractDebugContent } from '@kumu/components/debug-tool/content/abstract-debug-content';
import {
  ATT_HTML_TITLE,
  KumuDebugContentIds,
  KumuKmsIds,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { registry } from '@kumu/registry/registry';
import { CommsService } from '@kumu/services/comms/comms-service';
import { IKmsMockResponse } from '@kumu/services/comms/protocol/kms/kms-types';
import {
  isKmsRawResponseData,
  KmsRawResponseData,
} from '@kumu/services/comms/schema/raw/kms/kms-raw-response-schema';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { DebugToolEvent } from '@kumu/services/services-enums';
import { Log, renderTemplate } from '@kumu/utils';

import kmsDebugTemplate from '@kumu/components/debug-tool/content/kms-debug-content.html.ejs';

export class KmsDebugContent extends AbstractDebugContent {
  protected commsService: CommsService;
  protected mockList: HTMLDivElement;
  protected tagList: HTMLDivElement;
  protected selectedMockLabel: HTMLDivElement;
  protected mockIdInput: HTMLInputElement;
  protected mockLabelInput: HTMLInputElement;
  protected mockTagsInput: HTMLInputElement;
  protected mockEditor: HTMLTextAreaElement;
  protected mockNotes: HTMLTextAreaElement;
  protected stickySelection: HTMLInputElement;
  protected clearSelectionButton: HTMLButtonElement;
  protected saveLocalMockButton: HTMLButtonElement;
  protected createFromLastRecordButton: HTMLButtonElement;
  protected copyExportButton: HTMLButtonElement;
  protected validationMessage: HTMLDivElement;
  protected selectedTags: Set<string>;
  protected selectedMockId: string;

  public init(): void {
    this.renderMocks();
    this.updateActiveMockLabel();
  }

  protected initComponentAndServices(): void {
    this.commsService = registry.getService(CommsService);
    this.selectedTags = new Set();
  }

  protected createContent(): string {
    return renderTemplate(kmsDebugTemplate, {
      content_id: KumuDebugContentIds.KMS,
      content_title: ATT_HTML_TITLE,
      mock_list_id: KumuKmsIds.MOCK_LIST_CONTAINER,
      tag_list_id: KumuKmsIds.TAG_LIST_CONTAINER,
      selected_mock_label_id: KumuKmsIds.SELECTED_MOCK_LABEL,
      mock_id_input_id: KumuKmsIds.MOCK_ID_INPUT,
      mock_label_input_id: KumuKmsIds.MOCK_LABEL_INPUT,
      mock_tags_input_id: KumuKmsIds.MOCK_TAGS_INPUT,
      mock_editor_id: KumuKmsIds.MOCK_EDITOR,
      mock_notes_id: KumuKmsIds.MOCK_NOTES,
      sticky_selection_id: KumuKmsIds.STICKY_SELECTION,
      clear_selection_id: KumuKmsIds.CLEAR_SELECTION,
      save_local_mock_id: KumuKmsIds.SAVE_LOCAL_MOCK,
      create_from_last_record_id: KumuKmsIds.CREATE_FROM_LAST_RECORD,
      copy_export_id: KumuKmsIds.COPY_EXPORT,
      validation_message_id: KumuKmsIds.VALIDATION_MESSAGE,
    });
  }

  protected initHtmlElements(): void {
    this.mockList = document.getElementById(
      KumuKmsIds.MOCK_LIST_CONTAINER
    ) as HTMLDivElement;
    this.tagList = document.getElementById(
      KumuKmsIds.TAG_LIST_CONTAINER
    ) as HTMLDivElement;
    this.selectedMockLabel = document.getElementById(
      KumuKmsIds.SELECTED_MOCK_LABEL
    ) as HTMLDivElement;
    this.mockIdInput = document.getElementById(
      KumuKmsIds.MOCK_ID_INPUT
    ) as HTMLInputElement;
    this.mockLabelInput = document.getElementById(
      KumuKmsIds.MOCK_LABEL_INPUT
    ) as HTMLInputElement;
    this.mockTagsInput = document.getElementById(
      KumuKmsIds.MOCK_TAGS_INPUT
    ) as HTMLInputElement;
    this.mockEditor = document.getElementById(
      KumuKmsIds.MOCK_EDITOR
    ) as HTMLTextAreaElement;
    this.mockNotes = document.getElementById(
      KumuKmsIds.MOCK_NOTES
    ) as HTMLTextAreaElement;
    this.stickySelection = document.getElementById(
      KumuKmsIds.STICKY_SELECTION
    ) as HTMLInputElement;
    this.clearSelectionButton = document.getElementById(
      KumuKmsIds.CLEAR_SELECTION
    ) as HTMLButtonElement;
    this.saveLocalMockButton = document.getElementById(
      KumuKmsIds.SAVE_LOCAL_MOCK
    ) as HTMLButtonElement;
    this.createFromLastRecordButton = document.getElementById(
      KumuKmsIds.CREATE_FROM_LAST_RECORD
    ) as HTMLButtonElement;
    this.copyExportButton = document.getElementById(
      KumuKmsIds.COPY_EXPORT
    ) as HTMLButtonElement;
    this.validationMessage = document.getElementById(
      KumuKmsIds.VALIDATION_MESSAGE
    ) as HTMLDivElement;
  }

  protected createListeners(): void {
    this.eventsService.router.on(DebugToolEvent.kmsMocksRegistered, () =>
      this.renderMocks()
    );
    this.eventsService.router.on(DebugToolEvent.kmsMockSelected, () =>
      this.updateActiveMockLabel()
    );
    this.eventsService.router.on(DebugToolEvent.kmsMockCleared, () =>
      this.updateActiveMockLabel()
    );

    this.clearSelectionButton.addEventListener('click', () => {
      this.debugToolService.clearActiveKmsMock();
      this.selectedMockId = undefined;
      this.setMessage('KMS mock selection cleared.', false);
      this.renderMocks();
    });

    this.saveLocalMockButton.addEventListener('click', () =>
      this.saveLocalMock()
    );

    this.createFromLastRecordButton.addEventListener('click', () =>
      this.loadCurrentRawRecord()
    );

    this.copyExportButton.addEventListener('click', () =>
      this.copySelectedMockExport()
    );
  }

  protected renderMocks(): void {
    this.renderTags();
    this.mockList.innerHTML = '';

    this.debugToolService.getKmsMocks().forEach((mock) => {
      if (!this.isMockVisible(mock)) {
        return;
      }

      const button = document.createElement('button');
      button.type = 'button';
      button.innerText = mock.label;
      button.setAttribute(KumuKmsIds.MOCK_BUTTON_DATA, mock.id);
      button.className =
        'text-green-300 hover:text-white border border-green-700 hover:bg-green-800 font-medium rounded-lg text-sm px-2 py-2 text-left';
      if (mock.id === this.debugToolService.getActiveKmsSelection()?.mockId) {
        button.classList.add('bg-green-800', 'text-white');
      }
      button.addEventListener('click', () => this.selectMock(mock));
      this.mockList.insertAdjacentElement('beforeend', button);
    });
  }

  protected renderTags(): void {
    this.tagList.innerHTML = '';
    this.debugToolService.getKmsTags().forEach((tag) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.innerText = tag;
      button.setAttribute(KumuKmsIds.TAG_BUTTON_DATA, tag);
      button.className =
        'text-blue-300 hover:text-white border border-blue-700 hover:bg-blue-800 font-medium rounded-lg text-sm px-2 py-1 text-left';
      if (this.selectedTags.has(tag)) {
        button.classList.add('bg-blue-800', 'text-white');
      }
      button.addEventListener('click', () => {
        if (this.selectedTags.has(tag)) {
          this.selectedTags.delete(tag);
        } else {
          this.selectedTags.add(tag);
        }
        this.renderMocks();
      });
      this.tagList.insertAdjacentElement('beforeend', button);
    });
  }

  protected isMockVisible(mock: IKmsMockResponse): boolean {
    if (this.selectedTags.size === 0) {
      return true;
    }

    return [...this.selectedTags].every((tag) => mock.tags.includes(tag));
  }

  protected selectMock(mock: IKmsMockResponse): void {
    this.selectedMockId = mock.id;
    this.mockIdInput.value = mock.id;
    this.mockLabelInput.value = mock.label;
    this.mockTagsInput.value = mock.tags.join(', ');
    this.mockNotes.value = mock.notes ?? '';
    this.mockEditor.value = JSON.stringify(mock.raw, null, 2);
    this.debugToolService.setActiveKmsMock(
      mock.id,
      this.stickySelection.checked
    );
    this.setMessage(`Selected ${mock.label}.`, false);
    this.renderMocks();
  }

  protected saveLocalMock(): void {
    const raw = this.parseEditorRaw();
    if (raw === undefined) {
      return;
    }

    const id = this.mockIdInput.value.trim();
    const label = this.mockLabelInput.value.trim();
    if (id === '' || label === '') {
      this.setMessage('Mock id and label are required.', true);
      return;
    }

    const mock: IKmsMockResponse = {
      id,
      label,
      tags: this.parseTags(),
      actions: raw.action !== undefined ? [raw.action] : [KumuAction.wager],
      raw,
      notes: this.mockNotes.value.trim(),
    };

    this.debugToolService.registerKmsMock(mock, true);
    this.setMessage(`Saved local KMS mock ${label}.`, false);
    this.selectMock(mock);
  }

  protected parseEditorRaw(): KmsRawResponseData | undefined {
    try {
      const raw = JSON.parse(this.mockEditor.value) as unknown;
      if (!isKmsRawResponseData(raw)) {
        this.setMessage('JSON is not a valid KMS raw response.', true);
        return undefined;
      }
      return raw;
    } catch (error) {
      this.setMessage('JSON could not be parsed.', true);
      Log.w('[KMS] Invalid mock JSON', error);
      return undefined;
    }
  }

  protected parseTags(): string[] {
    return this.mockTagsInput.value
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag !== '');
  }

  protected loadCurrentRawRecord(): void {
    const record = this.commsService.gameSession().current();
    if (record === undefined || record === null) {
      this.setMessage('No current comms record is available.', true);
      return;
    }

    this.mockIdInput.value = `${record.actionType()}-${record.id}`;
    this.mockLabelInput.value = `Current ${record.actionType()} ${record.id}`;
    this.mockTagsInput.value = `current, ${record.actionType()}`;
    this.mockEditor.value = JSON.stringify(record.raw, null, 2);
    this.setMessage('Loaded current raw record into the editor.', false);
  }

  protected async copySelectedMockExport(): Promise<void> {
    if (this.selectedMockId === undefined) {
      this.setMessage('Select a mock before exporting.', true);
      return;
    }

    const mockExport = this.debugToolService.createKmsMockExport(
      this.selectedMockId
    );
    if (mockExport === undefined) {
      this.setMessage('Selected mock could not be exported.', true);
      return;
    }

    const exportString = `export const ${mockExport.name} = ${JSON.stringify(
      mockExport.mock,
      null,
      2
    )};`;
    await navigator.clipboard.writeText(exportString);
    this.setMessage('Copied fixture export to clipboard.', false);
  }

  protected updateActiveMockLabel(): void {
    const mock = this.debugToolService.getActiveKmsMock();
    this.selectedMockLabel.innerText =
      mock === undefined ? 'None selected' : `${mock.label} (${mock.id})`;
  }

  protected setMessage(message: string, isError: boolean): void {
    this.validationMessage.innerText = message;
    this.validationMessage.className = isError
      ? 'text-sm text-red-300'
      : 'text-sm text-green-300';
  }
}
