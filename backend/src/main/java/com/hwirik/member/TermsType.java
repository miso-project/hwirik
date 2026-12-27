package com.hwirik.member;

/** 가입할 때 동의받는 항목 */
public enum TermsType {

    AGE(true), // 만 14세 이상
    SERVICE(true), // 이용약관
    PRIVACY(true), // 개인정보 수집과 이용
    LOCATION(true), // 위치정보 이용
    NEWS(false); // 내 비행기 소식 알림

    private final boolean required;

    TermsType(boolean required) {
        this.required = required;
    }

    public boolean isRequired() {
        return required;
    }

}
