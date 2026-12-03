import PublicDetailRoute from "@/components/sections/public/PublicDetailRoute";

export default function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <PublicDetailRoute kind="berita" params={params} />;
}
