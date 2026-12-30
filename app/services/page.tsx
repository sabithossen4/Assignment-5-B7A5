import Discovery from "@/components/Discovery";
import { Suspense } from "react";
import Loading from "../loading";
export const metadata = { title: "Services" };
export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Discovery people={false} />
    </Suspense>
  );
}
