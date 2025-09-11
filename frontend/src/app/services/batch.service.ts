import {inject, Injectable} from '@angular/core';
import {BehaviorSubject, map, Observable, catchError, of} from 'rxjs';
import {Batch, ExtractionJobResults, ExtractionFeatures, SummaryJobResults} from '../interfaces/batch.interface';
import {BatchCreate} from '../interfaces/batch-create.interface';
import {ConnectorService} from './connector.service';
import {JobType} from '../interfaces/navigation.state';

@Injectable({
  providedIn: 'root',
})
export class BatchService {
  private batchesSubject = new BehaviorSubject<Batch[] | null>(null);
  public batches$ = this.batchesSubject.asObservable();
  private connectorService: ConnectorService = inject(ConnectorService);


  constructor() {
    this.callBatches();
  }

  callBatches(type: JobType = JobType.Summary){
    this.connectorService.getBatches(type).subscribe(
      batches => this.batchesSubject.next(batches)
    );
  }

  createBatch(batchData: BatchCreate, type: string): Observable<any> {
    return this.connectorService.createBatch(batchData, type);
  }

  getJobsOfBatch(batchId: string): Observable<any> {
    return this.connectorService.getJobs(batchId);
  }

  getResultsOfBatch(batchID: string){
    return this.connectorService.getBatchResults(batchID)
  }

  getSummaryJobResultsFromBatch(batchID: string): Observable<SummaryJobResults[]>{
    return this.connectorService.getBatchResultsById(batchID).pipe(
      map(response => this.mapBatchResults(response.result)),
      catchError(error => {
        console.error('Error fetching summary job results:', error);
        return of([]);
      })
    )
  }

  /**
   * Fetches extraction job results for a specific batch
   * @param batchID The ID of the batch to fetch results for
   * @returns Observable with the extraction job results in the expected format
   */
  getExtractionJobResultsFromBatch(batchID: string): Observable<ExtractionJobResults[]> {
    return this.connectorService.getExtractionBatchResultsById(batchID).pipe(
      map(response => this.mapExtractionBatchResults(response.result)),
      catchError(error => {
        console.error('Error fetching extraction job results:', error);
        return of([]);
      })
    );
  }

  mapBatchResults(response: { jobs: { is_validated: number, path_to_pdf: string, result: string }[] }): SummaryJobResults[] {
    return response.jobs.map(job => ({
      isValidated: job.is_validated === 1,
      path_to_pdf: job.path_to_pdf,
      result: job.result
    }));
  }

  /**
   * Maps the raw extraction batch results to the expected ExtractionJobResults format
   * @param response The raw response from the API
   * @returns Array of ExtractionJobResults objects
   */
  mapExtractionBatchResults(response: { jobs?: { 
    batch_id: string;
    job_id: string;
    path_to_pdf: string;
    is_validated: number;
    result: string;
    status: string;
  }[] }): ExtractionJobResults[] {
    if (!response?.jobs || !Array.isArray(response.jobs)) {
      console.error('Invalid response format for extraction batch results', response);
      return [];
    }

    return response.jobs.map(job => {
      try {
        // Parse the result string into an array of features
        // Replace single quotes with double quotes for valid JSON
        const featuresArray = JSON.parse(job.result.replace(/'/g, '"')) as Array<{
          feature: string;
          value: string;
          confidence: string;
          location?: string;
          pagenumber?: number;
        }>;
        
        return {
          path_to_pdf: job.path_to_pdf,
          features: featuresArray.map(feature => ({
            isValidated: job.is_validated === 1,
            feature: feature.feature,
            value: feature.value,
            confidence: parseFloat(feature.confidence.replace('%', '')),
            location: feature.location || ''
          }))
        };
      } catch (error) {
        console.error('Error parsing extraction job result:', error, job);
        return {
          path_to_pdf: job.path_to_pdf,
          features: []
        };
      }
    });
  }
}
