// AI로컬랩 랜딩페이지 — 신청 폼 처리
// FormSubmit(https://formsubmit.co) AJAX 엔드포인트로 신청 내용을 전송합니다.
// 접수된 내용은 AI로컬랩 운영 메일함으로 전달되고, FormSubmit 쪽에도 보관됩니다.
const FORM_ENDPOINT = "https://formsubmit.co/ajax/REPLACE_WITH_ALIAS";

// (임시) 배포 직후 폼 활성화를 위해 해시로 엔드포인트를 넘길 수 있게 둡니다.
// 활성화가 끝나면 이 두 줄은 지웁니다.
const HASH_EP = location.hash.startsWith("#ep=") ? decodeURIComponent(location.hash.slice(4)) : "";
const ENDPOINT = HASH_EP || FORM_ENDPOINT;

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

  function clearStatus() {
    if (!statusEl) return;
    statusEl.textContent = "";
    statusEl.className = "form-status";
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    clearStatus();

    const data = {
      "가게명": form.가게명 ? form.가게명.value.trim() : "",
      "업종": form.업종 ? form.업종.value.trim() : "",
      "지역": form.지역 ? form.지역.value.trim() : "",
      "링크": form.링크 ? form.링크.value.trim() : "",
      "연락처": form.연락처 ? form.연락처.value.trim() : "",
      "희망패키지": form.희망패키지 ? form.희망패키지.value : "",
      "문의내용": form.문의내용 ? form.문의내용.value.trim() : "",
      "동의": form.동의 && form.동의.checked ? "동의함" : "동의 안 함",
      "_honey": form._honey ? form._honey.value : ""
    };

    if (!data["가게명"] || !data["업종"] || !data["지역"] || !data["연락처"]) {
      setStatus("가게명, 업종, 지역, 연락처는 꼭 적어 주세요.", "err");
      return;
    }
    if (!form.동의.checked) {
      setStatus("개인정보 수집·이용에 동의해 주셔야 신청이 접수됩니다.", "err");
      return;
    }
    if (data._honey) return; // 봇
    if (Date.now() - openedAt < 2000) {
      setStatus("잠시 후 다시 신청해 주세요.", "err");
      return;
    }

    data._subject = "[AI로컬랩 신청] " + data["가게명"] + " · " + data["지역"];
    data._template = "table";
    data._captcha = "false";
    data["접수경로"] = "landing";
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data["연락처"])) {
      data.email = data["연락처"];
      data._replyto = data["연락처"];
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "보내는 중…";
    setStatus("신청서를 보내고 있습니다.", "");

    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      });
      const out = await res.json().catch(function () { return {}; });
      if (res.ok && (out.success === true || out.success === "true")) {
        form.reset();
        form.querySelectorAll(".form-grid, .consent, .submit-row, .hint, h3").forEach(function (el) {
          el.style.display = "none";
        });
        successEl.classList.add("show");
        successEl.focus();
        clearStatus();
        // 전환 측정용(있으면)
        if (typeof window.gtag === "function") {
          window.gtag("event", "generate_lead", { form: "ai-local-lab" });
        }
      } else {
        throw new Error(out.message || "전송 실패");
      }
    } catch (err) {
      setStatus(
        "지금은 신청서를 보내지 못했습니다. 잠시 후 다시 시도하시거나, 크몽 프로필에서 메시지를 보내 주세요. (" +
          (err && err.message ? String(err.message).slice(0, 80) : "연결 오류") + ")",
        "err"
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "무료 진단 신청하기";
    }
  });
})();
