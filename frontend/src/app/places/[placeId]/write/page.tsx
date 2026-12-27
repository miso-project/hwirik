import { Suspense } from "react";
import { Screen } from "@/components/screen";
import { getOpenPlace } from "../place";
import { WriteScreen } from "./write-screen";

type Props = PageProps<"/places/[placeId]/write">;

export default function WritePage({ params }: Props) {
  return (
    <Suspense fallback={<Screen>{null}</Screen>}>
      <WriteContent params={params} />
    </Suspense>
  );
}

async function WriteContent({ params }: Pick<Props, "params">) {
  return <WriteScreen place={await getOpenPlace(params)} />;
}
