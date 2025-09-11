import { Injectable } from '@angular/core';
import { Observable, tap, map } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Batch } from '../interfaces/batch.interface';
import { UpdateResult } from '../interfaces/server.interface';
import { BatchCreate } from '../interfaces/batch-create.interface';
import { JobType } from '../interfaces/navigation.state';
import { CategoryMatch } from '../interfaces/category-match.interface';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ConnectorService {

  constructor(private http: HttpClient) { }

  private apiUrl = environment.apiUrl; // Base URL for the API

  // Method to handle POST requests
  sendFormData(formData: any): Observable<any> {
    const url = `${this.apiUrl}/posts`;
    return this.http.post(url, formData);
  }

  // Method to handle GET requests
  fetchData(url: string): Observable<any> {
    return this.http.get(url);
  }

  // Get batches
  getBatches(type: JobType): Observable<Batch[]> {
    return this.fetchData(`${this.apiUrl}/serviceapi/${type}/finished_batches`).pipe(
      map(batches => batches.result as Batch[]),
    );
  }

  // get Jobs
  getJobs(batchId: string): Observable<any> {
    const url = `${this.apiUrl}/jobs?batch_id=${batchId}`;
    return this.http.get(url);
  }

  // Get validated results
  getValidatedResults(): Observable<any> {
    const url = `${this.apiUrl}/validated_results/`;
    return this.fetchData(url);
  }

  // Get folder structure for the demo customer
  getFolderStructure(): Observable<any> {
    const url = `${this.apiUrl}/file-structure`;
    return this.fetchData(url);
  }

  // Get PDF folders for the demo customer
  getPdfFolders(): Observable<string[]> {
    const url = `${this.apiUrl}/pdf-folders`;
    return this.http.get<{result: string[]}>(url).pipe(
      map(response => response.result)
    );
  }

  // Get JSON folders for the demo customer
  getJsonFolders(): Observable<any> {
    const url = `${this.apiUrl}/json-folders`;
    return this.fetchData(url);
  }

  // Create a new batch
  createBatch(batchData: BatchCreate, type: string): Observable<any> {
    const url = `${this.apiUrl}/serviceapi/${type}/create_batch`;
    return this.http.post(url, batchData).pipe(
      tap(response => console.log('Create batch response:', response))
    );
  }

  getBatchResults(batchId: string): Observable<any> {
    const url = `${this.apiUrl}/batch-results?batch_id=${batchId}`;
    return this.http.get(url).pipe(
      tap(results => console.log('Batch results:', results))
    );
  }

  getBatchResultsById(batchId: string): Observable<any> {
    const url = `${this.apiUrl}/serviceapi/summary/batch_result/${batchId}`;
    return this.http.get(url).pipe(
      tap(results => console.log('Summary batch results by ID:', results))
    );
  }

  /**
   * Fetches extraction job results for a specific batch
   * @param batchId The ID of the batch to fetch results for
   * @returns Observable with the extraction job results
   */
  getExtractionBatchResultsById(batchId: string): Observable<any> {
    const url = `${this.apiUrl}/serviceapi/extractor/batch_result/${batchId}`;
    return this.http.get(url).pipe(
      tap(results => console.log('Extraction batch results by ID:', results))
    );
  }

  batchUpdateResults(results: UpdateResult[]): Observable<any> {
    const url = `${this.apiUrl}/results/batch-update`;
    return this.http.put(url, results).pipe(
      tap(response => console.log('Batch update response:', response))
    );
  }

  getCategoryRecommendations(collectionName: string, query: string): Observable<CategoryMatch[]> {
    const params = new HttpParams()
      .set('collection_name', collectionName)
      .set('query', query);

    return this.http.get<{ result: [string, number][] }>(
      `${this.apiUrl}/category_mapper/single_recommendation`,
      { params }
    ).pipe(
      tap(response => console.log('API Response:', response)),
      map((response: { result: [string, number][] }) => response.result.map(([category, confidence]: [string, number]) => ({
        category,
        confidence
      })))
    );
  }  

}
