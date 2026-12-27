package com.hwirik.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.CsrfConfigurer;
import org.springframework.security.config.annotation.web.configurers.RequestCacheConfigurer;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.web.servlet.HandlerExceptionResolver;

/**
 * 로그인과 접근 권한 설정. 소셜 로그인은 이 순서로 진행된다. 네이버는 주소 끝의 kakao가 naver로 바뀐다.
 * <ol>
 * <li>화면이 /api/oauth2/authorization/kakao로 이동하면 카카오 로그인 화면으로 보낸다.</li>
 * <li>로그인을 마치면 카카오가 /api/login/oauth2/code/kakao로 돌려보낸다.</li>
 * <li>카카오에서 사용자 정보를 받아 SocialUserService가 우리 회원인지 찾는다.</li>
 * <li>로그인 상태를 세션에 저장하고 화면의 /login/done으로 보낸다.</li>
 * </ol>
 * 1~2번의 주소 처리와 카카오, 네이버와의 통신은 Spring Security가 한다.
 */
@Configuration(proxyBeanMethods = false)
class SecurityConfig {

	private static final Logger log = LoggerFactory.getLogger(SecurityConfig.class);

	@Bean
	SecurityFilterChain securityFilterChain(HttpSecurity http, SocialUserService socialUserService,
			@Qualifier("handlerExceptionResolver") HandlerExceptionResolver exceptionResolver) throws Exception {
		return http
			// 누가 어떤 주소를 쓸 수 있는지 정한다. 위에서부터 먼저 맞는 규칙을 쓴다.
			// 여기에 적지 않은 API는 모두 회원만 쓸 수 있으므로, 로그인 없이 쓸 API는 여기에 추가한다.
			.authorizeHttpRequests(requests -> requests
				.requestMatchers("/actuator/**").permitAll()
				.requestMatchers(HttpMethod.GET, "/api/auth/status").permitAll()
				.requestMatchers(HttpMethod.POST, "/api/signup").hasAuthority(LoginStatus.SIGNUP.name())
				.anyRequest().hasAuthority(LoginStatus.MEMBER.name()))
			// 소셜 로그인. 화면이 /api만 백엔드로 넘기므로 기본 주소 앞에 /api를 붙인다.
			.oauth2Login(login -> login
				.authorizationEndpoint(endpoint -> endpoint.baseUri("/api/oauth2/authorization"))
				.redirectionEndpoint(endpoint -> endpoint.baseUri("/api/login/oauth2/code/*"))
				.userInfoEndpoint(endpoint -> endpoint.userService(socialUserService))
				// 가입이 필요한지, 어느 화면으로 돌아갈지는 프론트엔드의 /login/done이 정한다.
				.successHandler((request, response, authentication) -> response.sendRedirect("/login/done"))
				// 사용자가 카카오나 네이버 화면에서 취소했을 때도 여기로 온다.
				.failureHandler((request, response, exception) -> {
					log.warn("소셜 로그인 실패: {}", exception.getMessage());
					response.sendRedirect("/login?error");
				}))
			// 우리 세션만 지운다. 카카오, 네이버 계정은 로그인된 채로 남는다.
			.logout(logout -> logout
				.logoutUrl("/api/logout")
				.logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)))
			// 다른 사이트가 로그인한 사용자 몰래 요청을 보내는 공격(CSRF)을 막는다.
			// XSRF-TOKEN 쿠키로 토큰을 주고, 화면이 X-XSRF-TOKEN 헤더로 돌려보낸 요청만 받는다. 조회(GET)는 검사하지 않는다.
			.csrf(CsrfConfigurer::spa)
			// 401을 받은 요청을 기억하려고 세션을 만들지 않는다.
			.requestCache(RequestCacheConfigurer::disable)
			// 로그인 화면으로 보내지 않고 GlobalExceptionHandler가 401, 403으로 응답한다.
			.exceptionHandling(handling -> handling
				.authenticationEntryPoint((request, response, exception) -> exceptionResolver.resolveException(request,
						response, null, exception))
				.accessDeniedHandler((request, response, exception) -> exceptionResolver.resolveException(request,
						response, null, exception)))
			.build();
	}

}
