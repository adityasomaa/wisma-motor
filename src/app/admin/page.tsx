import type { Metadata } from "next";
import { AdminBoard } from "@/components/admin/admin-board";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Admin (Demo)",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminPage() {
  return (
    <Container className="py-12 md:py-16">
      <AdminBoard />
    </Container>
  );
}
