import { notFound, redirect } from "next/navigation";
import type { Place } from "@/lib/places";
import { findPlace } from "@/lib/sample-data";

type Params = Promise<{ placeId: string }>;

export async function getPlace(params: Params): Promise<Place> {
  const { placeId } = await params;
  return findPlace(placeId) ?? notFound();
}

/** 반경 밖이면 미리보기로 돌려보낸다. */
export async function getOpenPlace(params: Params): Promise<Place> {
  const place = await getPlace(params);
  if (!place.open) redirect(`/places/${place.id}`);
  return place;
}
