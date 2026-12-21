import { PDFDocument, StandardFonts } from 'pdf-lib';
import type { UserProfile } from '../types/pdf';
import { toWinAnsiSafe } from './pdfMath';

export interface TemplateDocDescriptor {
  id: string;
  fileName: string;
  title: string;
  subtitle: string;
  pageCount: number;
}

export const TEMPLATE_DOC_LIST: TemplateDocDescriptor[] = [
  {
    id: 'report-template',
    fileName: 'Rapor_Sablonu.pdf',
    title: 'Genel Rapor Şablonu',
    subtitle: '2 sayfa · Özet, tablo alanları ve onay bloğu',
    pageCount: 2,
  },
  {
    id: 'service-contract',
    fileName: 'Hizmet_Sozlesmesi_Sablonu.pdf',
    title: 'Hizmet Sözleşmesi Şablonu',
    subtitle: '2 sayfa · Taraf bilgileri, maddeler ve imza alanı',
    pageCount: 2,
  },
  {
    id: 'application-form',
    fileName: 'Basvuru_Formu_Sablonu.pdf',
    title: 'Başvuru ve Onay Formu Şablonu',
    subtitle: '1 sayfa · Doldur ve İmzala / AcroForm için hazır',
    pageCount: 1,
  },
];

function dataUrlToBytes(url: string): Uint8Array {
  const b64 = url.split(',')[1] || '';
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function fieldOrLine(value: string | undefined, fallback = '________________________'): string {
  return value && value.trim() ? value.trim() : fallback;
}

function todayTr(): string {
  return new Date().toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

async function addCanvasPage(
  pdf: PDFDocument,
  font: Awaited<ReturnType<PDFDocument['embedFont']>>,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => string[]
) {
  const w = 1190;
  const h = 1684;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  const searchableLines = draw(ctx, w, h);

  const imgBytes = dataUrlToBytes(canvas.toDataURL('image/jpeg', 0.92));
  const img = await pdf.embedJpg(imgBytes);
  const page = pdf.addPage([595.28, 841.89]);
  page.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });

  const topY = 780;
  const lineStep = Math.max(14, Math.min(28, 680 / Math.max(1, searchableLines.length)));
  searchableLines.forEach((line, idx) => {
    const safe = toWinAnsiSafe(line).slice(0, 120);
    if (!safe.trim()) return;
    page.drawText(safe, {
      x: 48,
      y: Math.max(36, topY - idx * lineStep),
      size: 9,
      font,
      opacity: 0,
    });
  });
}

function drawHeaderBand(ctx: CanvasRenderingContext2D, w: number, left: string, right: string) {
  ctx.fillStyle = '#C8282B';
  ctx.fillRect(88, 74, 48, 6);
  ctx.fillStyle = '#6E7485';
  ctx.font = '600 18px "DM Sans", -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(left, 88, 114);
  ctx.textAlign = 'right';
  ctx.fillText(right, w - 88, 114);
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#E4E6EB';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(88, 134);
  ctx.lineTo(w - 88, 134);
  ctx.stroke();
}

function drawFooter(ctx: CanvasRenderingContext2D, w: number, h: number, label: string, pageNum: string) {
  ctx.strokeStyle = '#E4E6EB';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(88, h - 92);
  ctx.lineTo(w - 88, h - 92);
  ctx.stroke();
  ctx.fillStyle = '#6E7485';
  ctx.font = '500 18px "DM Sans", -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, 88, h - 56);
  ctx.textAlign = 'right';
  ctx.fillText(pageNum, w - 88, h - 56);
  ctx.textAlign = 'left';
}

function drawParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = word;
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

