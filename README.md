# 휘릭

종이비행기를 날리는 서비스

- `backend/`: Java 25, Spring Boot 4.2, PostgreSQL 18
- `frontend/`: Next.js 16(App Router), TypeScript, Tailwind CSS 4

## 필요한 도구

| 도구 | 용도 |
| --- | --- |
| JDK 25 | 백엔드 빌드와 실행 |
| Docker (Compose 포함) | 로컬 DB, 테스트용 DB |
| Node 24 | 프론트엔드, Claude Code Stop hook (`scripts/verify.mjs`) |

[mise](https://mise.jdx.dev)를 쓰면 레포 루트에서 `mise install`로 JDK와 Node를 한 번에 설치할 수 있다. 쓰지 않으면 직접 설치하고, `java -version`이 25로 나오는지 확인한다.

## 처음 실행하기

Docker를 켜고 레포 루트에서 시작한다.

### 1. `.env` 만들기

macOS

```bash
cp .env.example .env
```

Windows (PowerShell)

```powershell
Copy-Item .env.example .env
```

`DB_PASSWORD`를 원하는 값으로 바꾼다. `$`, `#`, `\`, 따옴표는 Compose와 Spring Boot가 다르게 해석할 수 있으므로 쓰지 않는다.

`KAKAO_CLIENT_ID`, `KAKAO_CLIENT_SECRET`은 카카오 개발자 사이트의 REST API 키와 클라이언트 시크릿이다. 리다이렉트 URI로 `http://localhost:3000/api/login/oauth2/code/kakao`를 등록한다. `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET`은 네이버 개발자 센터의 값이고, Callback URL은 `http://localhost:3000/api/login/oauth2/code/naver`다. 로그인하려면 백엔드 주소가 아니라 <http://localhost:3000>으로 접속한다.

### 2. DB 실행 (macOS, Windows 공통)

```bash
docker compose up -d --wait
```

### 3. 백엔드 실행

macOS

```bash
cd backend
./gradlew bootRun --args='--spring.profiles.active=local'
```

Windows (PowerShell)

```powershell
cd backend
.\gradlew.bat bootRun --args='--spring.profiles.active=local'
```

<http://localhost:8080/actuator/health>에서 `"status":"UP"`이 나오면 성공이다. `Ctrl+C`로 종료한다.

IDE에서 실행할 때는 `HwirikApplication`의 활성 프로필을 `local`로 지정한다. 작업 디렉터리는 레포 루트나 `backend/`여야 `.env`를 찾는다.

`Could not resolve placeholder`가 나오면 `.env`에 그 이름의 값이 없는 것이다.

### 4. 프론트엔드 실행 (macOS, Windows 공통)

새 터미널을 열고 레포 루트에서 실행한다.

```bash
cd frontend
npm ci
npm run dev
```

<http://localhost:3000>에서 화면을 본다. `/api/...` 요청은 개발 서버가 `http://localhost:8080`으로 넘긴다.

## 테스트

### 백엔드

Docker가 켜져 있어야 한다. 테스트는 별도의 임시 DB를 쓰므로 로컬 DB와 `.env`는 필요 없다.

macOS

```bash
cd backend
./gradlew build
```

Windows (PowerShell)

```powershell
cd backend
.\gradlew.bat build
```

### 프론트엔드 (macOS, Windows 공통)

```bash
cd frontend
npm run lint
npm test
npm run build
```

## 로컬 DB

레포 루트에서 실행한다.

| 명령 | 동작 |
| --- | --- |
| `docker compose ps` | 상태 확인 |
| `docker compose down` | 중지 (데이터 유지) |
| `docker compose down -v` | 중지하고 **데이터까지 삭제** |

기본 호스트 포트는 5433이다. 이미 쓰고 있다면 `.env`의 `DB_PORT`를 바꾼다.

### `.env`를 읽는 방식

- **Compose**: `compose.yaml`과 같은 폴더의 `.env`를 자동으로 읽는다. 필수 값이 없으면 실행되지 않는다.
- **Spring Boot**: `.env`를 자동으로 읽지 않는다. `local` 프로필에서만 `application-local.yml`의 `spring.config.import`로 읽는다.
- 둘 다 같은 이름의 OS 환경 변수가 있으면 그 값이 우선한다.

`DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`는 DB 볼륨을 처음 만들 때만 적용된다. 나중에 바꾸려면 DB에서 직접 변경하거나, 데이터를 지워도 될 때 `docker compose down -v`로 초기화한다.

## Claude Code Stop hook

Claude Code가 작업을 마칠 때 `scripts/verify.mjs`가 실행되어, 커밋되지 않은 변경이 있는 영역만 검사한다. 문서만 바꿨으면 건너뛴다. 직접 실행할 수도 있다.

```bash
node scripts/verify.mjs
```
