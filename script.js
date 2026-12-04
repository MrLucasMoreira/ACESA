const toggle = document.querySelector(".menu-toggle");
const menu = document.querySelector(".main-nav");

if (toggle && menu) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    menu.classList.toggle("open", !open);
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

// URL do App da Web do Google Apps Script (termina em /exec).
// Veja google-apps-script/LEIA-ME.md. Enquanto estiver vazia, o formulário não envia nada.
const ASSOCIATION_FORM_ENDPOINT = "";

const associationForm = document.querySelector(".association-form");
if (associationForm) {
  const note = associationForm.querySelector(".form-note");
  const submitButton = associationForm.querySelector('button[type="submit"]');
  const otherAmount = associationForm.querySelector(".other-amount");
  const otherAmountInput = otherAmount && otherAmount.querySelector("input");
  const fallbackMessage = "Não foi possível enviar agora. Tente novamente em instantes ou fale conosco pelo WhatsApp (17) 93500-8164.";

  const showNote = (text, type) => {
    note.textContent = text;
    note.classList.toggle("is-error", type === "error");
    note.classList.toggle("is-success", type === "success");
  };

  associationForm.querySelectorAll('input[name="contribuicao"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      const isOther = associationForm.querySelector('input[name="contribuicao"]:checked').value === "outro";
      otherAmount.hidden = !isOther;
      otherAmountInput.required = isOther;
      if (!isOther) otherAmountInput.value = "";
    });
  });

  associationForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!ASSOCIATION_FORM_ENDPOINT) {
      showNote("O canal de envio será disponibilizado em breve. Enquanto isso, entre em contato pelo WhatsApp para manifestar seu interesse.");
      return;
    }

    const originalLabel = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Enviando…";
    showNote("");

    try {
      const response = await fetch(ASSOCIATION_FORM_ENDPOINT, {
        method: "POST",
        body: new URLSearchParams(new FormData(associationForm)),
      });
      const result = await response.json();
      if (!result.ok) throw new Error(result.erro || "envio_recusado");

      associationForm.reset();
      otherAmount.hidden = true;
      otherAmountInput.required = false;
      showNote("Solicitação enviada. Obrigado! Entraremos em contato para orientar os próximos passos.", "success");
    } catch (error) {
      showNote(fallbackMessage, "error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalLabel;
    }
  });
}
