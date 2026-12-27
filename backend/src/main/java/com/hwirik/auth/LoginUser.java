package com.hwirik.auth;

import java.io.Serializable;
import java.util.Collection;
import java.util.List;
import java.util.Map;

import com.hwirik.member.Provider;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.oauth2.core.user.OAuth2User;

/**
 * 세션에 저장하는 로그인 사용자. 컨트롤러에서는 {@code @AuthenticationPrincipal LoginUser user}로 받는다.
 * 세션은 DB에 직렬화해서 저장하므로 Serializable이어야 한다.
 *
 * @param memberId 아직 가입하지 않았으면 null
 */
public record LoginUser(Provider provider, String providerUserId, Long memberId) implements OAuth2User, Serializable {

	LoginStatus status() {
		return memberId == null ? LoginStatus.SIGNUP : LoginStatus.MEMBER;
	}

	/** 로그인 상태를 권한으로 쓴다. SecurityConfig의 hasAuthority가 이 값을 검사한다. */
	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		return AuthorityUtils.createAuthorityList(List.of(status().name()));
	}

	/** 소셜 서비스가 준 정보는 고유값 말고는 보관하지 않는다. */
	@Override
	public Map<String, Object> getAttributes() {
		return Map.of();
	}

	/** Spring Security가 사용자를 구분하는 값. 화면에 보여 주는 이름이 아니다. */
	@Override
	public String getName() {
		return providerUserId;
	}

}
