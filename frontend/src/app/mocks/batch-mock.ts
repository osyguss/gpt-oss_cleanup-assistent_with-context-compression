import {Batch, ExtractionJobResults, MapCategoryJobResults, SummaryJobResults} from '../interfaces/batch.interface';
import {JobType} from '../interfaces/navigation.state';


export const testBatches: Batch[] = [
  // SUMMARY JobType with various statuses
  {
    batch_id: 'batch-001',
    name: 'Customer Data Transformation',
    prompt: 'Transform customer data into a suitable format for analysis.',
    sourcepath: '/path/to/customer/data',
    batchStatus: 'WORKING',
    type: JobType.Summary,
    author: 'John Doe',
    jobs: []
  },
  {
    batch_id: 'batch-002',
    name: 'Electronics Sales Analysis',
    prompt: 'Analyze sales data for electronics products.',
    sourcepath: '/path/to/electronics/data',
    batchStatus: 'PENDING',
    type: JobType.Summary,
    author: 'Jane Doe',
    jobs: []
  },
  {
    batch_id: 'batch-003',
    name: 'Grocery Sales Summary',
    prompt: 'Summarize sales data for grocery items.',
    sourcepath: '/path/to/grocery/data',
    batchStatus: 'COMPLETED',
    type: JobType.Summary,
    author: 'Bob Lee',
    jobs: []
  },
  {
    batch_id: 'batch-004',
    name: 'Furniture Sales Summary',
    prompt: 'Summarize sales data for furniture products.',
    sourcepath: '/path/to/furniture/data',
    batchStatus: 'WORKING',
    type: JobType.Summary,
    author: 'Alice Green',
    jobs: []
  },

  // EXTRACTION JobType with various statuses
  {
    batch_id: 'batch-005',
    name: 'Clothing Feature Extraction',
    prompt: 'Extract features from clothing product data.',
    sourcepath: '/path/to/clothing/data',
    batchStatus: 'PENDING',
    type: JobType.Extraction,
    author: 'Charlie Kim',
    jobs: []
  },
  {
    batch_id: 'batch-006',
    name: 'Automobile Features Extraction',
    prompt: 'Extract features from automobile data.',
    sourcepath: '/path/to/automobile/data',
    batchStatus: 'WORKING',
    type: JobType.Extraction,
    author: 'Dana White',
    jobs: []
  },
  {
    batch_id: 'batch-007',
    name: 'Books Metadata Extraction',
    prompt: 'Extract metadata from book listings.',
    sourcepath: '/path/to/books/data',
    batchStatus: 'COMPLETED',
    type: JobType.Extraction,
    author: 'Eve Brown',
    jobs: []
  },
];



