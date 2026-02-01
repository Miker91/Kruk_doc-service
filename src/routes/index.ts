import { Router } from 'express';
import { documentController } from '../controllers/DocumentController';

const router = Router();

// GET /api/docs - List all documents
router.get('/docs', (req, res) => documentController.getDocuments(req, res));

// GET /api/docs/:id - Get document by ID
router.get('/docs/:id', (req, res) => documentController.getDocumentById(req, res));

// POST /api/docs - Create new document
router.post('/docs', (req, res) => documentController.createDocument(req, res));

// POST /api/docs/:id/generate - Generate document
router.post('/docs/:id/generate', (req, res) => documentController.generateDocument(req, res));

export default router;
