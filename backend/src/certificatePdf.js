const PDFDocument = require('pdfkit');

async function certificatePdf(row) {
  const design = row.template;
  const doc = new PDFDocument({ autoFirstPage: false, margin: 0,
    info: { CreationDate: new Date(row.created_at || 0), Title: 'ELabs participation certificate' } });
  const chunks = [];
  const finished = new Promise((resolve, reject) => {
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
  const art = design && doc.openImage(Buffer.from(design.image.split(',')[1], 'base64'));
  const width = 842;
  const height = art ? width * art.height / art.width : 595;
  doc.addPage({ size: [width, height], margin: 0 });
  if (art) doc.image(art, 0, 0, {width, height});
  else doc.lineWidth(3).strokeColor('#ef6500').rect(16,16,width-32,height-32).stroke();

  const fonts = {serif:'Times-Bold',sans:'Helvetica-Bold',mono:'Courier-Bold',italic:'Times-BoldItalic'};
  function line(value, y, size, color = '#182338', x = 50, font = 'serif') {
    if (!value) return;
    const text = String(value).replace(/[\r\n]/g,' ');
    doc.fillColor(color).font(fonts[font] || 'Times-Bold').fontSize(height * size / 100);
    const space = width * Math.min(x,100-x) * 0.019;
    const length = doc.widthOfString(text);
    if (length > space) doc.fontSize(height * size / 100 * space / length);
    doc.text(text, width*x/100 - doc.widthOfString(text)/2, height*y/100 - doc.currentLineHeight()/2, {lineBreak:false});
  }
  const values = { ...row.details, name:row.recipient_name, event:row.event_title, code:row.verification_code };
  if (design?.fields) {
    for (const [key,f] of Object.entries(design.fields)) line(values[key],f.y,f.size,f.color,f.x,f.font);
  } else if (design) {
    line(values.name,design.nameY,design.size,design.color);
    line(values.event,design.eventY,design.size*0.75,design.color);
    line(values.code,94,1.8,design.color);
  } else {
    line('ELabs - KIIT',15,4,'#c45000');
    line('Certificate of Participation',28,7);
    line(values.name,45,6);
    line('participated in',55,3);
    line(values.event,65,5);
    line([values.date,values.location,values.roll].filter(Boolean).join(' - '),77,3);
    line(values.code,90,2);
  }
  doc.end();
  return finished;
}
module.exports = certificatePdf;
