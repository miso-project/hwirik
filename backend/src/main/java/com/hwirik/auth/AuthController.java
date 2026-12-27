package com.hwirik.auth;

import java.util.Arrays;
import java.util.Set;

import com.hwirik.member.SignupService;
import com.hwirik.member.TermsType;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** 로그인 상태 확인과 회원가입. 로그인과 로그아웃 주소는 SecurityConfig에 있다. */
@RestController
class AuthController {

	private final SecurityContextRepository securityContextRepository = new HttpSessionSecurityContextRepository();

	private final SignupService signupService;

	AuthController(SignupService signupService) {
		this.signupService = signupService;
	}

	/** 화면이 로그인 여부를 물을 때 쓴다. 누구인지는 알려 주지 않고 상태만 돌려준다. */
	@GetMapping("/api/auth/status")
	StatusResponse status(@AuthenticationPrincipal LoginUser user) {
		return new StatusResponse(user == null ? LoginStatus.GUEST : user.status());
	}

	/** 약관에 동의하면 회원을 만들고, 다시 로그인하지 않아도 되도록 세션을 회원으로 바꾼다. */
	@PostMapping("/api/signup")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void signUp(@AuthenticationPrincipal LoginUser user, OAuth2AuthenticationToken authentication,
			@Valid @RequestBody SignupRequest body, HttpServletRequest request, HttpServletResponse response) {
		Long memberId = signupService.signUp(user.provider(), user.providerUserId(), body.agreements());
		LoginUser member = new LoginUser(user.provider(), user.providerUserId(), memberId);

		// 세션에는 아직 "가입 전"으로 저장돼 있으므로, 회원 번호가 있는 로그인 정보로 바꿔 저장한다.
		SecurityContext context = SecurityContextHolder.createEmptyContext();
		context.setAuthentication(new OAuth2AuthenticationToken(member, member.getAuthorities(),
				authentication.getAuthorizedClientRegistrationId()));
		SecurityContextHolder.setContext(context);
		request.changeSessionId(); // 가입 전의 세션 값을 누가 알고 있어도 쓸 수 없게 새로 만든다.
		securityContextRepository.saveContext(context, request, response);
	}

	record StatusResponse(LoginStatus status) {
	}

	record SignupRequest(@NotNull(message = "동의한 항목이 필요합니다") Set<@NotNull TermsType> agreements) {

		/** 검증할 때 자동으로 불리고, false면 400으로 응답한다. 비어 있는 경우는 위의 @NotNull이 처리한다. */
		@AssertTrue(message = "필수 항목에 모두 동의해야 합니다")
		boolean isRequiredAgreed() {
			return agreements == null
					|| Arrays.stream(TermsType.values()).filter(TermsType::isRequired).allMatch(agreements::contains);
		}

	}

}
