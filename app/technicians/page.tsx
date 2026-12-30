import Discovery from "@/components/Discovery";
import { Suspense } from "react";
import Loading from "../loading";
export const metadata = { title: "Technicians" };
export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Discovery people={true} />
    </Suspense>
  );
}
