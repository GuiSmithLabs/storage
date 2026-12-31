import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// Produção: export 100% estático (sem servidor Node; o build falha se alguma página precisar dele).
// Desenvolvimento: rewrites encaminham /api para a API, imitando o proxy de produção
// (que remove o prefixo /api antes de repassar a requisição).
export default function nextConfig(phase: string): NextConfig {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    const apiTarget = process.env.API_PROXY_TARGET ?? "http://localhost:3021";
    return {
      trailingSlash: true,
      // O proxy de desenvolvimento corta o corpo em 10 MB: os envios vão até o teto da API
      experimental: { proxyClientMaxBodySize: "1025mb" },
      async rewrites() {
        return [{ source: "/api/:path*", destination: `${apiTarget}/:path*` }];
      },
    };
  }

  return {
    output: "export",
    trailingSlash: true,
  };
}
