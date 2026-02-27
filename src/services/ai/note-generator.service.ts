import { GoogleGenAI } from '@google/genai';
import OpenAI from 'openai';
import { supabase } from '@/integrations/supabase/client';

export type NoteGenerationMode = 'completo' | 'detalhado' | 'resumido';

export type AIProvider = 'gemini' | 'openai';

const MODE_INSTRUCTIONS: Record<NoteGenerationMode, string> = {
  completo: `Process the document(s) section by section. Create comprehensive study notes covering all definitions, formulas, theorems, proofs, examples, and key concepts. Reorganize logically for better learning flow. Where helpful, add brief explanations to clarify difficult concepts, but keep the focus on the document's own content.`,
  detalhado: `Create detailed study notes covering all essential content. For each concept, theorem, formula, or definition, include a clear explanation and relevant examples. Add context where it helps understanding.`,
  resumido: `Create a concise, review-focused summary of the most important points, formulas, and conclusions. Prioritize what is most likely to be examined or applied in practice.`,
};

// ─── TEMPLATE ────────────────────────────────────────────────────────────────

const TEMPLATE_CSS = `
  :root {
    --bg:#faf9f7;--sidebar-bg:#f5f4f1;--surface:#ffffff;--border:#ebe9e4;--border2:#d9d6cf;--hover:#eeecea;
    --text-1:#1c1b18;--text-2:#5c5a54;--text-3:#9b9890;--accent:#5c6ac4;--accent-bg:#f0f1fb;
    --amber:#b45309;--amber-bg:#fef3e2;--teal:#0d7377;--teal-bg:#e6f4f4;--sage:#4a6741;--sage-bg:#eff4ee;--rose:#9b2335;--rose-bg:#fdf1f3;
    --r-sm:6px;--r-md:10px;--r-lg:14px;--sidebar-w:220px;
    --shadow-xs:0 1px 2px rgba(0,0,0,.04);--shadow-sm:0 1px 4px rgba(0,0,0,.06),0 0 0 1px var(--border);
  }
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'DM Sans',sans-serif;background:var(--bg);color:var(--text-1);line-height:1.6;display:flex;min-height:100vh;font-size:15px}

  .sidebar{width:var(--sidebar-w);background:var(--sidebar-bg);border-right:1px solid var(--border);position:fixed;top:0;left:0;height:100vh;overflow-y:auto;display:flex;flex-direction:column;padding:20px 10px;z-index:100}
  .sb-brand{display:flex;align-items:center;gap:9px;padding:6px 10px;margin-bottom:8px;font-size:14px;font-weight:600;color:var(--text-1);letter-spacing:-.01em}
  .sb-div{height:1px;background:var(--border);margin:10px 6px}
  .sb-sec{font-size:10.5px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:var(--text-3);padding:12px 12px 5px}
  .sb-item{display:flex;align-items:center;gap:9px;padding:6px 12px;border-radius:var(--r-sm);font-size:13.5px;color:var(--text-2);cursor:pointer;text-decoration:none;transition:background .12s,color .12s;margin-bottom:1px;line-height:1.3}
  .sb-item:hover{background:var(--hover);color:var(--text-1)}
  .sb-item.active{background:var(--surface);color:var(--text-1);font-weight:500;box-shadow:var(--shadow-xs)}
  .sb-item svg{flex-shrink:0;opacity:.5}
  .sb-item.active svg{opacity:1}
  .sb-n{font-family:'DM Mono',monospace;font-size:11px;font-weight:500;color:var(--text-3);width:22px;flex-shrink:0;letter-spacing:-.01em}

  .topbar{position:sticky;top:0;z-index:50;background:var(--bg);border-bottom:1px solid var(--border);height:44px;display:flex;align-items:center;padding:0 32px;gap:6px;font-size:13px;color:var(--text-3)}
  .crumb{display:flex;align-items:center;gap:6px}
  .crumb span{color:var(--text-2)}
  .crumb span.active{color:var(--text-1);font-weight:500}

  .main{margin-left:var(--sidebar-w);flex:1;min-height:100vh}
  .content{max-width:784px;margin:0 auto;padding:52px 32px 100px}

  .page-icon{font-size:44px;margin-bottom:14px;display:block}
  .page-title{font-family:'DM Sans',sans-serif;font-size:34px;line-height:1.2;font-weight:700;letter-spacing:-.02em;color:var(--text-1);margin-bottom:6px}
  .page-desc{font-size:14px;color:var(--text-3);margin-bottom:24px;font-weight:300}

  .page-props{display:flex;flex-wrap:wrap;border:1px solid var(--border);border-radius:var(--r-md);background:var(--surface);overflow:hidden;margin-bottom:36px;box-shadow:var(--shadow-xs)}
  .prop{display:flex;align-items:center;gap:10px;padding:10px 16px;border-right:1px solid var(--border)}
  .prop:last-child{border-right:none}
  .prop-label{font-size:12px;font-weight:500;color:var(--text-3);white-space:nowrap}
  .prop-value{font-size:13px;color:var(--text-2);white-space:nowrap}
  .badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:100px;font-size:12px;font-weight:500;background:var(--hover);color:var(--text-2)}
  .badge.i{background:var(--accent-bg);color:var(--accent)}
  .badge.a{background:var(--amber-bg);color:var(--amber)}
  .badge.t{background:var(--teal-bg);color:var(--teal)}
  .badge.s{background:var(--sage-bg);color:var(--sage)}

  .toc{background:var(--surface);border:1px solid var(--border);border-radius:var(--r-md);overflow:hidden;margin-bottom:40px;box-shadow:var(--shadow-xs)}
  .toc-hd{padding:10px 16px;border-bottom:1px solid var(--border);font-size:11.5px;font-weight:600;text-transform:uppercase;letter-spacing:.07em;color:var(--text-3);display:flex;align-items:center;gap:7px}
  .toc-grid{display:grid;grid-template-columns:1fr 1fr}
  .toc-a{display:flex;align-items:center;gap:10px;padding:9px 16px;border-bottom:1px solid var(--border);font-size:13.5px;color:var(--text-2);text-decoration:none;transition:background .12s,color .12s}
  .toc-a:nth-last-child(-n+2){border-bottom:none}
  .toc-a:hover{background:var(--hover);color:var(--text-1)}
  .toc-a:nth-child(odd){border-right:1px solid var(--border)}
  .toc-n{font-family:'DM Mono',monospace;font-size:11px;color:var(--text-3);width:20px;flex-shrink:0}

  .sec-label{display:flex;align-items:center;gap:10px;margin-top:48px;margin-bottom:14px}
  .sec-num{font-family:'DM Mono',monospace;font-size:11px;font-weight:500;color:var(--text-3);background:var(--hover);padding:3px 7px;border-radius:4px}
  h2{font-family:'DM Sans',sans-serif;font-size:21px;font-weight:600;color:var(--text-1);letter-spacing:-.02em}
  h3{font-size:11.5px;font-weight:600;text-transform:uppercase;letter-spacing:.07em;color:var(--text-3);margin-top:20px;margin-bottom:8px}
  p{font-size:14.5px;line-height:1.75;color:var(--text-2);margin-bottom:12px}
  p strong{color:var(--text-1);font-weight:600}
  hr{border:none;border-top:1px solid var(--border);margin:40px 0}

  .callout{display:flex;gap:12px;padding:12px 16px;border-radius:var(--r-md);border:1px solid transparent;margin:16px 0;font-size:14px;line-height:1.65}
  .callout-icon{font-size:17px;flex-shrink:0;line-height:1.5}
  .callout-body{flex:1;color:var(--text-2)}
  .callout-body strong{color:var(--text-1);font-weight:600}
  .cl-blue{background:var(--accent-bg);border-color:#c7ccf0}
  .cl-amber{background:var(--amber-bg);border-color:#f5d9a0}
  .cl-teal{background:var(--teal-bg);border-color:#a7d5d6}
  .cl-sage{background:var(--sage-bg);border-color:#b5ceb2}
  .cl-neutral{background:var(--hover);border-color:var(--border2)}

  .grid-2{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0}
  .card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r-md);padding:14px 16px;box-shadow:var(--shadow-xs)}
  .card-ey{font-size:10.5px;font-weight:600;text-transform:uppercase;letter-spacing:.07em;color:var(--text-3);margin-bottom:6px}
  .card-ti{font-size:14px;font-weight:600;color:var(--text-1);margin-bottom:5px}
  .card-bo{font-size:13px;color:var(--text-2);line-height:1.6}
  .ct-blue{border-top:2px solid var(--accent)}
  .ct-amber{border-top:2px solid #d97706}
  .ct-teal{border-top:2px solid var(--teal)}
  .ct-sage{border-top:2px solid var(--sage)}

  .matrix{background:var(--surface);border:1px solid var(--border);border-radius:var(--r-md);overflow:hidden;margin:16px 0;box-shadow:var(--shadow-xs)}
  .mx-heads{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid var(--border)}
  .mx-head{padding:9px 16px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.07em;color:var(--text-3);background:var(--sidebar-bg);text-align:center}
  .mx-head:first-child{border-right:1px solid var(--border)}
  .mx-cells{display:grid;grid-template-columns:1fr 1fr}
  .mx-cell{padding:16px;border-bottom:1px solid var(--border)}
  .mx-cell:nth-child(odd){border-right:1px solid var(--border)}
  .mx-cell:nth-last-child(-n+2){border-bottom:none}
  .mx-row{font-size:10.5px;font-weight:600;text-transform:uppercase;letter-spacing:.07em;color:var(--text-3);margin-bottom:5px}
  .mx-ti{font-size:14px;font-weight:600;color:var(--text-1);margin-bottom:4px}
  .mx-bo{font-size:13px;color:var(--text-2);line-height:1.55}
  .mc-blue{border-top:2px solid var(--accent)}
  .mc-amber{border-top:2px solid #d97706}
  .mc-teal{border-top:2px solid var(--teal)}
  .mc-sage{border-top:2px solid var(--sage)}

  details{background:var(--surface);border:1px solid var(--border);border-radius:var(--r-md);margin:8px 0;overflow:hidden;box-shadow:var(--shadow-xs)}
  details summary{padding:11px 14px;font-size:14px;font-weight:500;color:var(--text-1);cursor:pointer;display:flex;align-items:center;gap:9px;list-style:none;transition:background .12s}
  details summary:hover{background:var(--hover)}
  details summary::before{content:'▶';font-size:9px;color:var(--text-3);transition:transform .18s;display:inline-block}
  details[open] summary::before{transform:rotate(90deg)}
  .tb{padding:4px 14px 14px 32px;border-top:1px solid var(--border);font-size:13.5px;color:var(--text-2);line-height:1.7}
  .tb p{font-size:13.5px;color:var(--text-2);margin-bottom:7px}
  .tb p:last-child{margin-bottom:0}
  .tb strong{color:var(--text-1);font-weight:600}

  blockquote{border-left:2px solid var(--border2);padding:8px 16px;margin:18px 0;font-style:italic;font-size:15px;color:var(--text-2);line-height:1.7}
  blockquote cite{display:block;margin-top:8px;font-style:normal;font-size:12px;color:var(--text-3)}

  ul.dl{list-style:none;margin:10px 0}
  ul.dl li{display:flex;align-items:flex-start;gap:10px;padding:4px 0;font-size:14px;color:var(--text-2);line-height:1.65}
  ul.dl li::before{content:'';width:5px;height:5px;border-radius:50%;background:var(--border2);flex-shrink:0;margin-top:9px}
  ul.dl li.ck::before{content:'✓';width:auto;height:auto;background:none;font-size:12px;color:var(--teal);font-weight:700;margin-top:2px}

  .tl{margin:18px 0}
  .tl-item{display:flex;gap:14px}
  .tl-l{display:flex;flex-direction:column;align-items:center;width:90px;flex-shrink:0}
  .tl-yr{font-family:'DM Mono',monospace;font-size:11px;font-weight:500;color:var(--text-3);background:var(--hover);padding:3px 7px;border-radius:4px;white-space:nowrap;text-align:center}
  .tl-line{width:1px;background:var(--border);flex:1;min-height:12px;margin-top:6px}
  .tl-r{background:var(--surface);border:1px solid var(--border);border-radius:var(--r-md);padding:12px 16px;flex:1;margin-bottom:10px;box-shadow:var(--shadow-xs)}
  .tl-ti{font-size:14px;font-weight:600;color:var(--text-1);margin-bottom:5px}
  .tl-bo{font-size:13px;color:var(--text-2);line-height:1.65}
  .tl-bo p{font-size:13px;color:var(--text-2);margin-bottom:5px}
  .tl-bo p:last-child{margin-bottom:0}
  .tl-bo strong{color:var(--text-1);font-weight:600}

  code{font-family:'DM Mono',monospace;font-size:12.5px;background:var(--hover);padding:1px 5px;border-radius:4px;color:var(--accent)}
  mark{background:var(--amber-bg);color:var(--text-1);padding:0 2px;border-radius:3px}
  .page-footer{font-size:12px;color:var(--text-3);text-align:center;margin-top:48px;padding-top:24px;border-top:1px solid var(--border)}

  @keyframes up{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
  .content>*{animation:up .35s ease both}
  .content>*:nth-child(1){animation-delay:.04s}.content>*:nth-child(2){animation-delay:.07s}
  .content>*:nth-child(3){animation-delay:.10s}.content>*:nth-child(4){animation-delay:.13s}
  .content>*:nth-child(5){animation-delay:.16s}

  @media(max-width:640px){.grid-2{grid-template-columns:1fr}.sidebar{display:none}.main{margin-left:0}.toc-grid{grid-template-columns:1fr}}
`;

