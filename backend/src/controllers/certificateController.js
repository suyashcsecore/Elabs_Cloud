const certificateService = require('../services/certificateService');

async function getMyCertificates(req, res, next) {
  try {
    const certificates = await certificateService.getStudentCertificates(req.user.id);
    res.json({ certificates });
  } catch (err) {
    next(err);
  }
}

async function verifyCertificate(req, res, next) {
  try {
    const { code } = req.params;
    const certificate = await certificateService.verifyCertificate(code);
    res.json({ certificate, valid: certificate.status === 'VALID' });
  } catch (err) {
    next(err);
  }
}

async function issueCertificates(req, res, next) {
  try {
    const { eventId } = req.params;
    const result = await certificateService.issueEventCertificates(eventId, req.user, req.body?.template, req.body?.replace, req.body?.rolls, req.body?.emailAt);
    const changes = [];
    for (const [action, count] of [['Issued', result.totalIssued], ['Updated', result.totalUpdated]]) {
      if (count) changes.push(`${action} ${count} certificate${count === 1 ? '' : 's'}.`);
    }
    res.status(result.totalIssued ? 201 : 200).json({
      message: changes.join(' ') || 'No new certificates to issue. To change a design, upload a template and select "Update existing valid certificates".',
      result,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMyCertificates,
  verifyCertificate,
  issueCertificates,
};
