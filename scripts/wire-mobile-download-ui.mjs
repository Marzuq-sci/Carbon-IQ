import fs from "node:fs";
import path from "node:path";

const shellPath = path.join(process.cwd(), "src", "components", "v5", "CarbonIqAppShell.tsx");
if (!fs.existsSync(shellPath)) {
  throw new Error("Missing src/components/v5/CarbonIqAppShell.tsx — run rebuild_carboniq_v5.ps1 first.");
}

let src = fs.readFileSync(shellPath, "utf8");

if (!src.includes("MobileAppDownloadModal")) {
  src = src.replace(
    'import SosStrandedDrawer from "@/components/v5/SosStrandedDrawer";',
    'import SosStrandedDrawer from "@/components/v5/SosStrandedDrawer";\nimport MobileAppDownloadModal from "@/components/v5/MobileAppDownloadModal";'
  );

  src = src.replace(
    "const [sosOpen, setSosOpen] = useState<boolean>(false);",
    "const [sosOpen, setSosOpen] = useState<boolean>(false);\n  const [appModalOpen, setAppModalOpen] = useState<boolean>(false);"
  );

  src = src.replace(
    'onClick={openTravelFinland}\n              className="h-9 rounded-xl bg-[#FFCC00] px-2.5 text-xs font-black text-slate-950 shadow-xs transition hover:bg-[#f2c200]"\n            >\n              Travel\n            </button>',
    'onClick={openTravelFinland}\n              className="h-9 rounded-xl bg-[#FFCC00] px-2.5 text-xs font-black text-slate-950 shadow-xs transition hover:bg-[#f2c200]"\n            >\n              Travel\n            </button>\n            <button\n              type="button"\n              onClick={() => setAppModalOpen(true)}\n              className="h-9 rounded-xl border border-[#FFCC00]/60 bg-[#003399] px-2.5 text-xs font-black text-[#FFCC00] shadow-xs transition hover:bg-[#0044B8]"\n            >\n              Get App\n            </button>'
  );

  src = src.replace(
    "<SosStrandedDrawer open={sosOpen} onClose={() => setSosOpen(false)} onNotify={setToast} />",
    "<SosStrandedDrawer open={sosOpen} onClose={() => setSosOpen(false)} onNotify={setToast} />\n      <MobileAppDownloadModal open={appModalOpen} nightMode={nightMode} onClose={() => setAppModalOpen(false)} onNotify={setToast} />"
  );

  fs.writeFileSync(shellPath, src, "utf8");
  console.log("Wired Get App (APK + iOS) button and modal into CarbonIqAppShell.tsx.");
} else {
  console.log("MobileAppDownloadModal already wired into CarbonIqAppShell.tsx.");
}