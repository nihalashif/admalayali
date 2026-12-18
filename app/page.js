import fs from "fs";
import path from "path";
import RunScripts from "../components/RunScripts";
import SiteMotion from "../components/SiteMotion";
import AboutCard from "../components/AboutCard";

// Each section is a plain HTML file in /sections — edit those to change content.
// bg: "gradient" (default) | "black". Page width is set once, in app/globals.css (--page, --gutter).
const SECTIONS = [
  { file: "00-header.html", bg: "black" },
  { file: "01-hero.html", spacer: true },
  { file: "02-about.html" },
  { file: "03-brands.html" },
  { file: "04-certificates.html", id: "work" },
  { file: "05-experience.html" },
  { file: "06-connect.html" },
  { file: "07-insights.html" },
  { file: "08-services.html", id: "services" },
  { file: "11-faq.html" },
  { file: "12-final-cta.html" },
  { file: "13-footer.html", bg: "black" },
];

function load(file) {
  const raw = fs.readFileSync(path.join(process.cwd(), "sections", file), "utf8");
  const scripts = [];
  const html = raw.replace(/<script>([\s\S]*?)<\/script>/g, (_, code) => {
    scripts.push(code);
    return "";
  });
  return { html, scripts };
}

export default function Home() {
  const allScripts = [];
  const floating = load("14-floating.html");
  allScripts.push(...floating.scripts);

  return (
    <>
      {SECTIONS.map((s) => {
        const { html, scripts } = load(s.file);
        allScripts.push(...scripts);
        return (
          <section
            key={s.file}
            id={s.id}
            className={`el-section ${s.bg === "black" ? "el-black" : ""}`}
          >
            <div className="el-container">
              <div className="el-col">
                {s.spacer && <div className="el-spacer" />}
                <div dangerouslySetInnerHTML={{ __html: html }} />
              </div>
            </div>
          </section>
        );
      })}
      <div dangerouslySetInnerHTML={{ __html: floating.html }} />
      <RunScripts scripts={allScripts} />
      <SiteMotion />
      <AboutCard />
    </>
  );
}
