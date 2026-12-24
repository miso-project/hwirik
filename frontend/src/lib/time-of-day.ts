/**
 * 첫 화면을 그리기 전에 <html data-time>을 정한다. 서버는 사용자의 시각을 모르므로 브라우저에서 실행한다.
 * 낮 06~17시, 노을 17~20시, 밤 20~06시
 */
export const TIME_OF_DAY_SCRIPT = `{
  const hour = new Date().getHours();
  document.documentElement.dataset.time =
    hour >= 6 && hour < 17 ? "day" : hour >= 17 && hour < 20 ? "sunset" : "night";
}`;
