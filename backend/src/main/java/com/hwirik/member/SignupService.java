package com.hwirik.member;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Set;

@Service
public class SignupService {

    // 약관 본문이 아직 없다. 본문이 정해지면 실제 버전으로 바꾼다.
    private static final String TERMS_VERSION = "draft";

    private final MemberRepository memberRepository;
    private final MemberAgreementRepository agreementRepository;

    public SignupService(MemberRepository memberRepository, MemberAgreementRepository agreementRepository) {
        this.memberRepository = memberRepository;
        this.agreementRepository = agreementRepository;
    }

    /** 가입하고 회원 번호를 돌려준다. 다른 창에서 이미 가입했으면 그 회원의 번호를 돌려준다. */
    @Transactional
    public Long signUp(Provider provider, String providerUserId, Set<TermsType> agreements) {
        return memberRepository.findByProviderAndProviderUserId(provider, providerUserId)
                .orElseGet(() -> create(provider, providerUserId, agreements))
                .getId();
    }

    /** 회원과 약관 동의를 함께 저장한다. 하나라도 실패하면 signUp의 트랜잭션이 모두 취소한다. */
    private Member create(Provider provider, String providerUserId, Set<TermsType> agreements) {
        Instant now = Instant.now();
        Member member = memberRepository.save(new Member(provider, providerUserId, now));
        agreementRepository.saveAll(agreements.stream()
                .map(type -> new MemberAgreement(member, type, TERMS_VERSION, now))
                .toList());
        return member;
    }

}
