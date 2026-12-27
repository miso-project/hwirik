package com.hwirik.auth;

/** 화면이 어디로 보낼지 정할 때 쓰는 로그인 상태. MEMBER와 SIGNUP은 권한 이름으로도 쓴다. */
public enum LoginStatus {

	GUEST, // 로그인하지 않음
	SIGNUP, // 소셜 로그인은 했지만 약관에 동의하지 않아 아직 회원이 아님
	MEMBER

}