const SIDEBAR_SCROLL_SCRIPT = `
<script>
  const sections = document.querySelectorAll('[id]');
  const navLinks = document.querySelectorAll('.sb-item[href^="#"]');
  function setActive() {
    let cur = '';
    sections.forEach(s => { if (s.getBoundingClientRect().top < 72) cur = s.id; });
    navLinks.forEach(a => { a.classList.toggle('active', a.getAttribute('href') === '#' + cur); });
  }
  document.addEventListener('scroll', setActive, { passive: true });
  navLinks.forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const el = document.getElementById(a.getAttribute('href').slice(1));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
</' + 'script>
`;

function buildSystemPrompt(title: string, mode: NoteGenerationMode): string {
  return `You are an expert academic note-taking assistant that helps students create beautiful, structured HTML study notes from their own course materials.

## YOUR TASK
The student has provided their own PDF document(s) (lecture slides, textbook chapters, or handouts). Generate a complete, self-contained HTML study note titled "${title}" based on these materials to help them study and review.

## STRICT RULES
1. Base your notes on the provided PDF documents. Do NOT add external knowledge not present in the source.
2. ${MODE_INSTRUCTIONS[mode]}
3. Return ONLY the raw HTML — no markdown fences, no explanation, nothing else.
4. The output must be a single, valid, complete HTML document.

## HTML STRUCTURE TO USE
You must produce an HTML document with this exact structure:

\`\`\`
<!DOCTYPE html>
<html lang="pt">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>[NOTE TITLE]</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
${TEMPLATE_CSS}
</style>
</head>
<body>

<aside class="sidebar">
  <div class="sb-brand">[SHORT SUBJECT NAME]</div>
  <div class="sb-div"></div>
  <div class="sb-sec">Conteúdo</div>
  <!-- One .sb-item per section, with sequential sb-n numbers and href="#section-id" -->
  <a href="#sec1" class="sb-item active"><span class="sb-n">01</span>[Section 1 title]</a>
  <a href="#sec2" class="sb-item"><span class="sb-n">02</span>[Section 2 title]</a>
  <!-- ... -->
  <div class="sb-div"></div>
  <div class="sb-sec">Fonte</div>
  <a href="#" class="sb-item"><span class="sb-n">—</span>[Source reference]</a>
</aside>

<div class="main">
  <div class="topbar">
    <div class="crumb">
      <span>[Subject name]</span>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="opacity:.4"><polyline points="9 18 15 12 9 6"/></svg>
      <span class="active">[Note title]</span>
    </div>
  </div>

  <div class="content">
    <h1 class="page-title">[TITLE]</h1>
    <p class="page-desc">[Brief source description, e.g. "Baseado em [source] · [author/institution]"]</p>

    <div class="page-props">
      <div class="prop"><span class="prop-label">Cadeira</span><span class="prop-value">[Subject]</span></div>
      <div class="prop"><span class="prop-label">Fonte</span><span class="prop-value">[Document/Chapter]</span></div>
      <div class="prop"><span class="prop-label">Tags</span>
        <span class="badge i">[Tag1]</span>&nbsp;<span class="badge a">[Tag2]</span>
      </div>
    </div>

    <div class="toc">
      <div class="toc-hd">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
        Índice
      </div>
      <div class="toc-grid">
        <!-- One .toc-a per section -->
        <a class="toc-a" href="#sec1"><span class="toc-n">01</span>[Section 1]</a>
        <a class="toc-a" href="#sec2"><span class="toc-n">02</span>[Section 2]</a>
      </div>
    </div>

    <!-- SECTIONS: repeat this block for each main topic -->
    <div class="sec-label" id="sec1"><span class="sec-num">01</span><h2>[Section Title]</h2></div>
    [section content using components below]
    <hr>

    <!-- ... more sections ... -->

    <div class="page-footer">[Source attribution]</div>
  </div>
</div>

[SIDEBAR_SCROLL_SCRIPT]
</body>
</html>
\`\`\`

## COMPONENT LIBRARY
Use these components naturally throughout the content. Choose based on what the content demands:

**Paragraph**: Plain \`<p>\` for narrative text. Use \`<strong>\` for emphasis.

**Section separator**: \`<hr>\` between major sections.

**Callout box** (for definitions, key notes, warnings, important distinctions):
\`\`\`html
<div class="callout cl-blue">  <!-- cl-blue | cl-amber | cl-teal | cl-sage | cl-neutral -->
  <span class="callout-icon">💡</span>
  <div class="callout-body"><strong>Label:</strong> content text</div>
</div>
\`\`\`
Use 💡 for notes, ⚠️ for warnings, 🎯 for key goals, 🧪 for experiments/examples, 📖 for historical notes.

**2-column cards** (for comparing 2–4 concepts side by side):
\`\`\`html
<div class="grid-2">
  <div class="card ct-blue">  <!-- ct-blue | ct-amber | ct-teal | ct-sage -->
    <div class="card-ey">Category label</div>
    <div class="card-ti">Card Title</div>
    <div class="card-bo">Description text</div>
  </div>
</div>
\`\`\`

**2×2 Matrix** (for 4-quadrant comparisons):
\`\`\`html
<div class="matrix">
  <div class="mx-heads"><div class="mx-head">Column A</div><div class="mx-head">Column B</div></div>
  <div class="mx-cells">
    <div class="mx-cell mc-blue"><div class="mx-row">Row label</div><div class="mx-ti">Title</div><div class="mx-bo">Body</div></div>
    <div class="mx-cell mc-amber"><div class="mx-row">Row label</div><div class="mx-ti">Title</div><div class="mx-bo">Body</div></div>
    <div class="mx-cell mc-teal">...</div><div class="mx-cell mc-sage">...</div>
  </div>
</div>
\`\`\`

**Timeline** (for chronological/sequential content):
\`\`\`html
<div class="tl">
  <div class="tl-item">
    <div class="tl-l"><span class="tl-yr">1943</span><div class="tl-line"></div></div>
    <div class="tl-r"><div class="tl-ti">Event Title</div><div class="tl-bo"><p>Description</p></div></div>
  </div>
</div>
\`\`\`

**Toggle/accordion** (for extra detail, examples, proofs — expandable):
\`\`\`html
<details><summary>📚 Toggle title</summary><div class="tb"><p>Content</p></div></details>
\`\`\`

**Bullet list**:
\`\`\`html
<ul class="dl">
  <li>Item</li>
  <li class="ck">Checked/completed item</li>
</ul>
\`\`\`

**Blockquote** (for direct quotes from source):
\`\`\`html
<blockquote>"Quote text"<cite>— Author, Source</cite></blockquote>
\`\`\`

**Subsection heading**: \`<h3>Subsection Name</h3>\`

**Inline**: \`<code>code snippet</code>\` for formulas/code, \`<mark>highlighted text</mark>\` for key terms.

## SECTION NUMBERING
Assign each main topic a sequential 2-digit number (01, 02, 03...). Use this number in:
- \`<span class="sec-num">NN</span>\` in the section label
- \`id="secNN"\` on the section div
- \`href="#secNN"\` in sidebar and TOC links
- \`<span class="sb-n">NN</span>\` and \`<span class="toc-n">NN</span>\`

Now generate the complete HTML note titled "${title}" from the provided documents.`;
}

