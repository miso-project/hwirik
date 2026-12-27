package com.hwirik.auth;

import java.util.Locale;
import java.util.Map;

import com.hwirik.member.Member;
import com.hwirik.member.MemberRepository;
import com.hwirik.member.Provider;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

/** 소셜 로그인이 끝나면 Spring Security가 부른다. 소셜 서비스에서 받은 고유값으로 우리 회원을 찾는다. */
@Service
class SocialUserService implements OAuth2UserService<OAuth2UserRequest, OAuth2User> {

	private final DefaultOAuth2UserService delegate = new DefaultOAuth2UserService();

	private final MemberRepository memberRepository;

	SocialUserService(MemberRepository memberRepository) {
		this.memberRepository = memberRepository;
	}

	@Override
	public OAuth2User loadUser(OAuth2UserRequest request) {
		// 설정에 적은 이름 "kakao", "naver"를 Provider.KAKAO, Provider.NAVER로 바꾼다.
		Provider provider = Provider.valueOf(request.getClientRegistration().getRegistrationId().toUpperCase(Locale.ROOT));
		// 카카오나 네이버에 사용자 정보를 요청한다.
		String providerUserId = providerUserId(provider, delegate.loadUser(request));
		// 없으면 null로 둔다. 회원은 약관에 동의한 뒤에 만든다.
		Long memberId = memberRepository.findByProviderAndProviderUserId(provider, providerUserId)
			.map(Member::getId)
			.orElse(null);
		return new LoginUser(provider, providerUserId, memberId);
	}

	/**
	 * 회원 고유값을 꺼낸다. 서비스마다 들어 있는 위치가 다르다.
	 * <ul>
	 * <li>카카오: {@code {"id": 1234}}</li>
	 * <li>네이버: {@code {"resultcode": "00", "response": {"id": "abcd"}}}</li>
	 * </ul>
	 */
	private String providerUserId(Provider provider, OAuth2User user) {
		Object id = switch (provider) {
			case KAKAO -> user.getAttribute("id");
			case NAVER -> user.getAttribute("response") instanceof Map<?, ?> response ? response.get("id") : null;
		};
		if (id == null) {
			throw new OAuth2AuthenticationException(new OAuth2Error("invalid_user_info_response"),
					provider + " 응답에 회원 고유값이 없습니다");
		}
		return id.toString();
	}

}
