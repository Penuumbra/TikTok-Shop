import crypto from "node:crypto";
import http from "node:http";
import { URL } from "node:url";

const port = Number(process.env.PORT || 8787);

function json(res, status, body) {
  const payload = JSON.stringify(body, null, 2);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  res.end(payload);
}

function html(res, status, body) {
  res.writeHead(status, {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store",
  });
  res.end(body);
}

function getEnv(name) {
  return process.env[name] || "";
}

async function exchangeToken({ merchantId }) {
  const clientKey = getEnv("TIKTOK_CLIENT_KEY");
  const clientSecret = getEnv("TIKTOK_CLIENT_SECRET");
  const targetIdc = getEnv("TIKTOK_TARGET_IDC") || "alisg";

  if (!clientKey || !clientSecret || !merchantId) {
    return {
      skipped: true,
      reason: "Missing TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET or merchant_id.",
    };
  }

  const form = new URLSearchParams();
  form.set("client_key", clientKey);
  form.set("client_secret", clientSecret);
  form.set("grant_type", "access_token");
  form.set("merchant_id", merchantId);

  const response = await fetch("https://open.tiktokapis.com/merchant/oauth/token/", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "x-tt-target-idc": targetIdc,
    },
    body: form,
  });

  const data = await response.json().catch(() => ({}));
  return {
    skipped: false,
    ok: response.ok,
    status: response.status,
    data,
  };
}

const server = http.createServer(async (req, res) => {
  try {
    const baseUrl = `http://${req.headers.host || "localhost"}`;
    const url = new URL(req.url || "/", baseUrl);

    if (url.pathname === "/") {
      json(res, 200, {
        ok: true,
        service: "quaraci-tiktok-shop-app",
        routes: ["/health", "/api/tiktok/oauth/start", "/api/tiktok/oauth/callback"],
      });
      return;
    }

    if (url.pathname === "/health") {
      json(res, 200, {
        ok: true,
        service: "quaraci-tiktok-shop-app",
        now: new Date().toISOString(),
      });
      return;
    }

    if (url.pathname === "/api/tiktok/oauth/start") {
      const state = crypto.randomBytes(24).toString("base64url");
      json(res, 200, {
        next: "Use this state when building the TikTok authorization URL.",
        state,
        redirect_uri: getEnv("TIKTOK_REDIRECT_URI"),
      });
      return;
    }

    if (url.pathname === "/api/tiktok/oauth/callback") {
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const merchantId =
        url.searchParams.get("merchant_id") ||
        url.searchParams.get("merchantId") ||
        url.searchParams.get("shop_id") ||
        url.searchParams.get("seller_id");
      const error = url.searchParams.get("error");
      const errorDescription = url.searchParams.get("error_description");

      if (error) {
        json(res, 400, {
          ok: false,
          error,
          error_description: errorDescription,
        });
        return;
      }

      if (!code && !merchantId) {
        json(res, 400, {
          ok: false,
          message: "Callback received, but no code or merchant identifier was present.",
          received_query: Object.fromEntries(url.searchParams.entries()),
        });
        return;
      }

      const tokenResult = await exchangeToken({ merchantId });

      html(
        res,
        200,
        `<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Quaraci TikTok Shop</title>
<body style="font-family: system-ui, sans-serif; padding: 32px; max-width: 720px;">
  <h1>Autorizacao recebida</h1>
  <p>O TikTok redirecionou para o backend do Quaraci com sucesso.</p>
  <p>Estado: <code>${state || "nao informado"}</code></p>
  <p>Merchant: <code>${merchantId || "nao informado"}</code></p>
  <p>Troca de token: <code>${tokenResult.skipped ? "pendente de credenciais/dados" : tokenResult.ok ? "executada" : "falhou"}</code></p>
  <p>Voce ja pode fechar esta aba.</p>
</body>
</html>`,
      );
      return;
    }

    json(res, 404, {
      ok: false,
      message: "Route not found.",
    });
  } catch (error) {
    json(res, 500, {
      ok: false,
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

server.listen(port, () => {
  console.log(`Quaraci TikTok Shop app listening on http://localhost:${port}`);
});
