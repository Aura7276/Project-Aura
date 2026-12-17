import { notFound } from "next/navigation";
import Link from "next/link";
import { eligible } from "@/server/auth/session";
export default async function Page() {
  const { client } = await eligible();
  const { data, error } = await client.rpc("aura_is_admin");
  if (error || data !== true) notFound();
  return (
    <>
      <h1>Platform administration</h1>
      <p>
        Your provisioned administrator identity and authenticator have been
        verified.
      </p>
      {process.env.AURA_CONTROL_ENVIRONMENT && (
        <Link href="/admin">Open Control Centre</Link>
      )}
    </>
  );
}
