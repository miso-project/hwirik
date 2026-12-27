import { Suspense } from "react";
import { Screen } from "@/components/screen";
import { FieldScreen } from "./field-screen";
import { getPlace } from "./place";
import { PreviewScreen } from "./preview-screen";

type Props = PageProps<"/places/[placeId]">;

export default function PlacePage({ params }: Props) {
  return (
    <Suspense fallback={<Screen>{null}</Screen>}>
      <PlaceContent params={params} />
    </Suspense>
  );
}

async function PlaceContent({ params }: Pick<Props, "params">) {
  const place = await getPlace(params);
  return place.open ? <FieldScreen place={place} /> : <PreviewScreen place={place} />;
}
