// Reference backend webhook & transaction verification handler for Flutterwave (Node/serverless).
// NEVER place FLW_SECRET_KEY or FLW_SECRET_HASH in browser/frontend code.

export async function verifyFlutterwaveTransaction(transactionId, expectedAmountGhs, secretKey) {
  if (!transactionId || !secretKey) {
    return { verified: false, reason: "Missing transactionId or server FLW_SECRET_KEY" };
  }
  const url = `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    return { verified: false, reason: `Flutterwave verify HTTP ${res.status}` };
  }
  const payload = await res.json();
  const data = payload?.data;
  const amountOk = Number(data?.amount) >= Number(expectedAmountGhs);
  const currencyOk = String(data?.currency || "").toUpperCase() === "GHS";
  const statusOk = String(data?.status || "").toLowerCase() === "successful";
  return {
    verified: Boolean(payload?.status === "success" && statusOk && currencyOk && amountOk),
    txRef: data?.tx_ref || null,
    flwRef: data?.flw_ref || null,
    amount: data?.amount ?? null,
    currency: data?.currency ?? null,
  };
}

export function isValidFlutterwaveWebhook(headers, expectedHash) {
  if (!expectedHash) return false;
  const signature = headers?.["verif-hash"] || headers?.["Verif-Hash"] || "";
  return signature.length > 0 && signature === expectedHash;
}