import { actor } from "@/server/auth/session";
import { IdentityForm } from "@/features/auth/register-form";
import { todayUtc } from "@/features/auth/validation";
export default async function Page() {
  const { user } = await actor();
  return (
    <>
      <h1>Confirm your details</h1>
      <p className="identity-lede">
        Check these before you continue. Your date of birth stays private.
      </p>
      <IdentityForm
        today={todayUtc()}
        initial={{
          name: String(user.user_metadata.name ?? ""),
          mobile: String(user.user_metadata.mobile ?? ""),
          country: String(user.user_metadata.country ?? ""),
          dateOfBirth: String(user.user_metadata.date_of_birth ?? ""),
        }}
      />
    </>
  );
}
