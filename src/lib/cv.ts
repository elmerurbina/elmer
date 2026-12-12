import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import { ui } from '../data/ui';
import { profile, links } from '../data/site';
import { projects } from '../data/projects';
import { competitions } from '../data/competitions';
import { research } from '../data/research';
import { leadershipRoles, softSkills, pmPractices } from '../data/leadership';
import { skillGroups } from '../data/skills';
import { tr, type Lang } from './i18n';

/**
 * Builds the CV as a PDF from the same data the website uses, so it never
 * goes out of date. Called at build time by src/pages/cv/[file].ts.
 * The only photo is the portrait in src/assets/images/portrait/.
 */

const C = {
  ink: '#101313',
  soft: '#2a2f2e',
  muted: '#5d625e',
  line: '#d9d4c7',
  gold: '#94733a',
  green: '#123D32',
};

const portraitFile = (): string | null => {
  const dir = path.join(process.cwd(), 'src/assets/images/portrait');
  if (!fs.existsSync(dir)) return null;
  const f = fs.readdirSync(dir).filter((n) => /\.(jpe?g|png)$/i.test(n)).sort()[0];
  return f ? path.join(dir, f) : null;
};

export function buildCv(lang: Lang): Promise<Buffer> {
  const t = ui[lang];
  const cv = t.cv;
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 50, bottom: 56, left: 52, right: 52 },
    bufferPages: true,
    info: {
      Title: `${profile.name} — ${cv.title}`,
      Author: profile.name,
      Subject: t.hero.roles.join(' · '),
      Keywords: 'Systems Engineering, Software Development, Project Leadership, HatoMaster',
    },
  });

  const chunks: Buffer[] = [];
  doc.on('data', (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve) => doc.on('end', () => resolve(Buffer.concat(chunks))));

  const L = doc.page.margins.left;
  const W = doc.page.width - L - doc.page.margins.right;
  const bottom = () => doc.page.height - doc.page.margins.bottom;
  const ensure = (h: number) => {
    if (doc.y + h > bottom()) doc.addPage();
  };
  const hairline = (color = C.line, y = doc.y) => {
    doc.save().moveTo(L, y).lineTo(L + W, y).lineWidth(0.6).strokeColor(color).stroke().restore();
  };
  const section = (title: string) => {
    ensure(70);
    doc.moveDown(1.1);
    doc.font('Helvetica-Bold').fontSize(8).fillColor(C.gold).text(title.toUpperCase(), L, doc.y, { characterSpacing: 1.6 });
    doc.moveDown(0.3);
    hairline();
    doc.moveDown(0.55);
  };
  const body = (text: string, opts: PDFKit.Mixins.TextOptions = {}) =>
    doc.font('Helvetica').fontSize(9.2).fillColor(C.soft).text(text, { lineGap: 1.6, ...opts });

  /* ---------------- Header ---------------- */
  const photo = portraitFile();
  const top = doc.page.margins.top;
  const size = 84;
  let textX = L;
  if (photo) {
    doc.save();
    doc.circle(L + size / 2, top + size / 2, size / 2).clip();
    doc.image(photo, L, top, { width: size, height: size });
    doc.restore();
    doc.circle(L + size / 2, top + size / 2, size / 2 + 3).lineWidth(0.7).strokeColor(C.gold).stroke();
    textX = L + size + 22;
  }
  const textW = L + W - textX;
  doc.font('Times-Roman').fontSize(28).fillColor(C.green).text(profile.name, textX, top + 4, { width: textW });
  doc.moveDown(0.15);
  doc.font('Helvetica-Bold').fontSize(7).fillColor(C.gold).text(t.hero.roles.join(' · ').toUpperCase(), textX, doc.y, {
    width: textW,
    characterSpacing: 0.7,
  });
  doc.moveDown(0.6);
  const contacts: { label: string; link?: string }[] = [
    { label: links.email, link: `mailto:${links.email}` },
    { label: 'linkedin.com/in/elmer-urbina-meneses', link: links.linkedin },
    { label: 'github.com/elmerurbina', link: links.github },
  ];
  doc.font('Helvetica').fontSize(8.4).fillColor(C.soft);
  doc.text('', textX, doc.y, { width: textW, continued: true });
  contacts.forEach((c, i) => {
    const last = i === contacts.length - 1;
    doc.fillColor(c.link ? C.ink : C.muted).text(c.label, { link: c.link, underline: false, continued: true });
    doc.fillColor(C.gold).text(last ? '' : '  |  ', { link: undefined, continued: !last });
  });
  doc.y = Math.max(doc.y, top + size) + 14;
  hairline(C.gold);
  doc.moveDown(0.8);

  /* ---------------- Profile ---------------- */
  doc.font('Times-Italic').fontSize(12.5).fillColor(C.ink).text(t.hero.statement, L, doc.y, { width: W, lineGap: 1 });
  doc.moveDown(0.5);
  body(t.about.bio[0], { width: W });
  doc.moveDown(0.35);
  body(t.about.bio[1], { width: W });

  /* ---------------- Projects ---------------- */
  section(cv.projects);
  projects.forEach((p) => {
    ensure(62);
    const y = doc.y;
    doc.font('Times-Bold').fontSize(12).fillColor(C.ink).text(p.name, L, y, { width: W - 170 });
    if (p.status) {
      doc.font('Helvetica').fontSize(8.2).fillColor(C.gold).text(tr(p.status.label, lang), L + W - 170, y + 2, { width: 170, align: 'right' });
    }
    doc.x = L;
    doc.font('Helvetica-Oblique').fontSize(8.2).fillColor(C.muted).text(tr(p.category, lang), L, doc.y, { width: W });
    if (p.role) {
      doc.font('Helvetica-Bold').fontSize(8.8).fillColor(C.soft).text(`${cv.role}: `, { continued: true });
      doc.font('Helvetica').text(tr(p.role, lang));
    }
    body(tr(p.summary, lang), { width: W });
    const extras = [p.stack?.length ? p.stack.join(', ') : '', p.url ? p.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : '']
      .filter(Boolean);
    if (extras.length) {
      doc.font('Helvetica').fontSize(8.4).fillColor(C.gold).text(extras.join('   ·   '), { link: p.url, width: W });
    }
    doc.moveDown(0.6);
  });

  /* ---------------- Leadership ---------------- */
  section(cv.leadership);
  leadershipRoles.forEach((r) => {
    ensure(40);
    const y = doc.y;
    doc.font('Helvetica-Bold').fontSize(9.8).fillColor(C.ink).text(`${tr(r.role, lang)} — `, L, y, { continued: true, width: W - 80 });
    doc.font('Helvetica').fillColor(C.gold).text(r.context, { link: r.url ?? null });
    if (r.period) doc.font('Helvetica').fontSize(8.4).fillColor(C.muted).text(r.period, L + W - 80, y, { width: 80, align: 'right' });
    doc.x = L;
    body(tr(r.detail, lang), { width: W });
    doc.moveDown(0.45);
  });

  /* ---------------- Competitions ---------------- */
  section(cv.competitions);
  competitions.forEach((c) => {
    ensure(30 + c.editions.length * 12);
    doc.font('Helvetica-Bold').fontSize(9.8).fillColor(C.ink).text(`${c.name} — `, L, doc.y, { continued: true });
    doc.font('Helvetica').fillColor(C.gold).text(tr(c.role, lang));
    c.editions.forEach((e) => {
      doc.font('Helvetica-Bold').fontSize(8.8).fillColor(C.soft).text(`${e.year}   `, L + 10, doc.y, { continued: true });
      doc.font('Helvetica').text(`${tr(e.result, lang)}${e.detail ? ` · ${tr(e.detail, lang)}` : ''}`);
    });
    doc.x = L;
    doc.moveDown(0.45);
  });

  /* ---------------- Research ---------------- */
  section(cv.research);
  research.forEach((r) => {
    ensure(90);
    doc.font('Times-Bold').fontSize(12).fillColor(C.ink).text(`${r.program} — ${r.year}`, L, doc.y, { width: W });
    doc.font('Helvetica-Oblique').fontSize(8.6).fillColor(C.muted).text(tr(r.area, lang));
    doc.moveDown(0.2);
    body(tr(r.focus, lang), { width: W });
    doc.moveDown(0.2);
    body(r.activities.map((a) => tr(a, lang)).join(' · '), { width: W });
    doc.font('Helvetica-Bold').fontSize(8.8).fillColor(C.soft).text(`${cv.tools}: `, { continued: true });
    doc.font('Helvetica').text(r.tools.join(', '));
    doc.font('Helvetica-Bold').fontSize(8.8).fillColor(C.soft).text(`${cv.publication}: `, { continued: true });
    doc.font('Helvetica').text(
      `${r.publication.journal}, ${tr(r.publication.institution, lang)} — ${tr(r.publication.status, lang)}. ${tr(r.publication.note, lang)}`,
      { width: W },
    );
  });

  /* ---------------- Project management ---------------- */
  section(cv.management);
  doc.font('Helvetica-Bold').fontSize(9.8).fillColor(C.ink).text(`${t.experience.roleTitle} — `, L, doc.y, { continued: true });
  doc.font('Helvetica').fillColor(C.gold).text(t.experience.roleOrg);
  body(t.experience.roleText, { width: W });
  doc.moveDown(0.25);
  body(pmPractices.map((p) => tr(p.label, lang)).join(' · '), { width: W });

  /* ---------------- Skills ---------------- */
  section(cv.skills);
  skillGroups.forEach((g) => {
    ensure(24);
    doc.font('Helvetica-Bold').fontSize(9).fillColor(C.ink).text(`${tr(g.title, lang)}: `, L, doc.y, { continued: true, width: W });
    doc.font('Helvetica').fillColor(C.soft).text(g.items.map((i) => tr(i, lang)).join(', '), { lineGap: 1.4 });
    doc.moveDown(0.25);
  });

  section(cv.softSkills);
  body(softSkills.map((s) => tr(s.title, lang)).join(' · '), { width: W });

  /* ---------------- Education ---------------- */
  section(cv.education);
  doc.x = L;
  doc.font('Helvetica-Bold').fontSize(10).fillColor(C.ink).text(profile.university);
  body(cv.educationDetail);

  /* ---------------- Footer on every page ---------------- */
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const y = doc.page.height - 34;
    const saved = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.save().moveTo(L, y - 8).lineTo(L + W, y - 8).lineWidth(0.5).strokeColor(C.line).stroke().restore();
    doc.font('Helvetica').fontSize(7.4).fillColor(C.muted);
    doc.text(`${profile.name} — ${cv.title}`, L, y, { width: W / 2, lineBreak: false });
    doc.text(`${cv.page} ${i - range.start + 1} / ${range.count}`, L + W / 2, y, { width: W / 2, align: 'right', lineBreak: false });
    doc.page.margins.bottom = saved;
  }

  doc.end();
  return done;
}
