import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const onboardingPath = path.join(root, "src", "components", "NewUserOnboarding.tsx");
const navbarPath = path.join(root, "src", "components", "TopRegionNavBar.tsx");

// A. Update NewUserOnboarding.tsx: remove fixed bottom-left button and listen for `ciq-open-onboarding` event
if (fs.existsSync(onboardingPath)) {
  let o = fs.readFileSync(onboardingPath, "utf8");

  if (!o.includes("ciq-open-onboarding")) {
    o = o.replace(
      "    setHydrated(true);\n  }, []);",
      `    setHydrated(true);
    const onOpenGuide = () => {
      setStep(0);
      setOpen(true);
    };
    window.addEventListener("ciq-open-onboarding", onOpenGuide);
    return () => window.removeEventListener("ciq-open-onboarding", onOpenGuide);
  }, []);`
    );
  }

  // Remove the fixed bottom-left Guide launcher button so it never overlaps ! SOS Save Me
  o = o.replace(
    /\s*\{\/\*[^*]*bottom-left launcher[^*]*\*\/\}\s*<button[\s\S]*?aria-label="Open Multi-Region New User Guide"[\s\S]*?<\/button>/,
    ""
  );
  o = o.replace(
    /\s*<button[\s\S]*?aria-label="Open New User Onboarding Guide"[\s\S]*?<\/button>/,
    ""
  );

  // Move jumpNotice toast slightly higher so it never covers SOS button either
  o = o.replace("bottom-20 left-5", "bottom-24 left-5");

  fs.writeFileSync(onboardingPath, o, "utf8");
  console.log("Cleared bottom-left corner in NewUserOnboarding.tsx for ! SOS Save Me.");
}

// B. Add compact Guide button into TopRegionNavBar.tsx
if (fs.existsSync(navbarPath)) {
  let n = fs.readFileSync(navbarPath, "utf8");
  if (!n.includes("ciq-open-onboarding")) {
    const guideBtn = `          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("ciq-open-onboarding"));
              }
            }}
            aria-label="Open New User Guide"
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#FFCC00]/75 bg-[#001642] px-2.5 py-1 text-xs font-bold text-[#FFCC00] transition hover:bg-[#003399] hover:text-white"
          >
            <span aria-hidden="true">★</span>
            <span>Guide</span>
          </button>

`;
    n = n.replace(
      '          <button\n            type="button"\n            onClick={handleToggleTheme}',
      guideBtn + '          <button\n            type="button"\n            onClick={handleToggleTheme}'
    );
    fs.writeFileSync(navbarPath, n, "utf8");
    console.log("Added ★ Guide button to sticky TopRegionNavBar.tsx.");
  }
}