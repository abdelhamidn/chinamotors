import { NextResponse, type NextRequest } from "next/server";

const LANGS = ["fr", "en", "ar"];

/** Only "/" goes through here: send the visitor to their language, French by default. */
export function proxy(request: NextRequest) {
  const saved = request.cookies.get("lang")?.value;
  const wanted = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((part) => part.trim().slice(0, 2).toLowerCase());
  const lang =
    (saved && LANGS.includes(saved) && saved) || wanted.find((l) => LANGS.includes(l)) || "fr";
  return NextResponse.redirect(new URL(`/${lang}`, request.url));
}

export const config = { matcher: "/" };
