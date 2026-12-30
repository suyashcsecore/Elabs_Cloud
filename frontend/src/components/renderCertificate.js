const fonts = {
  serif: 'bold SIZEpx "Times New Roman", serif',
  sans: 'bold SIZEpx Helvetica, Arial, sans-serif',
  mono: 'bold SIZEpx "Courier New", monospace',
  italic: 'italic bold SIZEpx "Times New Roman", serif',
};

export async function renderCertificate(canvas, design, name, title, code, details = {}) {
  const art = new Image();
  art.src = design.image;
  await art.decode();
  canvas.width = art.width;
  canvas.height = art.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(art, 0, 0);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = design.color;
  function line(text, y, size) {
    ctx.font = 'bold ' + canvas.height * size / 100 + 'px Georgia';
    ctx.fillText(text, canvas.width / 2, canvas.height * y / 100, canvas.width * 0.9);
  }
  if (design.fields) {
    const values = { ...details, name, event: title, code };
    for (const [key, field] of Object.entries(design.fields)) {
      if (!values[key]) continue;
      ctx.fillStyle = field.color;
      ctx.font = field.font
        ? fonts[field.font].replace('SIZE', String(canvas.height * field.size / 100))
        : 'bold ' + canvas.height * field.size / 100 + 'px Georgia';
      ctx.fillText(values[key], canvas.width * field.x / 100, canvas.height * field.y / 100,
        canvas.width * Math.min(field.x, 100 - field.x) * 0.019);
    }
    return;
  }
  line(name, design.nameY, design.size);
  line(title, design.eventY, design.size * 0.75);
  line(code, 94, 1.8);
}