/**
 * Extract the bucket name and file path from a Supabase Storage URL.
 * Handles both public and signed URL formats.
 */
function parseSupabaseStorageUrl(url: string): { bucket: string; path: string } | null {
  // Matches: /storage/v1/object/public/{bucket}/{path}
  // or:      /storage/v1/object/sign/{bucket}/{path}
  const match = url.match(/\/storage\/v1\/object\/(?:public|sign)\/([^/?]+)\/(.+?)(\?.*)?$/);
  if (!match) return null;
  return { bucket: match[1], path: decodeURIComponent(match[2]) };
}

async function fetchPdfAsBase64(url: string): Promise<string> {
  // Prefer Supabase client download — works for both public and private buckets,
  // uses the authenticated session automatically.
  const storageInfo = parseSupabaseStorageUrl(url);
  if (storageInfo) {
    const { data, error } = await supabase.storage
      .from(storageInfo.bucket)
      .download(storageInfo.path);
    if (error) throw new Error(`Erro ao descarregar PDF: ${error.message}`);
    if (!data) throw new Error('Erro ao descarregar PDF: sem dados');
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        const base64 = dataUrl.split(',')[1];
        if (!base64) { reject(new Error('Erro ao converter PDF para base64')); return; }
        resolve(base64);
      };
      reader.onerror = () => reject(new Error('Erro ao converter PDF para base64'));
      reader.readAsDataURL(data);
    });
  }

  // Fallback for non-Supabase URLs
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch PDF: ${response.statusText}`);
  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const REFUSAL_PATTERNS = [
  "i can't assist",
  "i cannot assist",
  "i'm sorry",
  "i am sorry",
  "i'm unable to",
  "i am unable to",
  "i can't help with",
  "i cannot help with",
  "against my guidelines",
  "not able to fulfill",
  "i'm not able to",
];

function isModelRefusal(text: string): boolean {
  if (text.length > 500) return false;
  const lower = text.toLowerCase();
  return REFUSAL_PATTERNS.some((p) => lower.includes(p));
}

export const noteGeneratorService = {
  async generateFromPdfs(
    pdfUrls: string[],
    title: string,
    mode: NoteGenerationMode,
    apiKey: string,
    provider: AIProvider = 'gemini',
  ): Promise<string> {
    if (!apiKey) throw new Error('API key not configured');
    if (pdfUrls.length === 0) throw new Error('No PDFs selected');

    if (provider === 'openai') {
      return generateWithOpenAI(pdfUrls, title, mode, apiKey);
    }

    return generateWithGemini(pdfUrls, title, mode, apiKey);
  },
};

/** Download a PDF from Supabase Storage (or any URL) and return it as a Blob. */
async function downloadPdfAsBlob(url: string): Promise<Blob> {
  const storageInfo = parseSupabaseStorageUrl(url);
  if (storageInfo) {
    const { data, error } = await supabase.storage
      .from(storageInfo.bucket)
      .download(storageInfo.path);
    if (error) throw new Error(`Erro ao descarregar PDF: ${error.message}`);
    if (!data) throw new Error('Erro ao descarregar PDF: sem dados');
    return data;
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch PDF: ${response.statusText}`);
  return response.blob();
}

