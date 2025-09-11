import { Pipe, PipeTransform } from '@angular/core';
import {ExtractionJobResults} from '../interfaces/batch.interface';

@Pipe({
  name: 'asExtractionJobResults',
  standalone: true
})
export class AsExtractionJobResultsPipe implements PipeTransform {
  transform(value: any): ExtractionJobResults {
    return value as ExtractionJobResults;
  }
}
