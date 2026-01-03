
export enum PlanType {
  FREE = 'Free',
  PRO = 'Pro',
  BUSINESS = 'Business'
}

export enum ProcessingStatus {
  UPLOADED = 'Uploaded',
  PROCESSING = 'Processing',
  COMPLETED = 'Completed',
  FAILED = 'Failed'
}

export interface User {
  id: string;
  name: string;
  email: string;
  organizationId: string;
  planType: PlanType;
  createdAt: number;
}

export interface Organization {
  id: string;
  name: string;
  ownerId: string;
  createdAt: number;
}

export interface Statement {
  id: string;
  userId: string;
  organizationId: string;
  originalFileUrl: string;
  fileType: 'pdf' | 'image';
  bankName: string;
  uploadDate: number;
  processingStatus: ProcessingStatus;
}

export interface Transaction {
  id: string;
  statementId: string;
  transactionDate: string;
  referenceText: string;
  debitAmount: number;
  creditAmount: number;
  balance: number;
  identifiedPartyName: string;
  isKeywordMatched: boolean;
}

export interface FinancialStats {
  totalInward: number;
  totalOutward: number;
  upiOutwardTotal: number;
  currentBalance: number;
  partyWise: Record<string, number>;
  keywordMatchedTotal: number;
}
