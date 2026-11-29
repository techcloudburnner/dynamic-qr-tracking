import { getClientReport } from "@/lib/data";
import { notFound } from "next/navigation";
import LiveReport from "@/components/live-report";
export const dynamic = "force-dynamic";
export default async function SharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const report = await getClientReport(token);
  if (!report) notFound();
  return <LiveReport initial={report} token={token} />;
}
