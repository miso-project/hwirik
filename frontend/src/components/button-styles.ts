/** 여러 화면이 같이 쓰는 버튼 모양. 링크와 버튼 양쪽에 쓴다. */
const wide = "flex h-[58px] items-center justify-center gap-2 rounded-full";

export const primaryButton = `${wide} bg-coal text-[17px] font-extrabold text-white disabled:bg-off disabled:text-off-ink`;
export const secondaryButton = `${wide} bg-sand text-base font-bold text-coal`;
export const roundButton = "flex size-11 flex-none items-center justify-center rounded-full bg-surface text-ink";
