const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Document = require('../models/Document');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Upload and process PDF
router.post('/upload', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    const { originalname, buffer } = req.file;
    const userId = req.body.userId || 'anonymous'; // We'll add proper auth later

    console.log(`Processing PDF: ${originalname}`);

    // Create document record
    const document = new Document({
      title: originalname.replace('.pdf', ''),
      originalFilename: originalname,
      fileType: 'pdf',
      userId: userId,
      status: 'PROCESSING'
    });

    await document.save();

    // Process PDF in background
    processPDF(document._id, buffer);

    res.json({
      success: true,
      documentId: document._id,
      message: 'PDF uploaded successfully. Processing started.',
      status: 'PROCESSING'
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload PDF' });
  }
});

// Get document status
router.get('/:documentId/status', async (req, res) => {
  try {
    const document = await Document.findById(req.params.documentId);
    
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({
      documentId: document._id,
      title: document.title,
      status: document.status,
      totalChunks: document.chunks.length,
      processingError: document.processingError,
      createdAt: document.createdAt
    });

  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({ error: 'Failed to get document status' });
  }
});

// Get user's documents
router.get('/user/:userId', async (req, res) => {
  try {
    const documents = await Document.find({ userId: req.params.userId })
      .select('title originalFilename status createdAt totalPages')
      .sort({ createdAt: -1 });

    res.json({ documents });

  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ error: 'Failed to get documents' });
  }
});

// Background PDF processing function
async function processPDF(documentId, buffer) {
  try {
    console.log(`Starting PDF processing for document: ${documentId}`);

    // Parse PDF
    const pdfData = await pdfParse(buffer);
    const text = pdfData.text;

    if (!text || text.trim().length === 0) {
      throw new Error('No text content found in PDF');
    }

    // Chunk the text
    const chunks = chunkText(text, 800, 200);
    console.log(`Created ${chunks.length} chunks`);

    // Generate embeddings for chunks
    const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
    const processedChunks = [];

    for (let i = 0; i < chunks.length; i++) {
      try {
        const result = await model.embedContent(chunks[i]);
        const embedding = result.embedding;

        processedChunks.push({
          content: chunks[i],
          embedding: embedding.values,
          chunkIndex: i,
          pageNumber: Math.floor(i / 3) + 1 // Rough page estimation
        });

        console.log(`Processed chunk ${i + 1}/${chunks.length}`);
      } catch (embeddingError) {
        console.error(`Error processing chunk ${i}:`, embeddingError);
        // Continue with other chunks
      }
    }

    // Update document with processed chunks
    await Document.findByIdAndUpdate(documentId, {
      chunks: processedChunks,
      totalPages: Math.ceil(chunks.length / 3),
      status: 'COMPLETED'
    });

    console.log(`✅ PDF processing completed for document: ${documentId}`);

  } catch (error) {
    console.error(`❌ PDF processing failed for document: ${documentId}`, error);
    
    await Document.findByIdAndUpdate(documentId, {
      status: 'ERROR',
      processingError: error.message
    });
  }
}

// Text chunking utility
function chunkText(text, chunkSize = 800, overlap = 200) {
  const chunks = [];
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  let currentChunk = '';
  
  for (const sentence of sentences) {
    const trimmedSentence = sentence.trim();
    
    if (currentChunk.length + trimmedSentence.length > chunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      
      // Create overlap
      const words = currentChunk.split(' ');
      const overlapWords = words.slice(-Math.floor(overlap / 6)); // Rough word count for overlap
      currentChunk = overlapWords.join(' ') + ' ' + trimmedSentence;
    } else {
      currentChunk += (currentChunk ? '. ' : '') + trimmedSentence;
    }
  }
  
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks;
}

module.exports = router;