import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_FILE = /\.(.*)$/;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Laisse passer les fichiers publics et l'API
  if (PUBLIC_FILE.test(pathname) || pathname.startsWith("/api")) return;

  // Si on est déjà sur /fr ou /ar, ne fais rien
  if (pathname.startsWith("/fr") || pathname.startsWith("/ar")) return;

  // Sinon, redirige vers /fr + le chemin demandé
  const url = request.nextUrl.clone();
  url.pathname = `/fr${pathname}`;
  return NextResponse.redirect(url);
}

// Applique le middleware à toutes les routes sauf _next, fichiers statiques, favicon, etc.
export const config = {
  matcher: ["/((?!_next|favicon.ico|.*\\..*).*)"],
};

