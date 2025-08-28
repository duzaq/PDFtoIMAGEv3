# Conversor de PDF para Base64 📄➡️💾

Este projeto converte arquivos PDF em formato Base64 usando Node.js de forma **simples**, **gratuita** e **rápida**.

## 🚀 Como usar

### 1. Instalar dependências
```bash
npm install
```

### 2. Executar a conversão
```bash
npm start
# ou
npm run convert
```

## 📁 Arquivos gerados

Após a execução, os seguintes arquivos serão criados na pasta `./output/`:

- **boleto_original_base64.txt** - Base64 do PDF original completo
- **boleto_pagina_X.pdf** - PDF individual de cada página
- **boleto_pagina_X_base64.txt** - Base64 de cada página individual

## 📋 Características

✅ **Simples** - Apenas um comando para executar  
✅ **Gratuito** - Usa apenas bibliotecas open source  
✅ **Rápido** - Processamento local, sem upload para serviços externos  
✅ **Seguro** - Nenhum dado enviado para a internet  

## 🛠️ Tecnologias utilizadas

- **Node.js** - Runtime JavaScript
- **pdf-lib** - Biblioteca para manipulação de PDFs
- **File System (fs)** - Para operações de arquivo

## 📝 Informações do PDF

O script automaticamente detecta:
- Número de páginas
- Dimensões de cada página
- Tamanho dos arquivos gerados

## 🔧 Personalização

Para converter outros PDFs, substitua o arquivo `boleto.pdf` pelo seu arquivo desejado e execute novamente o comando.

---

**Desenvolvido com ❤️ para conversão rápida e segura de PDFs**