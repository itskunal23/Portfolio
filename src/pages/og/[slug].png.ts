import type { APIRoute } from "astro";
import sharp from "sharp";
import { projects } from "~/data/projects";

export function getStaticPaths() {
  return projects.map((p) => ({ params: { slug: p.slug }, props: { project: p } }));
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function wrap(text: string, max: number, lines: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if ((line + " " + word).trim().length > max) {
      out.push(line);
      line = word;
    } else line = (line + " " + word).trim();
  }
  if (line) out.push(line);
  if (out.length > lines) {
    out.length = lines;
    out[lines - 1] = out[lines - 1]!.replace(/[\s.,;:]*\S*$/, "") + "…";
  }
  return out;
}

export const GET: APIRoute = async ({ props }) => {
  const p = (props as { project: (typeof projects)[number] }).project;
  const title = wrap(p.title, 26, 3);
  const body = wrap(p.plain, 58, 3);
  const font = "Helvetica, Arial, 'DejaVu Sans', sans-serif";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0b0b0d"/>
  <rect x="0" y="0" width="12" height="630" fill="#0a84ff"/>
  <text x="80" y="110" font-family="${font}" font-size="26" font-weight="600" fill="#0a84ff">CASE STUDY · ${esc(p.org.toUpperCase())}</text>
  ${title.map((l, i) => `<text x="80" y="${200 + i * 76}" font-family="${font}" font-size="68" font-weight="700" fill="#ffffff">${esc(l)}</text>`).join("\n  ")}
  ${body.map((l, i) => `<text x="80" y="${200 + title.length * 76 + 20 + i * 42}" font-family="${font}" font-size="30" fill="#a1a1a6">${esc(l)}</text>`).join("\n  ")}
  <text x="80" y="570" font-family="${font}" font-size="28" font-weight="600" fill="#ffffff">Kunal Goenka</text>
  <text x="310" y="570" font-family="${font}" font-size="28" fill="#a1a1a6">AI Engineer at Boeing</text>
</svg>`;
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
