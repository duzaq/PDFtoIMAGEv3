const fs = require('fs');
const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');
const { createCanvas } = require('canvas');

// Configurar o worker do PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = require.resolve('pdfjs-dist/legacy/build/pdf.worker.js');

console.log('🚀 Iniciando conversão de PDF para imagem PNG...');

async function convertPdfToImageBase64() {
  try {
    // Verificar se o arquivo PDF existe
    if (!fs.existsSync('./boleto.pdf')) {
      console.error('📄 Arquivo "boleto.pdf" não encontrado no diretório atual');
      return;
    }

    console.log('⏳ Carregando arquivo PDF...');
    
    // Ler o arquivo PDF
    const pdfData = new Uint8Array(fs.readFileSync('./boleto.pdf'));
    
    // Carregar o documento PDF
    const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;
    
    console.log(`📄 PDF carregado! ${pdf.numPages} página(s) encontrada(s)`);
    
    // Criar pasta output se não existir
    if (!fs.existsSync('./output')) {
      fs.mkdirSync('./output');
      console.log('📁 Pasta "output" criada');
    }
    
    // Limpar pasta output anterior
    const outputFiles = fs.readdirSync('./output');
    outputFiles.forEach(file => {
      fs.unlinkSync(`./output/${file}`);
    });
    console.log('🧹 Pasta output limpa');
    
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
      
      // Salvar como arquivo PNG
      const pngPath = `./output/boleto_pagina_${pageNum}.png`;
      fs.writeFileSync(pngPath, pngBuffer);
      console.log(`💾 Imagem PNG salva: ${pngPath}`);
      
      // Converter para Base64
      const base64String = pngBuffer.toString('base64');
      const base64Path = `./output/boleto_pagina_${pageNum}_base64.txt`;
      fs.writeFileSync(base64Path, base64String);
      console.log(`💾 Base64 da imagem salvo: ${base64Path}`);
      
      // Criar arquivo HTML para visualizar
      const htmlContent = `<!DOCTYPE html>
<html>
<head>
    <title>Boleto Página ${pageNum}</title>
    <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
        img { max-width: 100%; border: 1px solid #ccc; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
        .info { background: #f5f5f5; padding: 10px; margin: 20px; border-radius: 5px; }
    </style>
</head>
<body>
    <h1>📄 Boleto - Página ${pageNum}</h1>
    <div class="info">
        <p><strong>Tamanho:</strong> ${viewport.width}x${viewport.height}px</p>
        <p><strong>Formato:</strong> PNG</p>
        <p><strong>MIME Type:</strong> image/png</p>
    </div>
    <img src="data:image/png;base64,${base64String}" alt="Boleto Página ${pageNum}" />
    <div class="info">
        <p><strong>Base64 (primeiros 100 caracteres):</strong></p>
        <code>${base64String.substring(0, 100)}...</code>
    </div>
</body>
</html>`;
      
      const htmlPath = `./output/boleto_pagina_${pageNum}_preview.html`;
      fs.writeFileSync(htmlPath, htmlContent);
      console.log(`🌐 Preview HTML criado: ${htmlPath}`);
    }
    
    console.log('✅ Conversão concluída com sucesso!');
    console.log('🎉 Arquivos gerados na pasta "./output/"');
    console.log('📷 - Imagens PNG de alta qualidade');
    console.log('📝 - Base64 válido de imagens PNG (MIME: image/png)');
    console.log('🌐 - Arquivos HTML para visualização');
    
    // Listar arquivos criados
    const finalOutputFiles = fs.readdirSync('./output');
    console.log('\n📂 Arquivos criados:');
    finalOutputFiles.forEach(file => {
      const stats = fs.statSync(`./output/${file}`);
      const sizeKB = (stats.size / 1024).toFixed(1);
      console.log(`  - ${file} (${sizeKB}KB)`);
    });
    
  } catch (error) {
    console.error('❌ Erro durante a conversão:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

// Executar a conversão
convertPdfToImageBase64();