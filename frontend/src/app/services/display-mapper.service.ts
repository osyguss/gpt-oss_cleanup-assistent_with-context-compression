import { Injectable } from '@angular/core';
import {
  ExtractionFeatures,
  ExtractionJobResults,
  MapCategoryJobResults,
  SummaryJobResults
} from '../interfaces/batch.interface';
import {ResultDisplay} from '../interfaces/display.interface';

@Injectable({
  providedIn: 'root',
})
export class DisplayMapperService {

  // maps ExtractionJobResults into several ResultDisplay
  mapExtractionJobResults(data: ExtractionJobResults[]): ResultDisplay[] {
    return data.map(job => ({
      checked: false,
      isValidated: job.features.every( feature => feature.isValidated),
      checkBoxDisplayTitle: this.getFilenameFromPath(job.path_to_pdf),
      checkBoxDisplaySubTitle: this.getPathWithoutFilenameFromPath(job.path_to_pdf),
      entries: job.features.map(feature => ({
        dataJson: {
          isValidated: feature.isValidated,
          feature: feature.feature,
          value: feature.value,
          confidence: feature.confidence,
          location: feature.location
        } as ExtractionFeatures  ,
        checked: false,
        isEditing: false,
      }))
    }));
  }

  // maps all SummaryJobResults into one ResultDisplay
  mapSummaryJobResults(data: SummaryJobResults[]): ResultDisplay[] {
    return [
      {
        checked: false,
        isValidated: data.every( result => result.isValidated),

        checkBoxDisplayTitle: this.getFilenameFromPath(data[0].path_to_pdf),
        checkBoxDisplaySubTitle: this.getPathWithoutFilenameFromPath(data[0].path_to_pdf),
        entries: data.map(job => ({
          dataJson: {
            path_to_pdf: job.path_to_pdf,
            result: job.result
          } as SummaryJobResults,
          checked: false,
          isEditing: false,
        }))
      }
    ];
  }

  // maps all MapCategoryJobResults into one ResultDisplay
  mapMapCategoryJobResults(data: MapCategoryJobResults[]): ResultDisplay[] {
    return [
      {
        checked: false,
        isValidated: data.every( result => result.isValidated),
        entries: data.map(job => ({
          dataJson: {
            score: job.score,
            category_path: job.category_path
          } as MapCategoryJobResults,
          checked: false,
          isEditing: false,
        }))
      }
    ];
  }


  private getFilenameFromPath(path: string): string {
    return path.substring(path.lastIndexOf('/') + 1);
  }

  private getPathWithoutFilenameFromPath(path: string): string {
    return path.substring(0, path.lastIndexOf('/'));
  }

}