export async function generateTemplatePdfBytes(
  templateId: string,
  profile: UserProfile
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const dateText = todayTr();
  const authorLabel = profile.fullName || profile.company || '';

  if (templateId === 'service-contract') {
    pdf.setTitle('Hizmet Sözleşmesi Şablonu');
    if (authorLabel) pdf.setAuthor(authorLabel);
    pdf.setCreator('Folio');

    await addCanvasPage(pdf, font, (ctx, w, h) => {
      drawHeaderBand(
        ctx,
        w,
        profile.company ? profile.company.toUpperCase() : 'HİZMET SÖZLEŞMESİ ŞABLONU',
        dateText.toUpperCase()
      );
      ctx.fillStyle = '#14161A';
      ctx.font = '700 44px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText('Hizmet ve Danışmanlık', 88, 224);
      ctx.fillText('Sözleşmesi', 88, 278);

      ctx.fillStyle = '#525866';
      ctx.font = '500 22px "DM Sans", -apple-system, sans-serif';
      ctx.fillText(`Düzenleme Tarihi: ${dateText} · Süre: __________ · Yetkili Yer: __________`, 88, 332);

      // Party boxes
      ctx.fillStyle = '#F7F8FA';
      ctx.fillRect(88, 384, 490, 190);
      ctx.fillRect(612, 384, 490, 190);
      ctx.strokeStyle = '#E4E6EB';
      ctx.strokeRect(88, 384, 490, 190);
      ctx.strokeRect(612, 384, 490, 190);

      ctx.fillStyle = '#6E7485';
      ctx.font = '600 18px "DM Sans", sans-serif';
      ctx.fillText('TARAF 1 — HİZMET ALAN', 114, 424);
      ctx.fillText('TARAF 2 — HİZMET VEREN', 638, 424);

      ctx.fillStyle = '#14161A';
      ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Ünvan: ____________________', 114, 464);
      ctx.fillText(fieldOrLine(profile.company || profile.fullName, 'Ünvan: ____________________'), 638, 464);

      ctx.fillStyle = '#525866';
      ctx.font = '400 18px "DM Sans", sans-serif';
      ctx.fillText('Yetkili: ___________________', 114, 502);
      ctx.fillText('Adres: ____________________', 114, 534);
      ctx.fillText(`Yetkili: ${fieldOrLine(profile.fullName, '___________________')}`, 638, 502);
      ctx.fillText(`Adres: ${fieldOrLine(profile.address, '____________________')}`, 638, 534);
      if (profile.email || profile.phone) {
        ctx.fillText(
          [profile.email, profile.phone].filter(Boolean).join(' · '),
          638,
          562
        );
      }

      const clauses = [
        ['Madde 1 — Sözleşmenin Konusu', 'İşbu sözleşme, taraflar arasında kararlaştırılan hizmetin kapsamını, teslim takvimini ve karşılıklı yükümlülükleri düzenler.'],
        ['Madde 2 — Hizmet Kapsamı ve Süresi', 'Hizmet kapsamı ve teslim aşamaları tarafların mutabakatıyla belirlenir. Özel şartlar için Metin aracıyla bu alana ekleme yapabilirsiniz.'],
        ['Madde 3 — Ücret ve Ödeme Koşulları', 'Toplam bedel: ______________________   Ödeme planı ve vade tarihi: ______________________'],
        ['Madde 4 — Gizlilik ve Veri Koruma', 'Taraflar, işbu sözleşme kapsamında paylaşılan tüm kişisel ve ticari verileri yürürlükteki mevzuat uyarınca gizli tutmakla yükümlüdür.'],
      ];

      let y = 650;
      for (const [title, body] of clauses) {
        ctx.fillStyle = '#14161A';
        ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(title, 88, y);
        y += 38;
        ctx.fillStyle = '#374151';
        ctx.font = '400 21px "DM Sans", sans-serif';
        y = drawParagraph(ctx, body, 88, y, w - 176, 33) + 46;
      }

      drawFooter(ctx, w, h, profile.company || 'Hizmet Sözleşmesi Şablonu', 'Sayfa 1 / 2');
      return [
        'Hizmet ve Danismanlik Sozlesmesi',
        profile.company,
        profile.fullName,
        ...clauses.flatMap(([t, b]) => [t, b]),
      ];
    });

    await addCanvasPage(pdf, font, (ctx, w, h) => {
      drawHeaderBand(ctx, w, profile.company ? profile.company.toUpperCase() : 'HİZMET SÖZLEŞMESİ ŞABLONU', 'İMZA BLOĞU');
      const clauses = [
        ['Madde 5 — Fikri Mülkiyet Hakları', 'Sözleşme kapsamında üretilen çıktıların kullanım ve devir koşulları tarafların yazılı onayı ile belirlenir.'],
        ['Madde 6 — Fesih Koşulları', 'Taraflardan herhangi biri, yazılı bildirim süresine uyarak sözleşmeyi feshedebilir. İhbar süresi: ________ gün.'],
        ['Madde 7 — Uyuşmazlıkların Çözümü', 'İşbu sözleşmeden doğabilecek uyuşmazlıklarda yetkili mahkeme ve icra daireleri: __________________________.'],
      ];
      let y = 210;
      for (const [title, body] of clauses) {
        ctx.fillStyle = '#14161A';
        ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(title, 88, y);
        y += 38;
        ctx.fillStyle = '#374151';
        ctx.font = '400 21px "DM Sans", sans-serif';
        y = drawParagraph(ctx, body, 88, y, w - 176, 33) + 46;
      }

      ctx.fillStyle = '#14161A';
      ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Onay ve İmzalar', 88, 760);

      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(88, 810, 490, 210);
      ctx.strokeRect(612, 810, 490, 210);
      ctx.setLineDash([]);

      ctx.fillStyle = '#525866';
      ctx.font = '600 18px "DM Sans", sans-serif';
      ctx.fillText('HİZMET ALAN İMZASI', 118, 850);
      ctx.fillText('HİZMET VEREN İMZASI', 642, 850);
      ctx.fillStyle = '#6E7485';
      ctx.font = '400 18px "DM Sans", sans-serif';
      ctx.fillText('Ad Soyad: ________________________', 118, 956);
      ctx.fillText('Tarih: ____ / ____ / ______', 118, 990);
      ctx.fillText(`Ad Soyad: ${fieldOrLine(profile.fullName)}`, 642, 956);
      ctx.fillText(`Tarih: ${dateText}`, 642, 990);

      drawFooter(ctx, w, h, profile.company || 'Hizmet Sözleşmesi Şablonu', 'Sayfa 2 / 2');
      return ['Madde 5 Fikri Mulkiyet', 'Madde 6 Fesih', 'Madde 7 Uyusmazlik', 'Onay ve Imzalar'];
    });

    return pdf.save();
  }

  if (templateId === 'application-form') {
    pdf.setTitle('Başvuru ve Onay Formu Şablonu');
    if (authorLabel) pdf.setAuthor(authorLabel);
    pdf.setCreator('Folio');

    await addCanvasPage(pdf, font, (ctx, w, h) => {
      drawHeaderBand(
        ctx,
        w,
        profile.company ? profile.company.toUpperCase() : 'BAŞVURU FORMU ŞABLONU',
        dateText.toUpperCase()
      );
      ctx.fillStyle = '#14161A';
      ctx.font = '700 42px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Başvuru ve Onay Formu', 88, 224);
      ctx.fillStyle = '#525866';
      ctx.font = '400 20px "DM Sans", sans-serif';
      ctx.fillText('Profilinizde kayıtlı bilgiler forma otomatik aktarılır; kalan alanları Doldur ve İmzala ile tamamlayın.', 88, 268);

      const fields: Array<[string, number, number, number, string]> = [
        ['Kurum / Firma Ünvanı', 88, 340, 1014, profile.company],
        ['Ad Soyad', 88, 456, 488, profile.fullName],
        ['Ünvan / Görev', 614, 456, 488, profile.title],
        ['E-Posta Adresi', 88, 572, 488, profile.email],
        ['Telefon Numarası', 614, 572, 488, profile.phone],
        ['Adres', 88, 688, 1014, profile.address],
      ];

      for (const [label, x, y, width, val] of fields) {
        ctx.fillStyle = '#374151';
        ctx.font = '600 18px "DM Sans", sans-serif';
        ctx.fillText(label, x, y);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(x, y + 14, width, 62);
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y + 14, width, 62);
        if (val) {
          ctx.fillStyle = '#14161A';
          ctx.font = '500 21px "DM Sans", sans-serif';
          ctx.fillText(val, x + 18, y + 53, width - 36);
        }
      }

      ctx.fillStyle = '#14161A';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Talep Türü', 88, 844);
      const cats = ['Yeni Başvuru', 'Bilgi Güncelleme', 'Onay / Yetki', 'Diğer'];
      cats.forEach((cat, i) => {
        const cx = 88 + (i % 2) * 510;
        const cy = 886 + Math.floor(i / 2) * 58;
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(cx, cy - 22, 26, 26);
        ctx.fillStyle = '#374151';
        ctx.font = '500 20px "DM Sans", sans-serif';
        ctx.fillText(cat, cx + 42, cy - 2);
      });

      ctx.fillStyle = '#14161A';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Beyan ve Onay', 88, 1070);
      ctx.fillStyle = '#4B5563';
      ctx.font = '400 20px "DM Sans", sans-serif';
      drawParagraph(
        ctx,
        'Yukarıda yer alan bilgilerin doğru ve güncel olduğunu beyan ederim.',
        88,
        1112,
        w - 176,
        32
      );

      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.strokeRect(88, 1230, 490, 180);
      ctx.strokeRect(612, 1230, 490, 180);
      ctx.fillStyle = '#6E7485';
      ctx.font = '600 17px "DM Sans", sans-serif';
      ctx.fillText('BAŞVURU SAHİBİ İMZA', 114, 1268);
      ctx.fillText('ONAY VE TARİH', 638, 1268);
      if (profile.fullName) {
        ctx.fillStyle = '#374151';
        ctx.font = '500 19px "DM Sans", sans-serif';
        ctx.fillText(profile.fullName, 114, 1384);
      }
      ctx.fillStyle = '#6E7485';
      ctx.font = '400 18px "DM Sans", sans-serif';
      ctx.fillText(dateText, 638, 1384);

      drawFooter(ctx, w, h, profile.company || 'Başvuru ve Onay Formu', 'Sayfa 1 / 1');
      return ['Basvuru ve Onay Formu', profile.fullName, profile.company, profile.email];
    });

    return pdf.save();
  }

  // Default: Genel Rapor Şablonu (zero fake numbers or invented data!)
  pdf.setTitle('Genel Rapor Şablonu');
  if (authorLabel) pdf.setAuthor(authorLabel);
  pdf.setCreator('Folio');

  await addCanvasPage(pdf, font, (ctx, w, h) => {
    drawHeaderBand(
      ctx,
      w,
      profile.company ? profile.company.toUpperCase() : 'RAPOR ŞABLONU',
      dateText.toUpperCase()
    );

    ctx.fillStyle = '#C8282B';
    ctx.font = '600 20px "DM Sans", sans-serif';
    ctx.fillText(profile.title ? profile.title.toUpperCase() : 'BELGE BAŞLIĞI', 88, 250);

    ctx.fillStyle = '#14161A';
    ctx.font = '700 58px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Proje veya Dönem', 88, 338);
    ctx.fillText('Raporu', 88, 408);

    ctx.fillStyle = '#525866';
    ctx.font = '400 23px "DM Sans", sans-serif';
    drawParagraph(
      ctx,
      'Bu şablonu Düzenle → Metin aracıyla kendi başlık, özet ve verilerinize göre doldurabilirsiniz. Profil bilgileriniz otomatik olarak aşağıdaki alana yerleştirilir.',
      88,
      478,
      960,
      36
    );

    // Blank metric slots (no invented numbers)
    ctx.strokeStyle = '#E4E6EB';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(88, 624);
    ctx.lineTo(w - 88, 624);
    ctx.moveTo(88, 790);
    ctx.lineTo(w - 88, 790);
    ctx.stroke();

    ['GÖSTERGE 1', 'GÖSTERGE 2', 'GÖSTERGE 3'].forEach((label, i) => {
      const kx = 88 + i * 356;
      ctx.fillStyle = '#6E7485';
      ctx.font = '600 17px "DM Sans", sans-serif';
      ctx.fillText(label, kx, 672);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '700 40px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('—', kx, 732);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '400 18px "DM Sans", sans-serif';
      ctx.fillText('Değer eklemek için tıklayın', kx, 766);
    });

    ctx.fillStyle = '#14161A';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('1. Özet ve Amaç', 88, 874);
    ctx.strokeStyle = '#E4E6EB';
    ctx.lineWidth = 1.5;
    for (let li = 0; li < 6; li++) {
      const ly = 936 + li * 48;
      ctx.beginPath();
      ctx.moveTo(88, ly);
      ctx.lineTo(w - 88, ly);
      ctx.stroke();
    }

    ctx.fillStyle = '#F7F8FA';
    ctx.fillRect(88, 1280, w - 176, 174);
    ctx.strokeStyle = '#E4E6EB';
    ctx.strokeRect(88, 1280, w - 176, 174);
    ctx.fillStyle = '#14161A';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Hazırlayan Bilgileri', 120, 1328);
    ctx.fillStyle = '#525866';
    ctx.font = '400 20px "DM Sans", sans-serif';
    ctx.fillText(
      `Ad Soyad: ${fieldOrLine(profile.fullName, 'Belirtilmedi')}   ·   Kurum: ${fieldOrLine(profile.company, 'Belirtilmedi')}`,
      120,
      1370
    );
    ctx.fillText(
      `İletişim: ${fieldOrLine([profile.email, profile.phone].filter(Boolean).join(' · '), 'Belirtilmedi')}   ·   Tarih: ${dateText}`,
      120,
      1410
    );

    drawFooter(ctx, w, h, profile.company || 'Genel Rapor Şablonu', 'Sayfa 1 / 2');
    return ['Genel Rapor Sablonu', profile.fullName, profile.company, dateText];
  });

  await addCanvasPage(pdf, font, (ctx, w, h) => {
    drawHeaderBand(ctx, w, profile.company ? profile.company.toUpperCase() : 'RAPOR ŞABLONU', 'DETAY TABLOSU');
    ctx.fillStyle = '#14161A';
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('2. Bulgular ve Notlar', 88, 224);

    const tableTop = 290;
    const cols = [88, 460, 680, 900];
    ctx.fillStyle = '#14161A';
    ctx.fillRect(88, tableTop, w - 176, 54);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 18px "DM Sans", sans-serif';
    ctx.fillText('Başlık / Kalem', cols[0] + 20, tableTop + 34);
    ctx.fillText('Durum', cols[1], tableTop + 34);
    ctx.fillText('Tarih', cols[2], tableTop + 34);
    ctx.fillText('Not', cols[3], tableTop + 34);

    for (let idx = 0; idx < 6; idx++) {
      const ry = tableTop + 54 + idx * 64;
      ctx.fillStyle = idx % 2 === 1 ? '#FAFAFB' : '#FFFFFF';
      ctx.fillRect(88, ry, w - 176, 64);
      ctx.strokeStyle = '#E4E6EB';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(88, ry, w - 176, 64);
    }

    ctx.fillStyle = '#14161A';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Onay ve İmza', 88, 860);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(88, 906, w - 176, 190);
    ctx.setLineDash([]);
    ctx.fillStyle = '#6E7485';
    ctx.font = '500 20px "DM Sans", sans-serif';
    ctx.fillText(
      profile.fullName ? `${profile.fullName} — İmzalamak için Doldur ve İmzala panelini kullanın.` : 'İmzalamak için Doldur ve İmzala panelini kullanın.',
      124,
      1008
    );

    drawFooter(ctx, w, h, profile.company || 'Genel Rapor Şablonu', 'Sayfa 2 / 2');
    return ['Bulgular ve Notlar', 'Onay ve Imza', profile.fullName];
  });

  return pdf.save();
}
