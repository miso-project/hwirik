import { PLACES } from "@/lib/sample-data";

export function generateStaticParams() {
  return PLACES.map((place) => ({ placeId: place.id }));
}

export default function PlaceLayout({ children }: LayoutProps<"/places/[placeId]">) {
  return children;
}
