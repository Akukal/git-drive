import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "GitDrive – My Drive",
};

export default function MyDriveLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
