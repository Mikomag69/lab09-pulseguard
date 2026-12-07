"use strict";
const form = document.querySelector("#contact-form");
const statusLine = document.querySelector("#form-status");
document.querySelectorAll("[data-plan]").forEach(link => link.addEventListener("click", () => {
  document.querySelector("#plan").value = link.dataset.plan;
}));
if (form) {
  form.querySelector("button[type=submit]").disabled = false;
  // Fail closed without JavaScript too: prevent an accidental GET of private data.
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const endpoint = window.PULSEGUARD_CONFIG?.formEndpoint || "";
    if (!/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint)) {
      statusLine.textContent = "Delivery is not connected yet. Your message has not been sent. The project owner must configure a verified form endpoint.";
      return;
    }
    if (form.elements._gotcha.value) {
      statusLine.textContent = "This submission could not be accepted.";
      return;
    }
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    statusLine.textContent = "Sending your request…";
    try {
      const response = await fetch(endpoint, {method:"POST", body:new FormData(form), headers:{Accept:"application/json"}});
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.errors?.map(item => item.message).join(" ") || "Please retry or check the form service.");
      statusLine.textContent = "Your demo request has been sent successfully.";
      form.reset();
    } catch (error) {
      statusLine.textContent = `Delivery was not confirmed. ${error.message}`;
    } finally { button.disabled = false; }
  });
}
