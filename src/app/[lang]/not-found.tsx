import Link from "next/link";
import { getDict } from "@/lib/i18n";

export default function NotFound() {
  const t = getDict("fr").notFound;
  return (
    <div className="wrap band">
      <h1 className="h1">{t.title}</h1>
      <p className="mt-3 text-steel">{t.text}</p>
      <Link href="/fr/models" className="btn btn-red mt-6">{t.cta}</Link>
    </div>
  );
}
