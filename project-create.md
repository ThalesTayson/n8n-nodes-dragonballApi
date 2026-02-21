# Dragon Ball API Community Node - Especificacao de Implementacao

## 1. Objetivo
Criar um community node n8n chamado `n8n-nodes-dragonball-api` para consultar dados publicos da Dragon Ball API.

Escopo inicial:
- `Character -> Get Many`
- `Character -> Get By ID`
- `Planet -> Get Many`

## 2. API alvo
- Base URL oficial usada no node: `https://dragonball-api.com/api`
- Autenticacao: nao requer credenciais para os endpoints GET usados neste escopo.

## 3. Endpoints validados

### GET `/characters`
Lista personagens com paginacao.

Query params suportados no node:
- `page` (number)
- `limit` (number)
- `name` (string)

Exemplo:
```bash
curl "https://dragonball-api.com/api/characters?page=1&limit=5&name=goku"
```

Formato de resposta (resumo):
```json
{
  "items": [
    {
      "id": 1,
      "name": "Goku",
      "race": "Saiyan"
    }
  ],
  "meta": {
    "totalItems": 58,
    "itemCount": 5,
    "itemsPerPage": 5,
    "totalPages": 12,
    "currentPage": 1
  },
  "links": {
    "first": "https://dragonball-api.com/api/characters?page=1",
    "previous": "",
    "next": "https://dragonball-api.com/api/characters?page=2",
    "last": "https://dragonball-api.com/api/characters?page=12"
  }
}
```

### GET `/characters/{id}`
Retorna os detalhes de um personagem por ID.

Exemplo:
```bash
curl "https://dragonball-api.com/api/characters/1"
```

### GET `/planets`
Lista planetas com paginacao.

Query params suportados no node:
- `page` (number)
- `limit` (number)
- `name` (string)

Exemplo:
```bash
curl "https://dragonball-api.com/api/planets?page=1&limit=5"
```

## 4. Estrutura de projeto (alinhada ao template n8n atual)
```text
n8n-nodes-dragonball-api/
  package.json
  tsconfig.json
  README.md
  LICENSE.md
  nodes/
    DragonballApi/
      DragonballApi.node.ts
      DragonballApi.node.json
      dragonball.svg
```

Observacoes:
- Nao criar arquivo em `credentials/` para este escopo, pois a API e publica.
- O node deve compilar para `dist/` e ser referenciado via bloco `n8n` no `package.json`.

## 5. package.json recomendado
```json
{
  "name": "n8n-nodes-dragonball-api",
  "version": "0.1.0",
  "description": "n8n community node for Dragon Ball API",
  "license": "MIT",
  "keywords": [
    "n8n-community-node-package",
    "dragonball",
    "dragonball-api"
  ],
  "scripts": {
    "build": "n8n-node build",
    "build:watch": "tsc --watch",
    "dev": "n8n-node dev",
    "lint": "n8n-node lint",
    "lint:fix": "n8n-node lint --fix",
    "release": "n8n-node release",
    "prepublishOnly": "n8n-node prerelease"
  },
  "files": [
    "dist"
  ],
  "n8n": {
    "n8nNodesApiVersion": 1,
    "strict": true,
    "nodes": [
      "dist/nodes/DragonballApi/DragonballApi.node.js"
    ]
  },
  "devDependencies": {
    "@n8n/node-cli": "*",
    "eslint": "9.32.0",
    "prettier": "3.6.2",
    "release-it": "^19.0.4",
    "typescript": "5.9.2"
  },
  "peerDependencies": {
    "n8n-workflow": "*"
  }
}
```

## 6. tsconfig.json recomendado
```json
{
  "compilerOptions": {
    "strict": true,
    "module": "commonjs",
    "moduleResolution": "node",
    "target": "es2019",
    "lib": ["es2019", "es2020", "es2022.error"],
    "removeComments": true,
    "useUnknownInCatchVariables": false,
    "forceConsistentCasingInFileNames": true,
    "noImplicitAny": true,
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "strictNullChecks": true,
    "preserveConstEnums": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "incremental": true,
    "declaration": true,
    "sourceMap": true,
    "skipLibCheck": true,
    "outDir": "./dist/"
  },
  "include": ["nodes/**/*", "nodes/**/*.json", "package.json"]
}
```

## 7. Requisitos funcionais do node
- Resource: `Character`, `Planet`
- Operations:
  - `Character`: `Get Many`, `Get By ID`
  - `Planet`: `Get Many`
- `Get Many` deve aceitar paginacao (`page`, `limit`) e filtro por `name`.
- Em `Get Many`, retornar por padrao apenas `items`.
- Opcao extra `Return Full Response` (boolean): quando habilitada, retornar objeto completo (`items`, `meta`, `links`).

## 8. Tratamento de erros
- 404: retornar mensagem clara de recurso nao encontrado (ex.: ID invalido).
- Timeout/conexao: expor erro de rede com contexto do endpoint chamado.
- Se resposta vier sem `items` em operacao `Get Many`, retornar erro de formato inesperado.

## 9. Requisitos de qualidade
- `npm run build` sem erros.
- `npm run lint` sem erros.
- README com:
  - descricao do node
  - operacoes suportadas
  - exemplos de uso
  - observacao de que a API e publica

## 10. Plano de implementacao
1. Criar pasta `nodes/DragonballApi/` com `.node.ts`, `.node.json` e `dragonball.svg`.
2. Definir propriedades de `resource` e `operation`.
3. Implementar requisicoes HTTP para os 3 endpoints.
4. Implementar opcao `Return Full Response`.
5. Atualizar `package.json` (bloco `n8n.nodes`) e validar build/lint.
6. Atualizar README com instrucoes de uso.
