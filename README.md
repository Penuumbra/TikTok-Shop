# Quaraci TikTok Shop Partner App

Base minima para iniciar a integracao de parceiro/app com TikTok Shop.

## Objetivo

Receber o redirecionamento de autorizacao do TikTok Shop, capturar `code`, `state` e dados relacionados, e preparar a troca segura por tokens no backend.

## URL de redirecionamento

Use este formato no Partner Center:

```text
https://SEU-DOMINIO/api/tiktok/oauth/callback
```

Exemplo recomendado para producao:

```text
https://api.quaraci.app/api/tiktok/oauth/callback
```

So use esse exemplo se o dominio estiver sob seu controle e apontando para este backend. Para revisao e operacao real, prefira URL HTTPS estavel, nao tunnel temporario.

## Rotas

- `GET /health`: checagem simples.
- `GET /api/tiktok/oauth/start`: gera um `state` local de exemplo e informa a proxima etapa.
- `GET /api/tiktok/oauth/callback`: recebe o retorno do TikTok.

## Variaveis de ambiente

Copie `.env.example` para `.env` quando for rodar/deployar.

```text
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=
TIKTOK_REDIRECT_URI=https://SEU-DOMINIO/api/tiktok/oauth/callback
TIKTOK_TARGET_IDC=alisg
PORT=8787
NODE_ENV=development
```

## Rodar localmente

```powershell
npm start
```

Localmente, a URL sera:

```text
http://localhost:8787/api/tiktok/oauth/callback
```

Para o TikTok Partner Center, use HTTPS publico.

## Deploy no Render

1. Crie um novo Web Service no Render.
2. Conecte o repositorio Git deste projeto.
3. Use:

```text
Build Command: npm install
Start Command: npm start
Health Check Path: /health
```

4. Configure as variaveis:

```text
NODE_ENV=production
TIKTOK_TARGET_IDC=alisg
TIKTOK_REDIRECT_URI=https://SEU-SERVICO.onrender.com/api/tiktok/oauth/callback
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=
```

5. Depois do deploy, teste:

```text
https://SEU-SERVICO.onrender.com/health
```

6. Use esta Redirect URL no TikTok Partner Center:

```text
https://SEU-SERVICO.onrender.com/api/tiktok/oauth/callback
```

## Regra de seguranca

Nunca coloque `client_secret`, access token ou refresh token no frontend. A troca de token e o armazenamento devem ficar no backend.
