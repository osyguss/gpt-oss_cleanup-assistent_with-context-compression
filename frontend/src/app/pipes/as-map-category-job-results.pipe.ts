import { Pipe, PipeTransform } from '@angular/core';
import {MapCategoryJobResults} from '../interfaces/batch.interface';

@Pipe({
  name: 'asMapCategoryJobResults',
  standalone: true
})
export class AsMapCategoryJobResultsPipe implements PipeTransform {
  transform(value: any): MapCategoryJobResults {
    return value as MapCategoryJobResults;
  }
}
