const baseUrl = process.env.SMOKE_BASE_URL || "http://localhost:8787";

const response = await fetch(`${baseUrl}/health`);
if (!response.ok) {
  throw new Error(`Healthcheck failed: ${response.status}`);
}

const data = await response.json();
if (!data.ok) {
  throw new Error("Healthcheck returned ok=false");
}

console.log(`Smoke test passed for ${baseUrl}`);

