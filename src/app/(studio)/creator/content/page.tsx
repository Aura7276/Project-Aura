import { studioContext } from "@/server/studio/service";
import { ContentStudio } from "@/features/content-studio/studio";
import { draftFromReview } from "@/features/pilot/draft-actions";
import {
  saveContent,
  versions,
  saveResource,
} from "@/features/content-studio/actions";
export const metadata = { title: "Content Studio" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    view?: string;
    review?: string;
    draft?: string;
    notice?: string;
  }>;
}) {
  const { workspaceId, client } = await studioContext();
  const sp = await searchParams;
  const [library, inbox, resources] = await Promise.all([
    client.rpc("aura_content_read", { p_workspace: workspaceId }),
    client.rpc("aura_studio_ideas", { p_workspace: workspaceId, p_limit: 100 }),
    client.rpc("aura_content_resources", { p_workspace: workspaceId }),
  ]);
  return (
    <>
      {sp.notice === "failed" && (
        <p role="alert">Could not open the draft. Please retry.</p>
      )}
      {sp.review && (
        <section className="st-card">
          <h2>Make this idea your own.</h2>
          <p>
            Open a private Reel draft with your source review attached. Add your
            hook, script, shot list and caption.
          </p>
          <form action={draftFromReview}>
            <input type="hidden" name="review" value={sp.review} />
            <button className="st-btn primary">Open editable draft</button>
          </form>
        </section>
      )}
      <ContentStudio
        initialEditingId={sp.draft}
        initial={library.data || []}
        initialResources={resources.data || []}
        resourceAction={saveResource}
        ideas={inbox.data?.items || []}
        offline={!!library.error}
        initialView={
          (await searchParams).view === "calendar" ? "Calendar" : "Library"
        }
        saveAction={saveContent}
        historyAction={versions}
      />
    </>
  );
}
