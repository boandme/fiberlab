import type { Metadata } from "next";
import { MediaDesigner } from "@/components/MediaDesigner";

export const metadata: Metadata = { title: "Media designer · FiberLab" };

export default function MediaPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <h1 className="text-3xl font-bold sm:text-4xl">Design the filter material</h1>
      <p className="mt-2 max-w-3xl text-lg text-muted">
        Choose fibre diameter, packing density and thickness for up to three layers. Single-fibre filtration theory gives the capture
        efficiency for every particle size from 10 nm to 10 µm, and the Kuwabara cell model gives the resistance to airflow.
      </p>
      <div className="mt-6"><MediaDesigner /></div>
    </div>
  );
}
