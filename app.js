const express = require('express');
const multer = require('multer');
const cors = require('cors');
const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');
const { createCanvas } = require('canvas');

// Configurar o worker do PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = require.resolve('pdfjs-dist/legacy/build/pdf.worker.js');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Configurar multer para upload de arquivos em memória
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limite
  },
  fileFilter: (req, file, cb) => {
    // Aceitar apenas arquivos PDF
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos PDF são permitidos!'), false);
    }
  }
});

// Função para converter PDF para Base64 de imagem
async function convertPdfToImageBase64(pdfBuffer) {
  try {
    console.log('⏳ Processando PDF buffer...');
    
    // Carregar o documento PDF do buffer
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(pdfBuffer) }).promise;
    
    console.log(`📄 PDF carregado! ${pdf.numPages} página(s) encontrada(s)`);
    
    const pages = [];
    
    // Processar cada página
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      console.log(`⏳ Processando página ${pageNum}...`);
      
      // Obter a página
      const page = await pdf.getPage(pageNum);
      
      // Definir escala para alta qualidade
      const scale = 2.0;
      const viewport = page.getViewport({ scale });
      
      // Criar canvas
      const canvas = createCanvas(viewport.width, viewport.height);
      const context = canvas.getContext('2d');
      
      // Renderizar a página no canvas
      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };
      
      await page.render(renderContext).promise;
      
      console.log(`📷 Página ${pageNum} renderizada: ${viewport.width}x${viewport.height}px`);
      
      // Converter canvas para PNG buffer
      const pngBuffer = canvas.toBuffer('image/png');
      
      // Converter para Base64
      const base64String = pngBuffer.toString('base64');
      
      // Adicionar informações da página
      pages.push({
        pageNumber: pageNum,
        width: viewport.width,
        height: viewport.height,
        base64: base64String,
        mimeType: 'image/png',
        size: pngBuffer.length
      });
      
      console.log(`✅ Página ${pageNum} convertida para base64`);
    }
    
    return {
      success: true,
      totalPages: pdf.numPages,
      pages: pages
    };
    
  } catch (error) {
    console.error('❌ Erro durante a conversão:', error.message);
    throw error;
  }
}

// Rota principal - informações da API
app.get('/', (req, res) => {
  res.json({
    message: '🚀 API REST - Conversor PDF para Imagem Base64',
    version: '1.0.0',
    endpoints: {
      'POST /convert': 'Enviar PDF e receber base64 das imagens',
      'GET /health': 'Verificar status da API'
    },
    usage: {
      method: 'POST',
      url: '/convert',
      contentType: 'multipart/form-data',
      field: 'pdf',
      maxSize: '10MB'
    }
  });
});

// Rota para verificar saúde da API
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Rota principal para conversão
app.post('/convert', upload.single('pdf'), async (req, res) => {
  try {
    // Verificar se arquivo foi enviado
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Nenhum arquivo PDF foi enviado. Use o campo "pdf" no form-data.'
      });
    }
    
    console.log(`📄 Arquivo recebido: ${req.file.originalname} (${(req.file.size / 1024).toFixed(1)}KB)`);
    
    // Converter PDF para imagens base64
    const result = await convertPdfToImageBase64(req.file.buffer);
    
    // Calcular estatísticas
    const totalSize = result.pages.reduce((sum, page) => sum + page.size, 0);
    
    // Resposta de sucesso
    res.json({
      ...result,
      metadata: {
        originalFilename: req.file.originalname,
        originalSize: req.file.size,
        originalSizeKB: (req.file.size / 1024).toFixed(1),
        totalImageSize: totalSize,
        totalImageSizeKB: (totalSize / 1024).toFixed(1),
        processedAt: new Date().toISOString()
      }
    });
    
    console.log(`✅ Conversão concluída: ${result.totalPages} página(s) processada(s)`);
    
  } catch (error) {
    console.error('❌ Erro na conversão:', error.message);
    
    res.status(500).json({
      success: false,
      error: 'Erro interno durante a conversão do PDF',
      details: error.message
    });
  }
});

// Middleware para capturar erros do multer
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'Arquivo muito grande. Tamanho máximo: 10MB'
      });
    }
  }
  
  if (error.message === 'Apenas arquivos PDF são permitidos!') {
    return res.status(400).json({
      success: false,
      error: 'Apenas arquivos PDF são permitidos'
    });
  }
  
  res.status(500).json({
    success: false,
    error: 'Erro interno do servidor'
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log('🚀 API REST - Conversor PDF para Imagem Base64');
  console.log(`📡 Servidor rodando na porta ${PORT}`);
  console.log(`🌐 Acesse: http://localhost:${PORT}`);
  console.log('');
  console.log('📋 Endpoints disponíveis:');
  console.log(`   GET  http://localhost:${PORT}/`);
  console.log(`   GET  http://localhost:${PORT}/health`);
  console.log(`   POST http://localhost:${PORT}/convert`);
  console.log('');
  console.log('📝 Como usar:');
  console.log('   curl -X POST -F "pdf=@seu-arquivo.pdf" http://localhost:3000/convert');
});

module.exports = app;