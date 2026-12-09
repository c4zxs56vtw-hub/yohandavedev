import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import { PROFILE_CONFIG } from '../config/profile.ts';
import type { Language } from '../types/portfolio.ts';

export async function generateCvPdfBuffer(lang: Language): Promise<Buffer> {
  // Check if user placed a custom static PDF in public/cv/onobiono-dave-cv.pdf
  const basePublicDir = path.resolve(process.cwd(), 'public');
  const candidatePath = path.resolve(process.cwd(), PROFILE_CONFIG.cv.staticFilePath);
  if (
    candidatePath.startsWith(basePublicDir + path.sep) &&
    fs.existsSync(candidatePath) &&
    fs.statSync(candidatePath).isFile()
  ) {
    return fs.readFileSync(candidatePath);
  }

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 46,
      info: {
        Title: `${PROFILE_CONFIG.fullName} — Curriculum Vitae`,
        Author: PROFILE_CONFIG.fullName,
        Subject: PROFILE_CONFIG.roleTitle[lang],
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const graphite = '#141414';
    const muted = '#555550';
    const hairline = '#D4D4CC';
    const pageWidth = doc.page.width - 92;

    const drawDivider = (spaceBefore = 8, spaceAfter = 10) => {
      doc.moveDown(spaceBefore / 12);
      const y = doc.y;
      doc
        .strokeColor(hairline)
        .lineWidth(0.75)
        .moveTo(46, y)
        .lineTo(46 + pageWidth, y)
        .stroke();
      doc.moveDown(spaceAfter / 12);
    };

    const sectionTitle = (label: string) => {
      doc
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .fillColor(muted)
        .text(label.toUpperCase(), { characterSpacing: 1.2 });
      doc.moveDown(0.35);
    };

    // Header
    doc
      .font('Helvetica-Bold')
      .fontSize(22)
      .fillColor(graphite)
      .text(PROFILE_CONFIG.fullName);

    doc
      .font('Helvetica-Bold')
      .fontSize(11)
      .fillColor('#2C2C2A')
      .text(PROFILE_CONFIG.roleTitle[lang]);

    doc.moveDown(0.35);

    const contactParts = [
      PROFILE_CONFIG.location.label[lang],
      PROFILE_CONFIG.contact.email,
      PROFILE_CONFIG.contact.githubUrl,
    ];
    if (PROFILE_CONFIG.contact.phone.visible && PROFILE_CONFIG.contact.phone.number) {
      contactParts.push(PROFILE_CONFIG.contact.phone.number);
    }
    if (PROFILE_CONFIG.contact.linkedinUrl) {
      contactParts.push(PROFILE_CONFIG.contact.linkedinUrl);
    }

    doc
      .font('Helvetica')
      .fontSize(8.8)
      .fillColor(muted)
      .text(contactParts.join('  ·  '));

    drawDivider(10, 10);

    // Profile Summary
    sectionTitle(lang === 'fr' ? 'Profil' : 'Profile');
    doc
      .font('Helvetica')
      .fontSize(9.5)
      .fillColor(graphite)
      .text(PROFILE_CONFIG.aboutParagraphs[lang].join(' '), {
        lineGap: 2.5,
      });

    drawDivider(10, 10);

    // Experience
    sectionTitle(lang === 'fr' ? 'Expériences professionnelles' : 'Professional Experience');
    for (const exp of PROFILE_CONFIG.experiences) {
      doc
        .font('Helvetica-Bold')
        .fontSize(10.5)
        .fillColor(graphite)
        .text(`${exp.company} — ${exp.role[lang]}`, { continued: true });

      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor(muted)
        .text(`   (${exp.period[lang]})`);

      doc.moveDown(0.2);
      for (const mission of exp.missions[lang]) {
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#222220')
          .text(`•  ${mission}`, { indent: 8, lineGap: 1.5 });
      }
      doc.moveDown(0.5);
    }

    drawDivider(6, 10);

    // Education
    sectionTitle(lang === 'fr' ? 'Formation académique' : 'Academic Background');
    for (const edu of PROFILE_CONFIG.education) {
      doc
        .font('Helvetica-Bold')
        .fontSize(10)
        .fillColor(graphite)
        .text(`${edu.degree[lang]}`, { continued: true });

      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor(muted)
        .text(`   —   ${edu.period[lang]} · ${edu.status[lang]}`);

      const sublineParts = [edu.institution[lang], edu.field?.[lang]].filter(
        (v): v is string => Boolean(v && v.trim().length > 0),
      );

      if (sublineParts.length > 0) {
        doc.font('Helvetica').fontSize(9).fillColor('#222220').text(sublineParts.join(' · '));
      }

      if (edu.domains) {
        doc
          .font('Helvetica')
          .fontSize(8.5)
          .fillColor(muted)
          .text(edu.domains[lang].join(' · '));
      }
      doc.moveDown(0.4);
    }

    drawDivider(6, 10);

    // Skills
    sectionTitle(lang === 'fr' ? 'Compétences techniques' : 'Technical Skills');
    for (const cat of PROFILE_CONFIG.skills) {
      const itemsText = cat.items
        .map((i) => (i.detail ? `${i.name} (${i.detail[lang]})` : i.name))
        .join(', ');
      doc
        .font('Helvetica-Bold')
        .fontSize(9)
        .fillColor(graphite)
        .text(`${cat.label[lang]} : `, { continued: true });
      doc.font('Helvetica').fontSize(9).fillColor('#222220').text(itemsText);
      doc.moveDown(0.2);
    }

    doc.end();
  });
}
