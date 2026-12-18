import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import * as api from "@/api";
import ConceptMap from "@/components/concept-map/ConceptMap";
import { PageLayout } from "@/components/ui";

export default function ConceptMapPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const location = useLocation();
  const stateTopic = (location.state as { topic?: string } | null)?.topic;
  const [topic, setTopic] = useState(stateTopic ?? "");
  const [loading, setLoading] = useState(!stateTopic);

  useEffect(() => {
    if (!topicId || stateTopic) return;
    let cancelled = false;
    api
      .fetchPageWithBlocks(topicId)
      .then((data) => {
        if (!cancelled) setTopic(data.page.title);
      })
      .catch(() => {
        if (!cancelled) setTopic("Mappa concettuale");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [topicId, stateTopic]);

  if (!topicId) return null;

  return (
    <PageLayout>
      <div className="mb-2">
        <h1 className="block w-full font-sans text-[2.75rem] font-bold leading-[1.15] tracking-[-0.03em] text-ink max-md:text-[2rem]">
          {topic || "Mappa concettuale"}
        </h1>
      </div>
      {loading ? (
        <div className="py-16 text-center text-[0.9rem] text-faint">
          Caricamento…
        </div>
      ) : (
        <ConceptMap topicId={topicId} topic={topic} />
      )}
    </PageLayout>
  );
}
