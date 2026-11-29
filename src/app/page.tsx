import Dashboard from "@/components/dashboard";
import { getWorkspace } from "@/lib/data";
export const dynamic = "force-dynamic";
export default async function HomePage() {
  const workspace = await getWorkspace();
  return <Dashboard initial={workspace}/>;
}
