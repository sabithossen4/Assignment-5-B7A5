import Profile from "@/components/Profile";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ service?: string }>;
}) {
  return (
    <Profile id={(await params).id} selected={(await searchParams).service} />
  );
}
