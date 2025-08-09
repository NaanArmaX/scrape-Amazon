# Amazon Scraper API

Este repositório contém uma API de scraping para extrair informações de produtos da Amazon com base em palavras-chave de busca. A API utiliza **Puppeteer** para navegação headless, **JSDOM** para parsing de HTML, e **Express** para criar um servidor RESTful. O objetivo é buscar produtos, incluindo título, avaliação, número de reviews e imagem, a partir de uma consulta de busca na Amazon.

## Tecnologias Utilizadas
- **Node.js**: Para a construção da API.
- **Express**: Framework para criação de endpoints REST.
- **Puppeteer**: Para navegação headless e carregamento dinâmico de páginas da Amazon.
- **JSDOM**: Para parsing do HTML retornado.
- **TypeScript**: Para tipagem estática e melhor manutenção do código.
- **CORS**: Para permitir requisições de diferentes origens.

## Documentação da API

### Scrape Products
```http
GET /api/scrape
```

| Parâmetro   | Tipo     | Descrição                           |
| :---------- | :------- | :---------------------------------- |
| `keyword`   | `string` | **Obrigatório**. Palavra-chave de busca (ex.: "Mouse") |

**Exemplo de Requisição**:
```bash
curl "http://localhost:3000/api/scrape?keyword=Mouse"
```

**Resposta de Sucesso**:
```json
{
  "products": [
    {
      "title": "acer Wireless Mouse for Laptop, 2.4GHz Computer Mouse 3 Adjustable DPI Office Cordless USB Mice with USBA Receiver, 6 Buttons, 1600 DPI, Medium to Large Sized Hands Compatible with PC, Laptop, Desktop",
      "rating": "4.4",
      "reviews": "350",
      "image": "https://m.media-amazon.com/images/I/..."
    },
    ...
  ]
}
```

**Resposta de Erro**:
```json
{
  "error": "Nenhum produto encontrado. Verifique a palavra-chave ou tente novamente mais tarde."
}
```

## Pré-requisitos
- **Node.js**: Versão 18 ou superior.
- **Bun**: Para execução do projeto (alternativa ao Node.js).
- **Puppeteer**: Para navegação headless (instalado automaticamente com as dependências).

## Deploy

Para fazer o deploy do projeto, siga os passos abaixo:

1. **Clone o repositório**:
   ```bash
   git clone https://github.com/NaanArmaX/scrape-Amazon.git
   cd amazon-scraper
   ```

2. **Instale as dependências**:
   ```bash
   bun install
   ```

3. **Crie o arquivo `.env`** (opcional, para configurações futuras como proxies):
   ```bash
   PORT=3000
   ```

4. **Execute o servidor**:
   ```bash
   bun index.ts
   ```

5. **Acesse a API**:
   - Endpoint: `http://localhost:3000/api/scrape?keyword=Mouse`

## Deploy com Docker

1. **Crie um arquivo `Dockerfile`**:
   ```dockerfile
   FROM node:18
   WORKDIR /app
   COPY package.json bun.lockb ./
   RUN npm install -g bun
   RUN bun install
   COPY . .
   EXPOSE 3000
   CMD ["bun", "index.ts"]
   ```

2. **Crie um arquivo `docker-compose.yml`**:
   ```yaml
   version: '3.8'
   services:
     app:
       build: .
       ports:
         - "3000:3000"
       environment:
         - PORT=3000
       volumes:
         - .:/app
   ```

3. **Rode os containers**:
   ```bash
   docker-compose up --build
   ```

## Diagrama da Arquitetura

Abaixo está o diagrama representando a arquitetura do sistema de scraping.

```mermaid
graph LR
  subgraph Scraper API
    A1[Express Server] -->|Requisição HTTP| P1[Puppeteer]
    P1 -->|Navega| AMAZON[Amazon Website]
    P1 -->|Retorna HTML| J1[JSDOM]
    J1 -->|Extrai Dados| A1
  end
  
  subgraph Client
    C1[Client (Browser/Postman)] -->|GET /api/scrape| A1
  end

  A1 -->|Resposta JSON| C1
```

## Desenvolvimento Local
Para rodar o projeto localmente:
1. Instale as dependências:
   ```bash
   bun install
   ```
2. Inicie o servidor:
   ```bash
   bun index.ts
   ```
3. Teste o endpoint:
   ```bash
   curl "http://localhost:3000/api/scrape?keyword=Mouse"
   ```

