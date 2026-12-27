import type { FieldPlane, Plane } from "./planes.ts";

export type PlaceType = "study-cafe" | "reading-room" | "library" | "book-cafe";

export const PLACE_TYPE_NAMES: Record<PlaceType, string> = {
  "study-cafe": "스터디카페",
  "reading-room": "독서실",
  library: "도서관",
  "book-cafe": "북카페",
};

/** 비행기를 잡을 수 있는 거리(m). 화면 표시에만 쓴다. 들어갈 수 있는지는 Place.open을 따른다. */
export const OPEN_RADIUS = 150;

export type Place = {
  id: string;
  name: string;
  type: PlaceType;
  distance: number;
  /** 지금 비행기를 잡고 남길 수 있는지 */
  open: boolean;
  planeCount: number;
  topic: string;
  /** 비행장에 떠 있는 비행기. 마지막 한 대는 조금 뒤에 날아든다. */
  fieldPlanes: FieldPlane[];
  /** 반경 밖에서 미리 보여 주는 한 대 */
  preview: Plane;
};
