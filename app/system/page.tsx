import type { Metadata } from "next";
import { SystemDesignerFromUrl } from "@/components/SystemDesignerFromUrl";

export const metadata: Metadata = { title: "Air cleaner · FiberLab" };

export default function SystemPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">From material to clean air</h1>
      <p className="mt-2 max-w-3xl text-muted">
        Put the media in a DIY air cleaner. The fan&apos;s pressure–flow curve meets the filters&apos; resistance at one operating point, which sets the
        airflow, the speed through the media, the efficiency, and the clean air delivered to a room.
      </p>
      <div className="mt-6"><SystemDesignerFromUrl /></div>
    </div>
  );
}
