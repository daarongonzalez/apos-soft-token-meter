"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CsvImportModal } from "@/components/csv-import/CsvImportModal";
import { CostOverTimeChart } from "@/components/dashboard/CostOverTimeChart";

interface Props {
  projectId: string;
}

export function ProjectPageClient({ projectId }: Props) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  /** Remount chart after import so client-side fetch runs again (router.refresh() only updates RSC). */
  const [costChartKey, setCostChartKey] = useState(0);

  return (
    <>
      <div className="flex items-center gap-3">
        <button
          onClick={() => setShowModal(true)}
          className="rounded-[var(--radius-md)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Import data
        </button>
      </div>

      <CostOverTimeChart key={costChartKey} projectId={projectId} />

      {showModal && (
        <CsvImportModal
          projectId={projectId}
          onClose={() => setShowModal(false)}
          onImportComplete={() => setCostChartKey((k) => k + 1)}
          onDone={() => {
            setShowModal(false);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
