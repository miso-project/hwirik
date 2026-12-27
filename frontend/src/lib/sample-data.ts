/**
 * 시안의 예시 값. 백엔드 API가 생기면 이 파일을 지우고 lib/api.ts로 바꾼다.
 */
import type { Place } from "./places.ts";
import type { PaperColor, Plane, RankedPlane } from "./planes.ts";

function reactions(like: number, heart = 0, glad = 0, sad = 0, wow = 0) {
  return { like, heart, glad, sad, wow };
}

const PLANES: Plane[] = [
  {
    id: "sky",
    color: "sky",
    content: { text: "오늘도 자리 지킨 사람들 전부 대단해요. 조금만 더 하고 같이 집에 가요." },
    openedCount: 12,
    timeLeft: "18시간",
    reactions: reactions(7, 3, 2, 0, 1),
  },
  {
    id: "pink",
    color: "pink",
    content: { text: "창가 자리 콘센트 됩니다. 다들 오늘 목표한 데까지만 하고 가요." },
    openedCount: 20,
    timeLeft: "9시간",
    reactions: reactions(12, 2, 4),
  },
  {
    id: "olive",
    color: "olive",
    content: {
      label: "손으로 쓴 글: 힘내!",
      drawing:
        "M50 52L68 51M34 68L60 66L86 67M60 77a15 15 0 1 0 0 30a15 15 0 1 0 0-30M106 46L105 82L107 118" +
        "M48 130L47 166L100 167L102 130L48 130M132 66L131 118L158 114M172 56L171 142M171 98L190 97" +
        "M191 50L192 150M220 52L217 126M216 146L217 147M262 75a25 25 0 1 0 0 50a25 25 0 1 0 0-50" +
        "M254 92L254 98M270 92L270 98M273.3 105.1a12 12 0 0 1-22.6 0" +
        "M40 192L70 186L100 194L130 187L160 194L190 187L222 192",
    },
    openedCount: 5,
    timeLeft: "22시간",
    reactions: reactions(6, 4, 1),
  },
  {
    id: "butter",
    color: "butter",
    content: {
      text: "시험이 사흘 남았는데 아직 절반도 못 봤어요. 그래도 오늘 이 자리에 온 것만으로 반은 했다고 믿어 볼래요. 옆자리 분도, 뒷자리 분도 끝까지 같이 버텨요. 우리 꼭 웃으며 나가요",
    },
    openedCount: 8,
    timeLeft: "21시간",
    reactions: reactions(4, 5, 0, 1),
  },
];

function ranked(
  id: string,
  color: PaperColor,
  text: string,
  likes: number,
  extra: Omit<RankedPlane, "plane"> = {},
): RankedPlane {
  const plane = { id, color, content: { text }, openedCount: likes * 2, timeLeft: "6일", reactions: reactions(likes) };
  return { plane, ...extra };
}

export const TODAY_PLANES: RankedPlane[] = [
  ranked("today-1", "sky", "창가 자리 콘센트 됩니다. 다들 오늘 목표한 데까지만 하고 가요.", 12),
  ranked("today-2", "butter", "오늘도 자리 지킨 사람들 전부 대단해요. 조금만 더 하고 같이 집에 가요.", 7),
  ranked("today-3", "olive", "수학 한 단원 끝냈어요. 남은 분들도 하나씩만 끝내면 됩니다.", 5, { mine: true }),
  ranked("today-4", "pink", "정수기 옆 사탕 바구니 누가 채워 두셨네요. 고맙습니다.", 4),
  ranked("today-5", "butter", "오늘은 여기까지. 다들 조심히 들어가요.", 3),
];

export const WEEK_PLANES: RankedPlane[] = [
  ranked("week-1", "pink", "비 오는 날엔 창가 자리가 최고예요. 빗소리 들으면서 하면 잘 돼요.", 21, { tag: "월요일" }),
  { ...TODAY_PLANES[0], tag: "오늘" },
  ranked("week-3", "olive", "두 시간만 하려고 왔는데 다섯 시간 했어요. 저 좀 칭찬해 주세요.", 11, { tag: "일요일" }),
  ranked("week-4", "butter", "어제 비행기로 응원해 준 분, 덕분에 발표 잘 끝냈어요.", 9, { tag: "월요일" }),
];

const PREVIEW = ranked("preview", "olive", "3층 창가 자리는 오후 햇빛이 좋아요. 졸리면 자리를 옮겨 보세요.", 18).plane;

const LIBRARY_FIELD: Place["fieldPlanes"] = [
  { planeId: "olive", color: "olive", pattern: "plain" },
  { planeId: "sky", color: "sky", pattern: "dots" },
  { planeId: "pink", color: "pink", pattern: "stripes" },
  { planeId: "butter", color: "butter", pattern: "plain" },
  { planeId: "olive", color: "olive", pattern: "stripes" },
  { planeId: "sky", color: "sky", pattern: "plain" },
];

export const PLACES: Place[] = [
  {
    id: "hanbit",
    name: "한빛 스터디카페",
    type: "study-cafe",
    distance: 40,
    open: true,
    planeCount: 23,
    topic: "시험 기간 한마디",
    fieldPlanes: [
      { planeId: "sky", color: "sky", pattern: "plain" },
      { planeId: "butter", color: "butter", pattern: "plain" },
      { planeId: "olive", color: "olive", pattern: "dots" },
      { planeId: "pink", color: "pink", pattern: "plain" },
      { planeId: "sky", color: "sky", pattern: "stripes" },
      { planeId: "butter", color: "butter", pattern: "plain" },
    ],
    preview: PREVIEW,
  },
  {
    id: "saebom",
    name: "새봄 독서실",
    type: "reading-room",
    distance: 120,
    open: true,
    planeCount: 14,
    topic: "오늘 목표 한 줄",
    fieldPlanes: [
      { planeId: "butter", color: "butter", pattern: "stripes" },
      { planeId: "pink", color: "pink", pattern: "plain" },
      { planeId: "sky", color: "sky", pattern: "plain" },
      { planeId: "olive", color: "olive", pattern: "plain" },
      { planeId: "pink", color: "pink", pattern: "dots" },
      { planeId: "butter", color: "butter", pattern: "plain" },
    ],
    preview: PREVIEW,
  },
  {
    id: "jungang",
    name: "중앙도서관 열람실",
    type: "library",
    distance: 380,
    open: false,
    planeCount: 31,
    topic: "요즘 읽는 책",
    fieldPlanes: LIBRARY_FIELD,
    preview: PREVIEW,
  },
  {
    id: "bomnal",
    name: "봄날 북카페",
    type: "book-cafe",
    distance: 650,
    open: false,
    planeCount: 9,
    topic: "요즘 읽는 책",
    fieldPlanes: LIBRARY_FIELD,
    preview: PREVIEW,
  },
];

const ALL_PLANES = [...PLANES, ...[...TODAY_PLANES, ...WEEK_PLANES].map((r) => r.plane)];

export function findPlace(id: string): Place | undefined {
  return PLACES.find((place) => place.id === id);
}

export function findPlane(id: string): Plane | undefined {
  return ALL_PLANES.find((plane) => plane.id === id);
}

/** 다음에 펼칠 비행기. 비행장 비행기를 돌아가며 보여 준다. */
export function nextPlaneId(id: string): string {
  return PLANES[(PLANES.findIndex((plane) => plane.id === id) + 1) % PLANES.length].id;
}

export const PLANE_IDS = [...new Set(ALL_PLANES.map((plane) => plane.id))];
