import PDFDocument from 'pdfkit';

function dataUrlToBuffer(dataUrl: string): Buffer {
  const base64 = (dataUrl || '').split(',')[1] || dataUrl || '';
  return Buffer.from(base64, 'base64');
}

function checkbox(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  val?: boolean,
) {
  const size = 10;
  doc.rect(x, y, size, size).stroke();
  if (val === true) {
    doc
      .moveTo(x, y)
      .lineTo(x + size, y + size)
      .moveTo(x + size, y)
      .lineTo(x, y + size)
      .stroke();
  }
}

function labelValue(
  doc: PDFKit.PDFDocument,
  label: string,
  value = '',
  x: number,
  y: number,
  w = 250,
) {
  doc.fontSize(9).fillColor('#444').text(label, x, y);
  doc
    .fontSize(11)
    .fillColor('#000')
    .text(value || '—', x, y + 12, { width: w, underline: false });
}

function yesNoRow(
  doc: PDFKit.PDFDocument,
  label: string,
  x: number,
  y: number,
  val?: boolean,
) {
  doc.fontSize(11).fillColor('#000').text(label, x, y);
  doc.fontSize(10).text('Sim', x + 240, y);
  checkbox(doc, x + 265, y - 2, val === true);
  doc.text('Não', x + 300, y);
  checkbox(doc, x + 325, y - 2, val === false);
}

function hr(doc: PDFKit.PDFDocument, x: number, y: number, w: number) {
  doc
    .moveTo(x, y)
    .lineTo(x + w, y)
    .strokeColor('#ddd')
    .stroke()
    .strokeColor('#000');
}

export async function createConsentPdf(input: {
  artist: string;
  clientName: string;
  clientPhone: string;
  flowType: 'walkin' | 'appointment';
  pronouns?: string;
  ccBi?: string;
  nif?: string;
  address?: string;
  countryPostal?: string;
  email?: string;
  birthDate?: string;
  allergies?: string;
  epilepsy?: boolean;
  skinDisease?: boolean;
  infectiousDisease?: boolean;
  bloodCoagulationIssues?: boolean;
  cardiovascularIssues?: boolean;
  otherDiseases?: string;
  medicationsLast24h?: string;
  pregnantOrBreastfeeding?: boolean;
  alcoholDrugsLast24h?: boolean;
  sleptAteWell?: boolean;
  consentMedia?: boolean;
  signatureDataUrl: string;
}): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const chunks: Buffer[] = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // TÍTULO
    doc
      .fontSize(18)
      .text('DECLARAÇÃO DE CONSENTIMENTO • TATTOO', { align: 'center' });
    doc.moveDown(0.2);
    doc
      .fontSize(10)
      .fillColor('#666')
      .text('Por favor, lê com atenção.', { align: 'center' });
    doc.fillColor('#000').moveDown(0.5);

    // META
    doc
      .fontSize(10)
      .text(
        `Artista: ${input.artist}   •   Fluxo: ${input.flowType.toUpperCase()}   •   Data: ${new Date().toLocaleDateString('pt-PT')}`,
      );
    hr(doc, 40, doc.y + 6, 515);

    // GRID 2 COLUNAS
    const col1x = 40,
      col2x = 305,
      colW = 250;
    let y = doc.y + 14;

    // ESQUERDA: Informações pessoais
    doc
      .fontSize(11)
      .fillColor('#222')
      .text('INFORMAÇÕES PESSOAIS DO CLIENTE', col1x, y);
    y += 18;
    labelValue(doc, 'Nome e Apelido:', input.clientName, col1x, y, colW);
    y += 28;
    labelValue(doc, 'Pronomes:', input.pronouns, col1x, y, colW);
    y += 24;
    labelValue(doc, 'C.C./B.I.:', input.ccBi, col1x, y, colW);
    y += 24;
    labelValue(doc, 'NIF:', input.nif, col1x, y, colW);
    y += 24;
    labelValue(doc, 'Morada:', input.address, col1x, y, colW);
    y += 24;
    labelValue(
      doc,
      'País & Código Postal:',
      input.countryPostal,
      col1x,
      y,
      colW,
    );
    y += 24;
    labelValue(doc, 'Telefone:', input.clientPhone, col1x, y, colW);
    y += 24;
    labelValue(doc, 'E-mail:', input.email, col1x, y, colW);
    y += 24;
    labelValue(
      doc,
      'Data de Nascimento (DD/MM/AAAA):',
      input.birthDate,
      col1x,
      y,
      colW,
    );

    // DIREITA: Texto legal
    let y2 = doc.y - 200;
    if (y2 < 120) y2 = 120; // alinhamento aproximado à maqueta
    doc
      .fontSize(11)
      .fillColor('#222')
      .text('Declaração legal de consentimento do CLIENTE', col2x, y2);
    y2 = doc.y + 6;
    doc
      .fontSize(10)
      .fillColor('#000')
      .text(
        'A tatuagem terá sempre um aspeto diferente de um desenho feito em papel. Dependendo do tipo de pele e da cor, podem existir variações. ' +
          'Apesar da observância da máxima higiene possível, podem ocorrer reações alérgicas/inflamatórias e complicações. ' +
          'O trabalho em fine line pode necessitar de retoques, que têm um custo associado (orçamento sob consulta). ' +
          'Declaro que fui esclarecido(a) e concordo com a intervenção necessária para a tatuagem, aceitando os riscos envolvidos.',
        col2x,
        y2,
        { width: colW, align: 'justify' },
      );

    // LINHA
    hr(doc, 40, Math.max(y + 20, doc.y + 20), 515);
    y = Math.max(y, doc.y) + 30;

yesNoRow(doc, 'Epilepsia?',                               col1x, y, input.epilepsy);                y += 18;
yesNoRow(doc, 'Doenças de pele?',                         col1x, y, input.skinDisease);             y += 18;
yesNoRow(doc, 'Doenças infecciosas?',                     col1x, y, input.infectiousDisease);       y += 18;
yesNoRow(doc, 'Coagulação sanguínea/hemorragias?',        col1x, y, input.bloodCoagulationIssues);  y += 18;
yesNoRow(doc, 'Problemas cardiovasculares/circulatórios?',col1x, y, input.cardiovascularIssues);    y += 18;
yesNoRow(doc, 'Estou grávida ou a amamentar?',            col1x, y, input.pregnantOrBreastfeeding); y += 18;
yesNoRow(doc, 'Consumi álcool/drogas nas últimas 24h?',   col1x, y, input.alcoholDrugsLast24h);     y += 18;
yesNoRow(doc, 'Dormi/comi o suficiente e sinto-me bem?',  col1x, y, input.sleptAteWell);            y += 18;
yesNoRow(doc, 'Autorizo uso de fotos/vídeos nas redes?',  col1x, y, input.consentMedia);            y += 22;

    // Assinatura
    doc.fontSize(11).text('Data e assinatura', col2x, y - 8);
    try {
      const sig = dataUrlToBuffer(input.signatureDataUrl);
      doc.image(sig, col2x, y + 8, { fit: [260, 120] });
    } catch {
      /* ignora */
    }

    // RODAPÉ
    doc
      .fontSize(9)
      .fillColor('#666')
      .text(
        'Documento gerado automaticamente — uso interno do estúdio.',
        40,
        800,
        { align: 'center', width: 515 },
      );

    doc.end();
  });
}
