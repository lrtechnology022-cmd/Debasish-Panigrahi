import type { Metadata } from "next";
import AdminApp from "@/components/admin/AdminApp";
import Login from "@/components/admin/Login";
import { getCred, isAdmin } from "@/lib/auth";
import { getContent } from "@/lib/db";
import { TEXTS } from "@/lib/texts";
import "./admin.css";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) {
    const setup = !(await getCred());
    return <Login setup={setup} needCode={setup && !!process.env.ADMIN_SETUP_CODE} />;
  }
  return <AdminApp initial={await getContent()} texts={TEXTS} />;
}
