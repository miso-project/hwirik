package com.hwirik.auth;

import java.io.IOException;
import java.net.CookieManager;
import java.net.HttpCookie;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.charset.StandardCharsets;
import java.util.List;

import com.hwirik.TestcontainersConfiguration;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.web.util.UriComponentsBuilder;

import static org.assertj.core.api.Assertions.assertThat;

/** 가짜 카카오·네이버 서버를 띄우고, 브라우저처럼 쿠키를 주고받으며 실제 HTTP로 확인한다. */
@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class SocialLoginTests {

	private static final String REQUIRED = "\"AGE\",\"SERVICE\",\"PRIVACY\",\"LOCATION\"";

	private static final HttpServer SOCIAL = startSocialServer();

	private static volatile String tokenRequest;

	private static volatile String naverUser;

	@LocalServerPort
	int port;

	@Autowired
	JdbcTemplate jdbcTemplate;

	private CookieManager cookies;

	private HttpClient browser;

	@DynamicPropertySource
	static void useFakeServer(DynamicPropertyRegistry registry) {
		String server = "http://localhost:" + SOCIAL.getAddress().getPort();
		for (String provider : List.of("kakao", "naver")) {
			String prefix = "spring.security.oauth2.client.provider." + provider + ".";
			registry.add(prefix + "authorization-uri", () -> server + "/authorize");
			registry.add(prefix + "token-uri", () -> server + "/token");
			registry.add(prefix + "user-info-uri", () -> server + "/" + provider);
		}
	}

	@BeforeEach
	void setUp() {
		jdbcTemplate.execute("truncate member, member_agreement, spring_session, spring_session_attributes");
		naverUser = "{\"resultcode\":\"00\",\"message\":\"success\",\"response\":{\"id\":\"naver-1\"}}";
		openNewBrowser();
	}

	@AfterAll
	static void stopSocialServer() {
		SOCIAL.stop(0);
	}

	@Test
	void 처음_로그인하면_약관에_동의한_뒤에_회원이_된다() throws Exception {
		assertThat(status()).contains("GUEST");

		assertThat(location(login())).endsWith("/login/done");
		assertThat(status()).contains("SIGNUP");
		assertThat(count("member")).isZero();

		String sessionBefore = cookie("SESSION");
		assertThat(post("/api/signup", "{\"agreements\":[" + REQUIRED + ",\"NEWS\"]}").statusCode()).isEqualTo(204);

		assertThat(status()).contains("MEMBER").doesNotContain("4242");
		assertThat(cookie("SESSION")).isNotEqualTo(sessionBefore);
		assertThat(jdbcTemplate.queryForObject("select provider || ':' || provider_user_id from member", String.class))
			.isEqualTo("KAKAO:4242");
		assertThat(count("member_agreement")).isEqualTo(5);
	}

	@Test
	void 이미_가입했으면_다시_로그인할_때_바로_회원이다() throws Exception {
		login();
		status();
		post("/api/signup", "{\"agreements\":[" + REQUIRED + "]}");

		openNewBrowser();
		login();

		assertThat(status()).contains("MEMBER");
		assertThat(count("member")).isEqualTo(1);
	}

	@Test
	void 네이버로_가입하고_다시_로그인한다() throws Exception {
		assertThat(location(login("naver"))).endsWith("/login/done");
		assertThat(status()).contains("SIGNUP");
		post("/api/signup", "{\"agreements\":[" + REQUIRED + "]}");

		openNewBrowser();
		login("naver");

		assertThat(status()).contains("MEMBER");
		assertThat(jdbcTemplate.queryForObject("select provider || ':' || provider_user_id from member", String.class))
			.isEqualTo("NAVER:naver-1");
	}

	@Test
	void 고유값이_같아도_카카오와_네이버는_다른_회원이다() throws Exception {
		naverUser = "{\"resultcode\":\"00\",\"response\":{\"id\":\"4242\"}}";
		login("kakao");
		status();
		post("/api/signup", "{\"agreements\":[" + REQUIRED + "]}");

		openNewBrowser();
		login("naver");

		assertThat(status()).contains("SIGNUP");
	}

	@Test
	void 네이버_응답에_고유값이_없으면_로그인되지_않는다() throws Exception {
		naverUser = "{\"resultcode\":\"00\",\"response\":{}}";

		assertThat(location(login("naver"))).endsWith("/login?error");
		assertThat(status()).contains("GUEST");
	}

	@Test
	void 필수_항목에_동의하지_않으면_가입할_수_없다() throws Exception {
		login();
		status();

		HttpResponse<String> response = post("/api/signup", "{\"agreements\":[\"AGE\",\"NEWS\"]}");

		assertThat(response.statusCode()).isEqualTo(400);
		assertThat(response.body()).contains("필수 항목에 모두 동의해야 합니다");
		assertThat(count("member")).isZero();
	}

	@Test
	void 로그인하지_않으면_세션을_만들지_않고_401로_응답한다() throws Exception {
		HttpResponse<String> response = get("/api/planes");

		assertThat(response.statusCode()).isEqualTo(401);
		assertThat(response.headers().firstValue("Content-Type")).hasValue("application/problem+json");
		assertThat(count("spring_session")).isZero();
	}

	@Test
	void 가입하기_전에는_회원_API를_쓸_수_없다() throws Exception {
		login();

		assertThat(get("/api/planes").statusCode()).isEqualTo(403);
	}

	@Test
	void CSRF_토큰이_없으면_가입할_수_없다() throws Exception {
		login();

		HttpRequest request = request("/api/signup").header("Content-Type", "application/json")
			.POST(BodyPublishers.ofString("{\"agreements\":[" + REQUIRED + "]}"))
			.build();

		assertThat(browser.send(request, BodyHandlers.ofString()).statusCode()).isEqualTo(403);
		assertThat(count("member")).isZero();
	}

	@Test
	void 카카오_화면에서_취소하면_로그인_화면으로_돌아간다() throws Exception {
		String state = state(startLogin());

		HttpResponse<String> response = get("/api/login/oauth2/code/kakao?error=access_denied&state=" + state);

		assertThat(location(response)).endsWith("/login?error");
		assertThat(status()).contains("GUEST");
	}

	@Test
	void state가_다르면_로그인되지_않는다() throws Exception {
		startLogin();

		assertThat(location(get("/api/login/oauth2/code/kakao?code=code&state=forged"))).endsWith("/login?error");
		assertThat(status()).contains("GUEST");
	}

	@Test
	void 로그아웃하면_세션이_지워진다() throws Exception {
		login();
		status();

		assertThat(post("/api/logout", "").statusCode()).isEqualTo(204);

		assertThat(status()).contains("GUEST");
		assertThat(count("spring_session")).isZero();
	}

	@Test
	void 프록시_뒤에서도_브라우저가_보는_주소로_돌아온다() throws Exception {
		HttpRequest request = request("/api/oauth2/authorization/kakao").header("X-Forwarded-Host", "localhost:3000")
			.build();

		String location = location(browser.send(request, BodyHandlers.ofString()));

		assertThat(UriComponentsBuilder.fromUriString(location).build().getQueryParams().getFirst("redirect_uri"))
			.isEqualTo("http://localhost:3000/api/login/oauth2/code/kakao");
	}

	private void openNewBrowser() {
		cookies = new CookieManager();
		browser = HttpClient.newBuilder().cookieHandler(cookies).build();
	}

	private HttpResponse<String> login() throws Exception {
		return login("kakao");
	}

	private HttpResponse<String> login(String provider) throws Exception {
		String state = state(location(get("/api/oauth2/authorization/" + provider)));
		HttpResponse<String> response = get("/api/login/oauth2/code/" + provider + "?code=code&state=" + state);
		assertThat(tokenRequest).contains("client_id=test-client-id", "client_secret=test-client-secret");
		return response;
	}

	private String startLogin() throws Exception {
		return location(get("/api/oauth2/authorization/kakao"));
	}

	/** 주소에 인코딩된 채로 돌려준다. */
	private String state(String authorizationUri) {
		return UriComponentsBuilder.fromUriString(authorizationUri).build().getQueryParams().getFirst("state");
	}

	private String status() throws Exception {
		HttpResponse<String> response = get("/api/auth/status");
		assertThat(response.statusCode()).isEqualTo(200);
		return response.body();
	}

	private HttpResponse<String> get(String path) throws Exception {
		return browser.send(request(path).build(), BodyHandlers.ofString());
	}

	private HttpResponse<String> post(String path, String json) throws Exception {
		return browser.send(request(path).header("Content-Type", "application/json")
			.header("X-XSRF-TOKEN", cookie("XSRF-TOKEN"))
			.POST(BodyPublishers.ofString(json))
			.build(), BodyHandlers.ofString());
	}

	private HttpRequest.Builder request(String path) {
		return HttpRequest.newBuilder(URI.create("http://localhost:" + port + path));
	}

	private String location(HttpResponse<?> response) {
		assertThat(response.statusCode()).isBetween(300, 399);
		return response.headers().firstValue("Location").orElseThrow();
	}

	private String cookie(String name) {
		return cookies.getCookieStore()
			.getCookies()
			.stream()
			.filter(cookie -> cookie.getName().equals(name))
			.map(HttpCookie::getValue)
			.findFirst()
			.orElseThrow();
	}

	private int count(String table) {
		return jdbcTemplate.queryForObject("select count(*) from " + table, Integer.class);
	}

	private static HttpServer startSocialServer() {
		try {
			HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
			server.createContext("/token", exchange -> {
				tokenRequest = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
				respond(exchange, "{\"token_type\":\"bearer\",\"access_token\":\"token\",\"expires_in\":21599}");
			});
			server.createContext("/naver", exchange -> respond(exchange, naverUser));
			server.createContext("/kakao",
					exchange -> respond(exchange, "{\"id\":4242,\"connected_at\":\"2026-01-01T00:00:00Z\"}"));
			server.start();
			return server;
		}
		catch (IOException ex) {
			throw new IllegalStateException(ex);
		}
	}

	private static void respond(HttpExchange exchange, String json) throws IOException {
		byte[] body = json.getBytes(StandardCharsets.UTF_8);
		exchange.getResponseHeaders().add("Content-Type", "application/json");
		exchange.sendResponseHeaders(200, body.length);
		exchange.getResponseBody().write(body);
		exchange.close();
	}

}
