import fs from "node:fs";
import path from "node:path";

const shellPath = path.join(process.cwd(), "src", "components", "v5", "CarbonIqAppShell.tsx");
if (!fs.existsSync(shellPath)) {
  throw new Error("Missing src/components/v5/CarbonIqAppShell.tsx");
}

let src = fs.readFileSync(shellPath, "utf8");
if (!src.includes('import MultipurposeProofView from "@/components/v5/MultipurposeProofView";')) {
  src = src.replace(
    'import MobileAppDownloadModal from "@/components/v5/MobileAppDownloadModal";',
    'import MobileAppDownloadModal from "@/components/v5/MobileAppDownloadModal";\nimport MultipurposeProofView from "@/components/v5/MultipurposeProofView";'
  );
}
if (!src.includes("const [proofOpen, setProofOpen]")) {
  src = src.replace(
    "const [appModalOpen, setAppModalOpen] = useState<boolean>(false);",
    "const [appModalOpen, setAppModalOpen] = useState<boolean>(false);\n  const [proofOpen, setProofOpen] = useState<boolean>(false);"
  );
}
if (!src.includes("onClick={() => setProofOpen(true)}")) {
  src = src.replace(
    '<span>Get App</span>\n            </button>',
    '<span>Get App</span>\n            </button>\n            <button\n              type="button"\n              onClick={() => setProofOpen(true)}\n              className="inline-flex h-9 items-center gap-1 rounded-xl border border-blue-400/50 bg-blue-950/70 px-2.5 text-xs font-black text-blue-200 shadow-xs transition hover:bg-blue-900/70"\n            >\n              <span>Proof</span>\n            </button>'
  );
}
if (!src.includes("<MultipurposeProofView")) {
  src = src.replace(
    "<SosStrandedDrawer open={sosOpen} onClose={() => setSosOpen(false)} onNotify={setToast} />",
    "<SosStrandedDrawer open={sosOpen} onClose={() => setSosOpen(false)} onNotify={setToast} />\n      <MultipurposeProofView open={proofOpen} nightMode={nightMode} onClose={() => setProofOpen(false)} />"
  );
}
fs.writeFileSync(shellPath, src, "utf8");
console.log("CarbonIqAppShell.tsx verified with MultipurposeProofView.");