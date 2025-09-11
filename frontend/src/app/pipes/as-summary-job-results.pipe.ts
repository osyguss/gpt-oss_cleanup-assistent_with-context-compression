import { Pipe, PipeTransform } from '@angular/core';
import {SummaryJobResults} from '../interfaces/batch.interface';

@Pipe({
  name: 'asSummaryJobResults',
  standalone: true
})
export class AsSummaryJobResultsPipe implements PipeTransform {
  transform(value: any): SummaryJobResults {
    return value as SummaryJobResults;
  }
}
