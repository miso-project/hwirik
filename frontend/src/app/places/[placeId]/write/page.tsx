import { Suspense } from "react";
import { MemberOnly } from "@/components/member-only";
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
  const place = await getOpenPlace(params);
  return (
    <MemberOnly>
      <WriteScreen place={place} />
    </MemberOnly>
  );
}
