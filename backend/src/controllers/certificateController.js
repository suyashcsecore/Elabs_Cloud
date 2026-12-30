const certificateService = require('../services/certificateService');
const workflows = require('../services/certificateWorkflowService');

const workflowsEnabled = () => process.env.CERTIFICATE_WORKFLOWS_ENABLED === 'true';

async function getMyCertificates(req, res, next) {
  try {
    const certificates = workflowsEnabled() && req.query?.includeTemplate === 'true'
      ? await workflows.getStudentCertificates(req.user.id)
      : await certificateService.getStudentCertificates(req.user.id);
    res.json({ certificates });
  } catch (err) {
    next(err);
  }
}

async function verifyCertificate(req, res, next) {
  try {
    const { code } = req.params;
    const certificate = await workflows.verifyCertificate(code);
    res.json({ certificate, valid: certificate.status === 'VALID' });
  } catch (err) {
    next(err);
  }
}

async function issueCertificates(req, res, next) {
  try {
    const { eventId } = req.params;
    if (workflowsEnabled()) {
      const { template, replace, rolls, emailAt } = req.body ?? {};
      const result = await workflows.issueEventCertificates(eventId, req.user, template, replace, rolls, emailAt);
      const message = result.totalUpdated
        ? `Issued ${result.totalIssued} and updated ${result.totalUpdated} certificates.`
        : `Successfully issued ${result.totalIssued} certificates.`;
      return res.status(result.totalIssued ? 201 : 200).json({ message, result });
    }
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
  workflowsEnabled,
};
