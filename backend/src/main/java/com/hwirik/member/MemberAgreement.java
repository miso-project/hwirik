package com.hwirik.member;

import jakarta.persistence.*;

import java.time.Instant;

/** 약관 동의 기록. 동의한 항목만 저장한다. */
@Entity
@Table(name = "member_agreement")
public class MemberAgreement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false) // 동의 여러 개가 회원 한 명에 속한다
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TermsType termsType;

    @Column(nullable = false, length = 20)
    private String termsVersion;

    @Column(nullable = false)
    private Instant agreedAt;

    protected MemberAgreement() { // JPA가 쓰는 기본 생성자
    }

    public MemberAgreement(Member member, TermsType termsType, String termsVersion, Instant agreedAt) {
        this.member = member;
        this.termsType = termsType;
        this.termsVersion = termsVersion;
        this.agreedAt = agreedAt;
    }
}
