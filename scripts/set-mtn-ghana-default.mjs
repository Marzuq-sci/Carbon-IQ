import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const momoPath = path.join(root, "src", "components", "MomoCheckoutFulfillment.tsx");
if (!fs.existsSync(momoPath)) {
  console.error("ERROR: src/components/MomoCheckoutFulfillment.tsx not found.");
  process.exit(1);
}

let m = fs.readFileSync(momoPath, "utf8");

m = m.replace(
  /const \[provider,\s*setProvider\]\s*=\s*useState<string>\([^)]*\);/,
  'const [provider, setProvider] = useState<string>("MTN MoMo Ghana");'
);

m = m.replace(
  'const [phone, setPhone] = useState<string>("024 555 0194");',
  'const [phone, setPhone] = useState<string>("0597212322");'
);

fs.writeFileSync(momoPath, m, "utf8");
console.log("Set default MoMo provider to MTN MoMo Ghana and payee number 0597212322.");