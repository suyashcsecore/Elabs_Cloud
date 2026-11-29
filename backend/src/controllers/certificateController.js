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
    const result = await certificateService.issueEventCertificates(eventId, req.user.id);
    res.status(201).json({
      message: `Successfully issued ${result.totalIssued} certificates.`,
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
