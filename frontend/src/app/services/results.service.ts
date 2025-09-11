import {inject, Injectable} from '@angular/core';
import {BehaviorSubject, Observable} from 'rxjs';
import {
  ExtractionJobResults,
  MapCategoryJobResults, ResultsTypes,
  SummaryJobResults
} from '../interfaces/batch.interface';
import {ConnectorService} from './connector.service';
import {BatchService} from './batch.service';
import {ResultDisplay} from '../interfaces/display.interface';

@Injectable({
  providedIn: 'root',
})
export class ResultsService {

  private connectorService: ConnectorService = inject(ConnectorService);
  private batchService: BatchService = inject(BatchService);
  public results$: BehaviorSubject<ResultDisplay[] | null> = new BehaviorSubject<ResultDisplay[] | null>(null);

  constructor() {

  }


  getResultsOfBatch(batchId: string): Observable<ResultsTypes> {
    return this.connectorService.getJobs(batchId);
  }




}
