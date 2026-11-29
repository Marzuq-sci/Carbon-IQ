import fs from "node:fs";
import path from "node:path";

const momoPath = path.join(process.cwd(), "src", "components", "MomoCheckoutFulfillment.tsx");
if (!fs.existsSync(momoPath)) {
  console.error("ERROR: src/components/MomoCheckoutFulfillment.tsx not found.");
  process.exit(1);
}

let src = fs.readFileSync(momoPath, "utf8");

src = src.replace(
  /Enter 4-6 Digit MoMo Prompt Code:/g,
  "Test / Reference Code (4-6 digits):"
);

src = src.replace(
  /Authorize, Issue Receipt &amp; Fulfill/g,
  "Record Test/Ref &amp; Fulfill Local Pass"
);

const ussdNote = `          <p className="ciq-note" style={{ marginTop: 6 }}>
            <strong>Live USSD / Gateway Note:</strong> Never enter your real MTN MoMo PIN in a browser form. For real settlement to <strong>MARZUQ YUSSIF ETSIE ADAM (0597212322)</strong>, either complete payment via a backend payment gateway USSD prompt or dial <code>*170#</code> on MTN Ghana and confirm your PIN on your handset.
          </p>`;

if (!src.includes("Live USSD / Gateway Note:")) {
  src = src.replace(
    '          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>',
    ussdNote + '\n          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>'
  );
}

fs.writeFileSync(momoPath, src, "utf8");
console.log("Updated MomoCheckoutFulfillment.tsx with clear test/reference code label and live *170# / gateway USSD guidance.");