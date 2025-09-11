import { Pipe, PipeTransform } from '@angular/core';
import {ExtractionFeatures} from '../interfaces/batch.interface';

@Pipe({
  name: 'asExtractionFeatures',
  standalone: true
})
export class AsExtractionFeaturesPipe implements PipeTransform {
  transform(value: any): ExtractionFeatures {
    return value as ExtractionFeatures;
  }
}
