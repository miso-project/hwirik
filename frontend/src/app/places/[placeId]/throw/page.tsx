import { Suspense } from "react";
import { Screen } from "@/components/screen";
import { getOpenPlace } from "../place";
import { ThrowScreen } from "./throw-screen";

type Props = PageProps<"/places/[placeId]/throw">;

export default function ThrowPage({ params }: Props) {
  return (
    <Suspense fallback={<Screen place="study-cafe" sky>{null}</Screen>}>
      <ThrowContent params={params} />
    </Suspense>
  );
}

async function ThrowContent({ params }: Pick<Props, "params">) {
  return <ThrowScreen place={await getOpenPlace(params)} />;
}
