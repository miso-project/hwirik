package com.hwirik.member;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MemberRepository extends JpaRepository<Member, Long> {

    /** 소셜 계정으로 회원을 찾는다. 메서드 이름을 보고 Spring Data JPA가 쿼리를 만든다. */
    Optional<Member> findByProviderAndProviderUserId(Provider provider, String providerUserId);

}
