# backend

Java 25, Spring Boot 4.2, Gradle(Groovy DSL), Spring Data JPA, PostgreSQL 18

## 명령

`backend/`에서 실행한다. Windows PowerShell에서는 `.\gradlew.bat`을 쓴다.

- 빌드와 테스트: `./gradlew build`
- 테스트만: `./gradlew test`

테스트는 Testcontainers를 쓰므로 Docker가 켜져 있어야 한다.

## 패키지

- 루트는 `com.hwirik`이고 기능별로 나눈다. 공통 코드는 `global`에 둔다.
- 빈 기능 패키지를 미리 만들지 않는다.

## DB

- 스키마는 Flyway로만 바꾼다. 위치는 `src/main/resources/db/migration`이다.
- `ddl-auto`는 `validate`로 유지한다.
- 테스트 DB는 Testcontainers PostgreSQL만 쓴다. H2는 쓰지 않는다.
- 절대 시각은 `timestamptz`와 `Instant`를 쓴다.
