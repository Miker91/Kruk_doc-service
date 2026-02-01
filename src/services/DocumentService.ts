import { v4 as uuidv4 } from 'uuid';
import { Document, DocumentType, DocumentStatus, CreateDocumentDto } from '../models/Document';

const documents: Map<string, Document> = new Map();

// Sample data
function initializeSampleData(): void {
  const samples: Document[] = [
    {
      id: 'DOC-001',
      type: DocumentType.PAYMENT_CONFIRMATION,
      status: DocumentStatus.SENT,
      caseId: 'CASE-2024-001',
      debtorId: 'DBT-12345',
      paymentId: 'PAY-001',
      title: 'Potwierdzenie platnosci - Rata 1/12',
      fileUrl: '/documents/DOC-001.pdf',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
      generatedAt: new Date('2024-01-15'),
      sentAt: new Date('2024-01-15'),
    },
    {
      id: 'DOC-002',
      type: DocumentType.PAYMENT_SCHEDULE,
      status: DocumentStatus.GENERATED,
      caseId: 'CASE-2024-001',
      debtorId: 'DBT-12345',
      title: 'Harmonogram splat - Umowa restrukturyzacyjna',
      fileUrl: '/documents/DOC-002.pdf',
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-10'),
      generatedAt: new Date('2024-01-10'),
    },
  ];

  samples.forEach((d) => documents.set(d.id, d));
}

initializeSampleData();

export class DocumentService {
  async getAllDocuments(caseId?: string, debtorId?: string): Promise<Document[]> {
    let result = Array.from(documents.values());

    if (caseId) {
      result = result.filter((d) => d.caseId === caseId);
    }
    if (debtorId) {
      result = result.filter((d) => d.debtorId === debtorId);
    }

    return result.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getDocumentById(id: string): Promise<Document | null> {
    return documents.get(id) || null;
  }

  async createDocument(dto: CreateDocumentDto): Promise<Document> {
    const id = `DOC-${uuidv4().substring(0, 8).toUpperCase()}`;
    const now = new Date();

    const document: Document = {
      id,
      type: dto.type,
      status: DocumentStatus.PENDING,
      caseId: dto.caseId,
      debtorId: dto.debtorId,
      paymentId: dto.paymentId,
      title: dto.title,
      createdAt: now,
      updatedAt: now,
    };

    documents.set(id, document);
    return document;
  }

  async generateDocument(id: string): Promise<Document | null> {
    const document = documents.get(id);
    if (!document) return null;

    document.status = DocumentStatus.GENERATING;
    document.updatedAt = new Date();
    documents.set(id, document);

    // Simulate document generation
    setTimeout(() => {
      document.status = DocumentStatus.GENERATED;
      document.generatedAt = new Date();
      document.updatedAt = new Date();
      document.fileUrl = `/documents/${id}.pdf`;
      document.content = this.generateContent(document);
      documents.set(id, document);
    }, 1000);

    return document;
  }

  private generateContent(document: Document): string {
    switch (document.type) {
      case DocumentType.PAYMENT_CONFIRMATION:
        return `
POTWIERDZENIE PLATNOSCI
=======================
Sprawa: ${document.caseId}
Dluznik: ${document.debtorId}
Data: ${new Date().toISOString().split('T')[0]}

Niniejszym potwierdzamy otrzymanie platnosci.
        `;
      case DocumentType.PAYMENT_SCHEDULE:
        return `
HARMONOGRAM SPLAT
=================
Sprawa: ${document.caseId}
Dluznik: ${document.debtorId}

1. Rata 1 - 1500 PLN - 15.01.2024
2. Rata 2 - 1500 PLN - 15.02.2024
...
        `;
      default:
        return `Dokument ${document.id}`;
    }
  }

  async createPaymentConfirmation(paymentId: string, caseId: string, debtorId: string): Promise<Document> {
    const document = await this.createDocument({
      type: DocumentType.PAYMENT_CONFIRMATION,
      caseId,
      debtorId,
      paymentId,
      title: `Potwierdzenie platnosci - ${paymentId}`,
    });

    await this.generateDocument(document.id);
    return document;
  }

  /**
   * Create refund request document
   * NOTE: Not documented in API docs yet!
   */
  async createRefundRequestDocument(refundId: string, caseId: string, debtorId: string): Promise<Document> {
    const document = await this.createDocument({
      type: DocumentType.REFUND_REQUEST,
      caseId,
      debtorId,
      title: `Wniosek o zwrot - ${refundId}`,
    });

    await this.generateDocument(document.id);
    console.log(`[DocService] Created refund request document: ${document.id}`);
    return document;
  }

  /**
   * Create refund confirmation document
   * NOTE: Not documented in API docs yet!
   */
  async createRefundConfirmation(refundId: string, caseId: string, debtorId: string): Promise<Document> {
    const document = await this.createDocument({
      type: DocumentType.REFUND_CONFIRMATION,
      caseId,
      debtorId,
      title: `Potwierdzenie zwrotu - ${refundId}`,
    });

    await this.generateDocument(document.id);
    console.log(`[DocService] Created refund confirmation document: ${document.id}`);
    return document;
  }
}

export const documentService = new DocumentService();
