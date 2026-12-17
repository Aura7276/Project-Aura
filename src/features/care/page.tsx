import Link from "next/link";
import { accountAction } from "./actions";
import { Centre } from "./centre";
export async function AccountPage({ support = false }: { support?: boolean }) {
  const data = await accountAction("read", {});
  if (!data || !("choices" in data))
    return (
      <main className="shell py-12">
        <h1>Temporarily unavailable</h1>
        <p role="alert">We couldn’t load your settings. Try again later.</p>
        <Link href="/support">Help Centre</Link>
      </main>
    );
  return <Centre initial={data} support={support} />;
}
