// AI로컬랩 랜딩페이지 — 신청 폼 처리
// 신청 내용은 Supabase(PostgreSQL) 테이블 ailocallab_leads 에 저장됩니다.
// 브라우저에는 공개용(publishable) 키만 있고, 이 키로는 '추가'만 할 수 있습니다(RLS).
// 저장된 신청 내역은 운영자만 열람할 수 있습니다.
const SB_URL = "https://fofgulfyrbekirujfjkz.supabase.co";
const SB_KEY = "sb_publishable_FOxu2wBxJVLWf-m4z1C-eQ_B7DoDojY";
const SB_TABLE = "ailocallab_leads";

(function () {
  const form = document.getElementById("apply-form");
  if (!form) return;

  const statusEl = document.getElementById("form-status");
  const successEl = document.getElementById("form-success");
  const submitBtn = document.getElementById("submit-btn");
  const openedAt = Date.now();

  // 패키지 카드의 신청 버튼 → 폼의 희망 패키지 미리 선택
  document.querySelectorAll("[data-plan]").forEach(function (a) {
    a.addEventListener("click", function () {
      const plan = a.getAttribute("data-plan");
      const sel = document.getElementById("package");
      if (!sel) return;
      Array.prototype.forEach.call(sel.options, function (opt) {
        if (opt.value === plan) sel.value = plan;
      });
    });
  });

  function setStatus(msg, kind) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className = "form-status show " + (kind || "");
  }

  function val(n) {
    return form[n] ? String(form[n].value || "").trim() : "";
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (statusEl) statusEl.className = "form-status";

    const shop = val("가게명"), industry = val("업종"), area = val("지역"), contact = val("연락처");
    if (!shop || !industry || !area || !contact) {
      setStatus("가게명, 업종, 지역, 연락처는 꼭 적어 주세요.", "err");
      return;
    }
    if (!form.동의.checked) {
      setStatus("개인정보 수집·이용에 동의해 주셔야 신청이 접수됩니다.", "err");
      return;
    }
    if (form._honey && form._honey.value) return;             // 봇
    if (Date.now() - openedAt < 1500) {                        // 너무 빠른 전송
      setStatus("잠시 후 다시 신청해 주세요.", "err");
      return;
    }

    const payload = {
      shop: shop,
      industry: industry,
      area: area,
      links: val("링크") || null,
      contact: contact,
      package: val("희망패키지") || null,
      message: val("문의내용") || null,
      source: "landing",
      referrer: (document.referrer || "").slice(0, 300) || null,
      user_agent: (navigator.userAgent || "").slice(0, 300)
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "보내는 중…";
    setStatus("신청서를 보내고 있습니다.", "");

    const ctrl = new AbortController();
    const timer = setTimeout(function () { ctrl.abort(); }, 12000);

    try {
      const res = await fetch(SB_URL + "/rest/v1/" + SB_TABLE, {
        method: "POST",
        headers: {
          "apikey": SB_KEY,
          "Authorization": "Bearer " + SB_KEY,
          "Content-Type": "application/json",
          "Prefer": "return=minimal"
        },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (!res.ok) {
        const t = await res.text().catch(function () { return ""; });
        throw new Error("HTTP " + res.status + " " + t.slice(0, 60));
      }
      // 접수 완료
      form.querySelectorAll(".form-grid, .consent, .submit-row, .hint, h3").forEach(function (el) {
        el.style.display = "none";
      });
      if (statusEl) statusEl.className = "form-status";
      if (successEl) { successEl.classList.add("show"); successEl.focus(); }
      if (typeof window.gtag === "function") window.gtag("event", "generate_lead", { form: "ai-local-lab" });
    } catch (err) {
      clearTimeout(timer);
      setStatus("지금은 신청서를 보내지 못했습니다. 잠시 후 다시 시도하시거나, 크몽 프로필에서 메시지를 보내 주세요.", "err");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "무료 진단 신청하기";
    }
  });
})();
