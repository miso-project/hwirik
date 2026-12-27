package com.hwirik.member;

import java.time.Instant;

import com.hwirik.TestcontainersConfiguration;
import jakarta.persistence.EntityManager;
import org.hibernate.exception.ConstraintViolationException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
@SpringBootTest
@Transactional
class MemberMappingTests {

	private static final Instant NOW = Instant.parse("2026-01-01T00:00:00Z");

	@Autowired
	EntityManager entityManager;

	@Autowired
	JdbcTemplate jdbcTemplate;

	@Test
	void 회원과_약관_동의를_저장한다() {
		Member member = new Member(Provider.KAKAO, "1234", NOW);
		entityManager.persist(member);
		entityManager.persist(new MemberAgreement(member, TermsType.SERVICE, "1", NOW));
		entityManager.flush();

		assertThat(jdbcTemplate.queryForMap("""
				select m.provider, m.provider_user_id, a.terms_type, a.terms_version
				from member_agreement a join member m on m.id = a.member_id
				"""))
			.containsEntry("provider", "KAKAO")
			.containsEntry("provider_user_id", "1234")
			.containsEntry("terms_type", "SERVICE")
			.containsEntry("terms_version", "1");
	}

	@Test
	void 같은_소셜_계정으로_두_번_가입할_수_없다() {
		entityManager.persist(new Member(Provider.KAKAO, "1234", NOW));

		assertThatThrownBy(() -> {
			entityManager.persist(new Member(Provider.KAKAO, "1234", NOW));
			entityManager.flush();
		}).isInstanceOf(ConstraintViolationException.class);
	}

}
