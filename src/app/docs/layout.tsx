import type { Metadata } from "next";
import { DocsShell } from "@/components/docs/docs-shell";

export const metadata: Metadata = {
  title: {
    default: "Documentation — Wamic CRM by AmicGen",
    template: "%s | Wamic Docs",
  },
  description:
    "Step-by-step setup guides, WhatsApp Business Cloud API integration, troubleshooting, and REST API reference for Wamic CRM.",
};

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return <DocsShell>{children}</DocsShell>;
}
