import { Request, Response } from 'express';
import { documentService } from '../services/DocumentService';
import { CreateDocumentDto } from '../models/Document';

export class DocumentController {
  async getDocuments(req: Request, res: Response): Promise<void> {
    try {
      const { caseId, debtorId } = req.query;
      const documents = await documentService.getAllDocuments(
        caseId as string,
        debtorId as string
      );

      res.json({
        success: true,
        data: documents,
        meta: {
          total: documents.length,
        },
      });
    } catch (error) {
      console.error('Error fetching documents:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  async getDocumentById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const document = await documentService.getDocumentById(id);

      if (!document) {
        res.status(404).json({
          success: false,
          error: 'Document not found',
        });
        return;
      }

      res.json({
        success: true,
        data: document,
      });
    } catch (error) {
      console.error('Error fetching document:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  async createDocument(req: Request, res: Response): Promise<void> {
    try {
      const dto: CreateDocumentDto = req.body;

      if (!dto.type || !dto.caseId || !dto.debtorId || !dto.title) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields: type, caseId, debtorId, title',
        });
        return;
      }

      const document = await documentService.createDocument(dto);

      res.status(201).json({
        success: true,
        data: document,
      });
    } catch (error) {
      console.error('Error creating document:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  async generateDocument(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const document = await documentService.generateDocument(id);

      if (!document) {
        res.status(404).json({
          success: false,
          error: 'Document not found',
        });
        return;
      }

      res.json({
        success: true,
        data: document,
      });
    } catch (error) {
      console.error('Error generating document:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }
}

export const documentController = new DocumentController();
