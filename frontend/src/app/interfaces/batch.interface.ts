import {JobType} from './navigation.state';

export interface Job {
  batch_id: string;
  job_id: string;
  path_to_pdf: string;
  is_validated: number;
  request: any | null;
  result: string;
  desired_features: any | null;
  status: 'PENDING' | 'WORKING' | 'COMPLETED';
}

export interface Batch {
  batch_id: string;
  author: string;
  name: string;
  jobs: Job[];
  prompt?: string;
  sourcepath: string;
  batchStatus: 'PENDING' | 'WORKING' | 'COMPLETED';
  type: JobType;
}

export interface ExtractionFeatures {
  isValidated: boolean;
  feature: string;
  value: string;
  confidence: number;
  location: string;
}

export interface ExtractionJobResults {
  path_to_pdf: string;
  features: ExtractionFeatures[];
}

export interface SummaryJobResults {
  isValidated: boolean;
  path_to_pdf: string;
  result: string;
}

export interface MapCategoryJobResults {
  isValidated: boolean;
  score: number;
  category_path: string;
}

export type ResultsTypes = ExtractionJobResults | SummaryJobResults | MapCategoryJobResults;
