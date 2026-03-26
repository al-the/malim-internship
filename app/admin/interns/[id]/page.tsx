// Redirect to interns list — detail is handled by Drawer
import { redirect } from "next/navigation";
export default function InternDetailPage() {
  redirect("/admin/interns");
}
