import type { Metadata } from "next";
import { SystemDesignerFromUrl } from "@/components/SystemDesignerFromUrl";

export const metadata: Metadata = { title: "Air cleaner · FiberLab" };

export default function SystemPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <h1 className="text-3xl font-bold sm:text-4xl">Size a DIY air cleaner for your room</h1>
      <p className="mt-2 max-w-3xl text-lg text-muted">
        Tell it your room and the build you have in mind. The fan&apos;s pressure curve meets the filters&apos; resistance at one operating point, which
        sets the airflow, the efficiency and the clean air delivered, and so how much outdoor smoke stays in the room.
      </p>
      <div className="mt-6"><SystemDesignerFromUrl /></div>
    </div>
  );
}
