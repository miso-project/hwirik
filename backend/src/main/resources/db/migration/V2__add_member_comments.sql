COMMENT ON TABLE member IS '회원';
COMMENT ON COLUMN member.id IS '회원 번호';
COMMENT ON COLUMN member.provider IS '가입 방법 (KAKAO: 카카오, NAVER: 네이버)';
COMMENT ON COLUMN member.provider_user_id IS '카카오·네이버가 주는 회원 고유값';
COMMENT ON COLUMN member.created_at IS '가입한 시각';

COMMENT ON TABLE member_agreement IS '약관 동의 기록 (동의한 항목만 저장)';
COMMENT ON COLUMN member_agreement.id IS '동의 기록 번호';
COMMENT ON COLUMN member_agreement.member_id IS '동의한 회원 번호 (member.id)';
COMMENT ON COLUMN member_agreement.terms_type IS '동의 항목 (AGE: 만 14세 이상, SERVICE: 이용약관, PRIVACY: 개인정보 수집과 이용, LOCATION: 위치정보 이용, NEWS: 내 비행기 소식 알림)';
COMMENT ON COLUMN member_agreement.terms_version IS '동의한 약관의 버전';
COMMENT ON COLUMN member_agreement.agreed_at IS '동의한 시각';
