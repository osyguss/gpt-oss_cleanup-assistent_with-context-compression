import { Injectable } from '@angular/core';
import {Observable, of} from 'rxjs';
import {extractionJobResults, mockCategoryJobResults, mockSummaryJobResults, testBatches} from '../mocks/batch-mock';
import {Batch, ExtractionJobResults, MapCategoryJobResults, SummaryJobResults} from '../interfaces/batch.interface';

@Injectable({
  providedIn: 'root'
})
export class MockConnectorService {

  constructor() {}

  getBatches(): Observable<Batch[]> { return of(testBatches)}

  getExtractionJobResults(): Observable<ExtractionJobResults[]> { return of(extractionJobResults)}

  getSummaryJobResults(): Observable<SummaryJobResults[]> { return of(mockSummaryJobResults)}

  getMapCategoryJobResults(): Observable<MapCategoryJobResults[]> { return of(mockCategoryJobResults)}

}
