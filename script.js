// AI로컬랩 랜딩페이지 — 신청 폼 처리
// 신청서는 FormSubmit(https://formsubmit.co) 로 전송되어 운영 메일함으로 도착하고,
// FormSubmit 쪽에도 보관됩니다. 자바스크립트가 막혀 있어도 그대로 전송됩니다.
const FORM_ACTION = "https://formsubmit.co/REPLACE_WITH_ALIAS";
const THANKS_URL = "https://phappyj.github.io/ai-local-lab/thanks.html";

// (임시) 배포 직후 폼 활성화용. 활성화가 끝나면 지웁니다.
const HASH_EP = location.hash.startsWith("#ep=") ? decodeURIComponent(location.hash.slice(4)) : "";

(function () {
  const form = document.getElementById("apply-form");
  if (!form) return;

  form.setAttribute("action", HASH_EP || FORM_ACTION);
  form.setAttribute("method", "post");

  const openedAt = Date.now();
  const statusEl = document.getElementById("form-status");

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

  form.addEventListener("submit", function (e) {
    const v = function (n) { return form[n] ? String(form[n].value || "").trim() : ""; };
    if (!v("가게명") || !v("업종") || !v("지역") || !v("연락처")) {
      e.preventDefault();
      if (statusEl) {
        statusEl.className = "form-status show err";
        statusEl.textContent = "가게명, 업종, 지역, 연락처는 꼭 적어 주세요.";
      }
      return;
    }
    if (!form.동의.checked) {
      e.preventDefault();
      if (statusEl) {
        statusEl.className = "form-status show err";
        statusEl.textContent = "개인정보 수집·이용에 동의해 주셔야 신청이 접수됩니다.";
      }
      return;
    }
    if (form._honey && form._honey.value) { e.preventDefault(); return; }
    if (Date.now() - openedAt < 1500) {
      e.preventDefault();
      return;
    }

    // 제목·회신 주소를 신청 내용에 맞게 채워서 보냅니다.
    const subject = "[AI로컬랩 신청] " + v("가게명") + " · " + v("지역");
    document.getElementById("fs_subject").value = subject;
    const contact = v("연락처");
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
      document.getElementById("fs_email").value = contact;
      document.getElementById("fs_replyto").value = contact;
    } else {
      document.getElementById("fs_email").value = "";
      document.getElementById("fs_replyto").value = "";
    }

    if (statusEl) {
      statusEl.className = "form-status show";
      statusEl.textContent = "신청서를 보내고 있습니다. 잠시만 기다려 주세요.";
    }
    const btn = document.getElementById("submit-btn");
    if (btn) { btn.disabled = true; btn.textContent = "보내는 중…"; }
    // 이후는 브라우저가 폼을 그대로 전송합니다(차단되면 thanks.html로 이동).
  });
})();
