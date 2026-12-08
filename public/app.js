(() => {
  "use strict";

  const PRESETS = {
    stripe_us: { label: "Stripe US (2.9% + 0.30)", pct: 2.9, fixed: 0.3 },
    stripe_intl: { label: "Stripe Intl (4.4% + 0.30)", pct: 4.4, fixed: 0.3 },
    paypal_us: { label: "PayPal G&S (2.99% + 0.49)", pct: 2.99, fixed: 0.49 },
    paypal_inv: { label: "PayPal Invoice (3.49% + 0.49)", pct: 3.49, fixed: 0.49 },
    shopify_basic: { label: "Shopify Basic (2.9% + 0.30)", pct: 2.9, fixed: 0.3 },
    etsy: { label: "Etsy Seller (~9.5% + 0.45)", pct: 9.5, fixed: 0.45 },
  };

  const platformSelect = document.getElementById("platformSelect");
  const currencyEl = document.getElementById("currency");
  const amountInput = document.getElementById("amountInput");
  const pctFee = document.getElementById("pctFee");
  const fixedFee = document.getElementById("fixedFee");

  const chargeAmountEl = document.getElementById("chargeAmount");
  const netKeepEl = document.getElementById("netKeep");
  const stdFeeEl = document.getElementById("stdFee");
  const effRateEl = document.getElementById("effRate");
  const revFeeEl = document.getElementById("revFee");
  const compBody = document.getElementById("compBody");

  const fmt = (cur, n) =>
    cur +
    n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  function calcRow(amt, pct, fixed) {
    const r = pct / 100;
    const fee = amt > 0 ? amt * r + fixed : 0;
    const net = Math.max(0, amt - fee);
    const charge = amt > 0 && r < 1 ? (amt + fixed) / (1 - r) : 0;
    const revFee = Math.max(0, charge - amt);
    return { fee, net, charge, revFee };
  }

  function calculate() {
    const cur = currencyEl.value;
    const amt = Math.max(0, parseFloat(amountInput.value) || 0);
    const pct = Math.min(50, Math.max(0, parseFloat(pctFee.value) || 0));
    const fixed = Math.max(0, parseFloat(fixedFee.value) || 0);

    const { fee, net, charge, revFee } = calcRow(amt, pct, fixed);

    chargeAmountEl.textContent = fmt(cur, charge);
    netKeepEl.textContent = fmt(cur, net);
    stdFeeEl.textContent = fmt(cur, fee);
    effRateEl.textContent = `Effective rate: ${amt > 0 ? ((fee / amt) * 100).toFixed(2) : "0.00"}%`;
    revFeeEl.textContent = fmt(cur, revFee);

    compBody.innerHTML = Object.values(PRESETS)
      .map((p) => {
        const res = calcRow(amt, p.pct, p.fixed);
        return `<tr>
          <td>${p.label}</td>
          <td>${fmt(cur, res.fee)}</td>
          <td>${fmt(cur, res.net)}</td>
          <td>${fmt(cur, res.charge)}</td>
        </tr>`;
      })
      .join("");
  }

  platformSelect.addEventListener("change", () => {
    const p = PRESETS[platformSelect.value];
    if (p) {
      pctFee.value = String(p.pct);
      fixedFee.value = String(p.fixed);
    }
    calculate();
  });

  [pctFee, fixedFee].forEach((el) =>
    el.addEventListener("input", () => {
      platformSelect.value = "custom";
      calculate();
    })
  );

  [currencyEl, amountInput].forEach((el) => el.addEventListener("input", calculate));

  const qp = new URLSearchParams(window.location.search);
  const qPlat = qp.get("platform");
  if (qPlat && PRESETS[qPlat]) {
    platformSelect.value = qPlat;
    pctFee.value = String(PRESETS[qPlat].pct);
    fixedFee.value = String(PRESETS[qPlat].fixed);
  }
  const qAmt = qp.get("amount");
  if (qAmt && !isNaN(Number(qAmt))) {
    amountInput.value = qAmt;
  }
  calculate();
})();
