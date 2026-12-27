import { Suspense } from "react";
import { Screen } from "@/components/screen";
import { getOpenPlace } from "../place";
import { TodayScreen } from "./today-screen";

type Props = PageProps<"/places/[placeId]/today">;

export default function TodayPage({ params }: Props) {
  return (
    <Suspense fallback={<Screen>{null}</Screen>}>
      <TodayContent params={params} />
    </Suspense>
  );
}

async function TodayContent({ params }: Pick<Props, "params">) {
  return <TodayScreen place={await getOpenPlace(params)} />;
}