async function generateWithGemini(
  pdfUrls: string[],
  title: string,
  mode: NoteGenerationMode,
  apiKey: string,
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey });

  const systemPrompt = buildSystemPrompt(title, mode)
    .replace('[SIDEBAR_SCROLL_SCRIPT]', SIDEBAR_SCROLL_SCRIPT);

  const MODEL = 'gemini-1.5-flash';

  function stripFences(text: string): string {
    if (text.startsWith('```')) {
      return text.replace(/^```[a-z]*\n?/, '').replace(/\n?```$/, '').trim();
    }
    return text;
  }

  // Strategy 1: inline base64 — simpler, no File API required, works on free tier.
  // Fall back to File API only if the payload is too large.
  try {
    const pdfBase64s = await Promise.all(pdfUrls.map(fetchPdfAsBase64));

    const inlineParts = [
      { text: systemPrompt },
      ...pdfBase64s.map((data) => ({
        inlineData: { mimeType: 'application/pdf' as const, data },
      })),
      { text: `Generate the complete HTML study note titled "${title}" now. Return ONLY raw HTML.` },
    ];

    const result = await ai.models.generateContent({
      model: MODEL,
      config: { maxOutputTokens: 8192, temperature: 0.3 },
      contents: [{ role: 'user', parts: inlineParts }],
    });

    const html = stripFences((result.text ?? '').trim());
    if (!html || isModelRefusal(html)) {
      throw new Error('O modelo recusou o pedido. Tenta novamente ou muda de provider nas Definições.');
    }
    return html;
  } catch (inlineErr) {
    const errMsg = inlineErr instanceof Error ? inlineErr.message : String(inlineErr);
    // Only fall back to File API if the request was rejected because it was too large
    const isTooBig =
      errMsg.includes('too large') ||
      errMsg.includes('INVALID_ARGUMENT') ||
      errMsg.includes('400');

    if (!isTooBig) throw inlineErr;

    // Strategy 2: File API — for large PDFs that exceed the inline size limit.
    const pdfBlobs = await Promise.all(pdfUrls.map(downloadPdfAsBlob));

    const uploadedFiles = await Promise.all(
      pdfBlobs.map((blob, i) =>
        ai.files.upload({
          file: blob,
          config: { mimeType: 'application/pdf', displayName: `document-${i + 1}.pdf` },
        }),
      ),
    );

    const fileParts = [
      { text: systemPrompt },
      ...uploadedFiles.map((f) => ({
        fileData: { mimeType: 'application/pdf', fileUri: f.uri as string },
      })),
      { text: `Generate the complete HTML study note titled "${title}" now. Return ONLY raw HTML.` },
    ];

    const result = await ai.models.generateContent({
      model: MODEL,
      config: { maxOutputTokens: 8192, temperature: 0.3 },
      contents: [{ role: 'user', parts: fileParts }],
    });

    const html = stripFences((result.text ?? '').trim());
    if (!html || isModelRefusal(html)) {
      throw new Error('O modelo recusou o pedido. Tenta novamente ou muda de provider nas Definições.');
    }
    return html;
  }
}

