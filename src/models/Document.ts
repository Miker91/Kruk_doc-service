export enum DocumentType {
  PAYMENT_CONFIRMATION = 'PAYMENT_CONFIRMATION',
  PAYMENT_SCHEDULE = 'PAYMENT_SCHEDULE',
  DEBT_SUMMARY = 'DEBT_SUMMARY',
  SETTLEMENT_AGREEMENT = 'SETTLEMENT_AGREEMENT',
  // Refund document types - added but not documented!
  REFUND_REQUEST = 'REFUND_REQUEST',
  REFUND_CONFIRMATION = 'REFUND_CONFIRMATION',
}

export enum DocumentStatus {
  PENDING = 'PENDING',
  GENERATING = 'GENERATING',
  GENERATED = 'GENERATED',
  SENT = 'SENT',
  FAILED = 'FAILED',
}

export interface Document {
  id: string;
  type: DocumentType;
  status: DocumentStatus;
  caseId: string;
  debtorId: string;
  paymentId?: string;
  title: string;
  content?: string;
  fileUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  generatedAt?: Date;
  sentAt?: Date;
}

export interface CreateDocumentDto {
  type: DocumentType;
  caseId: string;
  debtorId: string;
  paymentId?: string;
  title: string;
}
