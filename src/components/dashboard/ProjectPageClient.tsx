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

      <CostOverTimeChart projectId={projectId} />

      {showModal && (
        <CsvImportModal
          projectId={projectId}
          onClose={() => setShowModal(false)}
          onDone={() => {
            setShowModal(false);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
