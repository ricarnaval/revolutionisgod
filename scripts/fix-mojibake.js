const fs = require("fs");
const path = require("path");

const fixes = [
  [/Ã³/g, "ó"],
  [/Ã©/g, "é"],
  [/Ã­/g, "í"],
  [/Ãº/g, "ú"],
  [/Ã¡/g, "á"],
  [/Ã±/g, "ñ"],
  [/Ã¼/g, "ü"],
  [/Ã§/g, "ç"],
  [/Â·/g, "·"],
  [/Â¡/g, "¡"],
  [/Â¿/g, "¿"],
  [/Âº/g, "º"],
  [/Â«/g, "«"],
  [/Â»/g, "»"],
  [/â€“/g, "–"],
  [/â€”/g, "—"],
  [/â€™/g, "’"],
  [/â€œ/g, "“"],
  [/â€\x9D/g, "”"],
  [/â€¦/g, "…"],
  [/Ã\x8D/g, "Í"],
  [/Ã‰/g, "É"],
  [/Ãš/g, "Ú"],
  [/Ã‹/g, "Ë"],
  [/Ã‘/g, "Ñ"],
  [/ðŸŽ‰/g, "🎉"],
  [/ðŸŒŸ/g, "✨"],
];

function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p);
    else if (/\.(tsx?|css)$/.test(f)) {
      let s = fs.readFileSync(p, "utf8");
      const before = s;
      for (const [re, rep] of fixes) s = s.replace(re, rep);
      if (s !== before) {
        fs.writeFileSync(p, s);
        console.log("fixed", p);
      }
    }
  }
}

walk("src");
