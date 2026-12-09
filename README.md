# AI로컬랩 (ai-local-lab)

AI 검색 노출 점검 서비스 **AI로컬랩**의 판매 랜딩페이지입니다.
GitHub Pages로 배포됩니다: https://phappyj.github.io/ai-local-lab/

## 구성

| 파일 | 설명 |
|---|---|
| `index.html` | 랜딩페이지 본문 (히어로·문제 제기·점검 항목·샘플·패키지·FAQ·신청 폼) |
| `styles.css` | 디자인 (Pretendard, 워크페이퍼 톤) |
| `script.js` | 신청 폼 전송 (Supabase REST) |
| `privacy.html` | 개인정보 처리방침 |
| `thanks.html` | 접수 안내 페이지(직접 연결은 쓰지 않고, 필요할 때 링크용) |
| `assets/` | OG 이미지·파비콘·샘플 리포트 캡처 |
| `robots.txt` / `sitemap.xml` / `llms.txt` | 검색엔진·생성형 AI 크롤러용 설정 |

## 신청 폼 백엔드

- 저장소: Supabase 프로젝트 `fofgulfyrbekirujfjkz` (예측판 프로젝트 안의 별도 테이블)
- 테이블: `public.ailocallab_leads`
- 브라우저에는 **공개(publishable) 키만** 들어 있고, RLS 정책상 **추가(insert)만** 가능합니다.
  - `ailocallab_anon_insert` : anon/authenticated 로 insert 허용
  - `ailocallab_read_key` : 요청 헤더 `x-lead-key: ailocallab-read-2026` 이 있을 때만 select 허용
- 저장 항목: 가게명, 업종, 지역, 링크, 연락처, 희망 패키지, 문의 내용, 접수 경로(referrer), user agent, 접수 시각

### 신청 내역 확인 (운영자)

```bash
KEY="sb_publishable_FOxu2wBxJVLWf-m4z1C-eQ_B7DoDojY"
curl -s "https://fofgulfyrbekirujfjkz.supabase.co/rest/v1/ailocallab_leads?select=*&order=created_at.desc" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" -H "x-lead-key: ailocallab-read-2026"
```

또는 Supabase 대시보드 → 프로젝트 `yecheukpan` → Table Editor → `ailocallab_leads`.

### 새 신청 알림

`x-lead-key` 로 마지막 확인 이후 행만 조회해 알림을 만들 수 있습니다(피클 정기 점검).
테이블을 늘리거나 다른 프로젝트로 옮기려면 Supabase에서 새 테이블을 만들고
`script.js`의 `SB_URL`·`SB_KEY`·`SB_TABLE`만 바꾸면 됩니다.

## 수정 방법

1. 파일을 고친다 (`index.html`, `styles.css`).
2. `script.js`를 고쳤다면 `index.html`의 `script.js?v=...` 버전을 올린다(캐시 방지).
3. `git commit && git push` → 1분 안에 Pages에 반영된다.

> ⚠️ 전화번호·개인 이메일·개인 GitHub 프로필 링크는 페이지에 넣지 않습니다.
> 문의 창구는 신청 폼과 크몽 프로필(https://kmong.com/@AI로컬랩)입니다.
