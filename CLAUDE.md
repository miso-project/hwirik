# 휘릭 (hwirik)

종이비행기를 날리는 서비스. 장소에 비행기를 남기는 것이 기본이고, 비행기가 실시간으로 날아드는 느낌을 섞는다. 2인 사이드 프로젝트다.

세부 기능은 아직 미확정이다. 추측해서 구현하지 말고 먼저 묻는다.

## 구조

모노레포이며 Git은 루트에 하나만 둔다. `backend/`, `frontend/` 안에서 `git init`을 하지 않는다.

- `backend/`: Spring Boot. 이 안에서 독립적으로 빌드한다. 규칙은 `backend/CLAUDE.md`를 따른다.
- `frontend/`: 프레임워크 미정. 자리만 잡아 둔 상태다.
- `compose.yaml`: 로컬 DB. 접속 정보는 루트 `.env`에서 읽는다.
- `scripts/verify.mjs`: Stop hook. 커밋되지 않은 변경이 있는 영역만 검사한다.
- `mise.toml`: Java, Node 버전

실행 방법은 `README.md`에 있다. 실행 방법이 바뀌면 macOS와 Windows 명령을 함께 고친다.

## 공통 규칙

- 다음은 합의 없이 추가하지 않는다: 새 라이브러리, 인증·Spring Security, Redis, WebSocket, PostGIS·위치 컬럼, 프론트엔드 프레임워크·Tauri, 모노레포 도구, CI·배포 설정.
- 스크립트는 macOS와 Windows에서 모두 동작해야 한다.
- 로컬 DB는 호스트 포트 5433을 쓴다. 5432는 다른 로컬 프로젝트(`subscription-manager`)가 쓰며, 그 컨테이너와 볼륨은 건드리지 않는다.
- 비밀번호, 키, `.env`는 커밋하지 않는다. `.env.example`에는 예시 값만 둔다.