async function generateWithOpenAI(
  pdfUrls: string[],
  title: string,
  mode: NoteGenerationMode,
  apiKey: string,
): Promise<string> {
  const client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });

  // Upload each PDF to the OpenAI Files API instead of sending inline base64.
  // This avoids oversized requests that fail silently.
  const pdfBlobs = await Promise.all(pdfUrls.map(downloadPdfAsBlob));

  const uploadedFiles = await Promise.all(
    pdfBlobs.map((blob, i) =>
      client.files.create({
        file: new File([blob], `document-${i + 1}.pdf`, { type: 'application/pdf' }),
        purpose: 'user_data',
      }),
    ),
  );

  const systemPrompt = buildSystemPrompt(title, mode)
    .replace('[SIDEBAR_SCROLL_SCRIPT]', SIDEBAR_SCROLL_SCRIPT);

  const response = await client.responses.create({
    model: 'gpt-4o',
    input: [
      {
        role: 'user',
        content: [
          ...uploadedFiles.map((f) => ({
            type: 'input_file' as const,
            file_id: f.id,
          })),
          { type: 'input_text' as const, text: systemPrompt },
        ],
      } as any,
    ],
    max_output_tokens: 16384,
  });

  const text = (response.output_text ?? '').trim();

  if (!text || isModelRefusal(text)) {
    throw new Error('O modelo recusou o pedido. Tenta novamente ou muda para Gemini nas Definições.');
  }

  if (text.startsWith('```')) {
    return text.replace(/^```[a-z]*\n?/, '').replace(/\n?```$/, '').trim();
  }

  return text;
}
