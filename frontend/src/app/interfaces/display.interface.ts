import {ExtractionFeatures, MapCategoryJobResults, SummaryJobResults} from './batch.interface';

export interface EntryDisplay {
  dataJson: MapCategoryJobResults | SummaryJobResults | ExtractionFeatures;
  checked: boolean;
  isEditing: boolean;
}

export interface ResultDisplay {
  checked: boolean;
  isValidated: boolean;
  entries: EntryDisplay[];
  checkBoxDisplayTitle?: string;
  checkBoxDisplaySubTitle?: string;
}
