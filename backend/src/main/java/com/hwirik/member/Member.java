package com.hwirik.member;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name="member")
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) //자동 채번
    private Long id;

    @Enumerated(EnumType.STRING) // Enum 클래스로 저장
    @Column(nullable = false,length = 20)
    private Provider provider;

    @Column(nullable = false) // provider_user_id 컬럼과 자동으로 연결
    private String providerUserId;

    @Column(nullable = false)
    private Instant createdAt;

    protected Member() { // JPA가 쓰는 기본 생성자
    }

    public Member(Provider provider, String providerUserId, Instant createdAt) {
        this.provider = provider;
        this.providerUserId = providerUserId;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }
}
