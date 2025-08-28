# 📄 API REST - Conversor PDF para Imagem Base64

## 🚀 Descrição
API REST simples e rápida para converter arquivos PDF em imagens PNG com formato Base64. Desenvolvida em Node.js usando Express.js e pdfjs-dist.

## 🛠️ Tecnologias Utilizadas
- Node.js
- Express.js
- Multer (upload de arquivos)
- pdfjs-dist (renderização PDF)
- Canvas (manipulação de imagens)
- CORS (permitir requisições cross-origin)

## 📦 Instalação e Execução

### 1. Instalar dependências
```bash
npm install
```

### 2. Iniciar servidor
```bash
npm start
# ou
node app.js
```

O servidor iniciará na porta **3000** (http://localhost:3000)

## 📋 Endpoints da API

### GET `/`
**Descrição**: Informações gerais da API
**Resposta**: JSON com informações sobre endpoints disponíveis

### GET `/health`
**Descrição**: Verificar status da API
**Resposta**: JSON com status, timestamp e uptime

### POST `/convert`
**Descrição**: Converter PDF para Base64 de imagens PNG
**Content-Type**: `multipart/form-data`
**Campo**: `pdf` (arquivo PDF)
**Limite**: 10MB por arquivo

## 🔄 Como Usar

### Exemplo com cURL
```bash
curl -X POST -F "pdf=@seu-arquivo.pdf" http://localhost:3000/convert
```

### Exemplo com JavaScript (fetch)
```javascript
const formData = new FormData();
formData.append('pdf', arquivoPDF);

fetch('http://localhost:3000/convert', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => {
  console.log('Conversão realizada:', data);
  // data.pages[0].base64 contém o Base64 da primeira página
});
```

### Exemplo com Python (requests)
```python
import requests

url = 'http://localhost:3000/convert'
files = {'pdf': open('seu-arquivo.pdf', 'rb')}

response = requests.post(url, files=files)
result = response.json()

if result['success']:
    base64_image = result['pages'][0]['base64']
    print(f"Base64 gerado: {base64_image[:100]}...")
```

## 📊 Formato da Resposta

### ✅ Sucesso
```json
{
  "success": true,
  "totalPages": 1,
  "pages": [
    {
      "pageNumber": 1,
      "width": 1191,
      "height": 1684,
      "base64": "iVBORw0KGgoAAAANSUhEUgAABKcAAAaUCAYAAAAl8X9X...",
      "mimeType": "image/png",
      "size": 286145
    }
  ],
  "metadata": {
    "originalFilename": "documento.pdf",
    "originalSize": 143080,
    "originalSizeKB": "139.7",
    "totalImageSize": 286145,
    "totalImageSizeKB": "279.4",
    "processedAt": "2025-08-28T23:03:54.045Z"
  }
}
```

### ❌ Erro
```json
{
  "success": false,
  "error": "Descrição do erro",
  "details": "Detalhes técnicos (se disponível)"
}
```

## 📝 Campos da Resposta

### `pages[]` - Array de páginas convertidas
- `pageNumber`: Número da página (começando em 1)
- `width`: Largura da imagem em pixels
- `height`: Altura da imagem em pixels
- `base64`: String Base64 da imagem PNG
- `mimeType`: Sempre "image/png"
- `size`: Tamanho da imagem em bytes

### `metadata` - Informações do processamento
- `originalFilename`: Nome do arquivo PDF original
- `originalSize`: Tamanho do PDF em bytes
- `originalSizeKB`: Tamanho do PDF em KB
- `totalImageSize`: Soma dos tamanhos de todas as imagens
- `totalImageSizeKB`: Tamanho total das imagens em KB
- `processedAt`: Timestamp ISO do processamento

## ⚙️ Configurações

### Limites
- **Tamanho máximo**: 10MB por arquivo
- **Formato aceito**: Apenas arquivos PDF
- **Qualidade**: Escala 2.0 (alta resolução)

### Personalização
Para alterar configurações, edite as constantes no arquivo `app.js`:

```javascript
// Limite de tamanho do arquivo
limits: {
  fileSize: 10 * 1024 * 1024, // 10MB
}

// Escala de renderização (qualidade)
const scale = 2.0; // Maior = melhor qualidade
```

## 🛡️ Tratamento de Erros

A API trata os seguintes cenários de erro:

1. **Arquivo não enviado**: Status 400
2. **Arquivo muito grande**: Status 400 (>10MB)
3. **Formato inválido**: Status 400 (não PDF)
4. **Erro interno**: Status 500

## 💡 Características

### ✅ Vantagens
- **Simples**: Uma única rota para conversão
- **Rápido**: Processamento otimizado
- **Gratuito**: Sem dependências pagas
- **Completo**: Retorna metadados detalhados
- **Compatível**: Base64 válido para uso em HTML/CSS
- **Alta qualidade**: Renderização em escala 2.0

### 📋 Formato de Saída
- **Formato**: PNG (não JPEG)
- **MIME Type**: `image/png`
- **Encoding**: Base64 válido
- **Uso**: Direto em `<img src="data:image/png;base64,{base64}"/>`

## 🔧 Desenvolvimento

### Scripts disponíveis
```bash
npm start    # Iniciar servidor
npm run dev  # Mesmo que start
```

### Estrutura dos arquivos
```
├── app.js           # Servidor Express principal
├── converter.js     # Script original (linha de comando)
├── package.json     # Dependências e configurações
└── README.md        # Esta documentação
```

## 🌐 Exemplo de Uso HTML
```html
<!DOCTYPE html>
<html>
<head>
    <title>PDF para Imagem</title>
</head>
<body>
    <input type="file" id="pdfFile" accept=".pdf">
    <button onclick="convertPDF()">Converter</button>
    <div id="result"></div>

    <script>
    async function convertPDF() {
        const fileInput = document.getElementById('pdfFile');
        const file = fileInput.files[0];
        
        if (!file) {
            alert('Selecione um arquivo PDF');
            return;
        }
        
        const formData = new FormData();
        formData.append('pdf', file);
        
        try {
            const response = await fetch('http://localhost:3000/convert', {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                const base64 = result.pages[0].base64;
                document.getElementById('result').innerHTML = 
                    `<img src="data:image/png;base64,${base64}" style="max-width:100%"/>`;
            } else {
                alert('Erro: ' + result.error);
            }
        } catch (error) {
            alert('Erro na conversão: ' + error.message);
        }
    }
    </script>
</body>
</html>
```

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique se o servidor está rodando na porta 3000
2. Confirme que o arquivo é um PDF válido
3. Verifique o tamanho do arquivo (máximo 10MB)
4. Consulte os logs do servidor para detalhes de erros

---

**Versão**: 1.0.0  
**Última atualização**: 28/08/2025