import { ComingSoon } from "@/components/dashboard/coming-soon";
import { navByRole } from "@/components/dashboard/nav";

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const href = "/dashboard/guru/" + slug.join("/");
  const item = navByRole.TEACHER.find((n) => n.href === href);
  return <ComingSoon title={item?.label ?? "Halaman"} home="/dashboard/guru" />;
}