export const extractionJobResults: ExtractionJobResults[] = [
  {
    path_to_pdf: '/files/invoices/invoice-001.pdf',
    features: [
      {
        isValidated: true,
        feature: 'Invoice Number',
        value: 'INV-2024-001',
        confidence: 0.98,
        location: 'Page 1'
      },
      {
        isValidated: true,
        feature: 'Date',
        value: '2024-10-01',
        confidence: 0.95,
        location: 'Page 1'
      },
      {
        isValidated: true,
        feature: 'Total Amount',
        value: '$1500.00',
        confidence: 0.97,
        location: 'Page 2'
      }
    ]
  },
  {
    path_to_pdf: '/files/contracts/contract-002.pdf',
    features: [
      {
        isValidated: false,
        feature: 'Invoice Number',
        value: 'INV-2024-002',
        confidence: 0.92,
        location: 'Page 1'
      },
      {
        isValidated: false,
        feature: 'Date',
        value: '2024-09-15',
        confidence: 0.90,
        location: 'Page 1'
      },
      {
        isValidated: false,
        feature: 'Total Amount',
        value: '$1800.00',
        confidence: 0.89,
        location: 'Page 2'
      }
    ]
  },
  {
    path_to_pdf: '/files/reports/report-003.pdf',
    features: [
      {
        isValidated: true,
        feature: 'Invoice Number',
        value: 'INV-2024-003',
        confidence: 0.99,
        location: 'Page 1'
      },
      {
        isValidated: true,
        feature: 'Date',
        value: '2024-10-05',
        confidence: 0.96,
        location: 'Page 1'
      },
      {
        isValidated: true,
        feature: 'Total Amount',
        value: '$2000.00',
        confidence: 0.94,
        location: 'Page 2'
      }
    ]
  },
  {
    path_to_pdf: '/files/invoices/invoice-004.pdf',
    features: [
      {
        isValidated: true,
        feature: 'Invoice Number',
        value: 'INV-2024-004',
        confidence: 0.97,
        location: 'Page 1'
      },
      {
        isValidated: true,
        feature: 'Date',
        value: '2024-10-06',
        confidence: 0.93,
        location: 'Page 1'
      },
      {
        isValidated: true,
        feature: 'Total Amount',
        value: '$1750.00',
        confidence: 0.96,
        location: 'Page 2'
      }
    ]
  },
  {
    path_to_pdf: '/files/contracts/contract-005.pdf',
    features: [
      {
        isValidated: false,
        feature: 'Invoice Number',
        value: 'INV-2024-005',
        confidence: 0.88,
        location: 'Page 1'
      },
      {
        isValidated: false,
        feature: 'Date',
        value: '2024-09-18',
        confidence: 0.86,
        location: 'Page 1'
      },
      {
        isValidated: false,
        feature: 'Total Amount',
        value: '$2100.00',
        confidence: 0.87,
        location: 'Page 2'
      }
    ]
  },
  {
    path_to_pdf: '/files/reports/report-006.pdf',
    features: [
      {
        isValidated: true,
        feature: 'Invoice Number',
        value: 'INV-2024-006',
        confidence: 0.95,
        location: 'Page 1'
      },
      {
        isValidated: true,
        feature: 'Date',
        value: '2024-10-07',
        confidence: 0.93,
        location: 'Page 1'
      },
      {
        isValidated: true,
        feature: 'Total Amount',
        value: '$2200.00',
        confidence: 0.91,
        location: 'Page 2'
      }
    ]
  }
];

export const mockSummaryJobResults: SummaryJobResults[] = [
  {
    isValidated: false,
    path_to_pdf: '/files/job1/document1.pdf',
    result: 'The document is about environmental policies and their effects on urban planning.'
  },
  {
    isValidated: false,
    path_to_pdf: '/files/job2/document2.pdf',
    result: 'The LLM identifies this document as a financial report from Q2 2023, discussing revenue growth.'
  },
  {
    isValidated: false,
    path_to_pdf: '/files/job3/document3.pdf',
    result: 'This document contains a contract between two companies outlining terms of a partnership.'
  },
  {
    isValidated: false,
    path_to_pdf: '/files/job4/document4.pdf',
    result: 'The document focuses on advancements in artificial intelligence and machine learning in healthcare.'
  },
  {
    isValidated: false,
    path_to_pdf: '/files/job5/document5.pdf',
    result: 'This is a research paper on climate change and its impact on global biodiversity.'
  }
];


export const mockCategoryJobResults: MapCategoryJobResults[] = [
  {
    isValidated: false,
    score: 85.7,
    category_path: '/environmental/policies/urban_planning'
  },
  {
    isValidated: false,
    score: 90.2,
    category_path: '/finance/reports/Q2_2023/revenue_growth'
  },
  {
    isValidated: false,
    score: 78.3,
    category_path: '/business/contracts/partnerships'
  },
  {
    isValidated: false,
    score: 88.5,
    category_path: '/technology/ai_ml/healthcare_advancements'
  },
  {
    isValidated: false,
    score: 92.1,
    category_path: '/science/climate_change/global_biodiversity'
  }
];
