# backend

Java 25, Spring Boot 4.2, Gradle(Groovy DSL), Spring Data JPA, PostgreSQL 18

## 명령

`backend/`에서 실행한다. Windows PowerShell에서는 `.\gradlew.bat`을 쓴다.

- 빌드와 테스트: `./gradlew build`
- 테스트만: `./gradlew test`
- 실행: `./gradlew bootRun --args='--spring.profiles.active=local'` (로컬 DB 필요)

테스트는 Testcontainers를 쓰므로 Docker가 켜져 있어야 한다. DB가 필요한 테스트는 `@ActiveProfiles("test")`와 `@Import(TestcontainersConfiguration.class)`를 붙인다.

## 패키지

- 루트는 `com.hwirik`이고 기능별로 나눈다. 공통 코드는 `global`에 둔다.
- 빈 기능 패키지를 미리 만들지 않는다.

## 예외 응답

- 모든 오류는 `ProblemDetail`로 응답한다. 처리는 `global/error/GlobalExceptionHandler`에 모은다.
- 검증 실패는 `errors: [{field, message}]`를 포함한다.
- 내부 예외 메시지와 스택 트레이스를 응답에 넣지 않는다. `ResponseStatusException`의 reason은 응답에 그대로 나간다.

## DB

- 스키마는 Flyway로만 바꾼다. 위치는 `src/main/resources/db/migration`이다.
- 테이블과 컬럼에는 한글 코멘트를 단다(`COMMENT ON`).
- `ddl-auto`는 `validate`로 유지한다.
- 테스트 DB는 Testcontainers PostgreSQL만 쓴다. H2는 쓰지 않는다.
- 절대 시각은 `timestamptz`와 `Instant`를 쓴다.
