import fs from "node:fs";
import path from "node:path";

const compPath = path.join(process.cwd(), "src", "components", "QuantumCarbonOptimizer.tsx");
if (!fs.existsSync(compPath)) {
  console.error("ERROR: src/components/QuantumCarbonOptimizer.tsx not found.");
  process.exit(1);
}

let src = fs.readFileSync(compPath, "utf8");
src = src.replace(/^\uFEFF/, "");

// Remove any stray "use client" lines not at the very top
src = src.replace(/^\s*["']use client["'];?\s*\r?\n/gm, "");
src = '"use client";\n\n' + src.trimStart();

fs.writeFileSync(compPath, src, "utf8");
console.log('Ensured "use client"; is at line 1 of src/components/QuantumCarbonOptimizer.tsx.');