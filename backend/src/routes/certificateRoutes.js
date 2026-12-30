const express = require('express');
const certificateController = require('../controllers/certificateController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

const { query } = require('../db');
const managers = [requireAuth, requireRole('ORGANIZER','DOMAIN_LEAD','ADMIN','SUPER_ADMIN')];
function requireCertificateWorkflows(req, res, next) {
  if (!certificateController.workflowsEnabled()) return res.sendStatus(404);
  next();
}
const globalAccess = user => ['ADMIN','SUPER_ADMIN'].includes(user.role);

router.get('/history', ...managers, requireCertificateWorkflows, async (req,res,next) => {
  try {
    const offset = Math.max(0, parseInt(req.query.offset,10) || 0);
    const term = String(req.query.search || '').trim().slice(0,200);
    const {rows} = await query(`SELECT c.id,c.recipient_name,c.event_title,c.verification_code,
      c.issue_date,c.status,c.revoked_at,c.revocation_reason,u.name AS revoked_by_name
      FROM certificates c JOIN events e ON e.id=c.event_id LEFT JOIN users u ON u.id=c.revoked_by
      WHERE (e.organizer_id=$1 OR $2::boolean)
      AND strpos(lower(concat_ws(' ',c.recipient_name,c.event_title,c.verification_code)),lower($3::text))>0
      ORDER BY c.created_at DESC,c.id LIMIT 21 OFFSET $4`,
      [req.user.id,globalAccess(req.user),term,offset]);
    res.json({certificates:rows.slice(0,20), more:rows.length>20});
  } catch(err) { next(err); }
});

router.post('/:id/revoke', ...managers, requireCertificateWorkflows, async (req,res,next) => {
  try {
    const reason = req.body?.reason;
    if (typeof reason !== 'string' || !reason.trim() || reason.length>500) {
      return res.status(400).json({error:{message:'Enter a reason up to 500 characters.'}});
    }
    const result = await query(`UPDATE certificates c SET status='REVOKED',
      revoked_at=now(),revoked_by=$2,revocation_reason=$3 FROM events e
      WHERE c.id=$1 AND e.id=c.event_id AND (e.organizer_id=$2 OR $4::boolean)
        AND c.status='VALID' RETURNING c.id`,[req.params.id,req.user.id,reason.trim(),globalAccess(req.user)]);
    if (!result.rowCount) return res.status(404).json({error:{message:'No valid certificate available for this action.'}});
    res.json({status:'REVOKED'});
  } catch(err) { next(err); }
});



// Student's own certificates
router.get('/me', requireAuth, certificateController.getMyCertificates);

// Public verification
router.get('/verify/:code', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
}, certificateController.verifyCertificate);

// Organizer issues certificates to event attendees
router.post(
  '/issue/:eventId',
  requireAuth,
  requireRole('ORGANIZER', 'DOMAIN_LEAD', 'ADMIN', 'SUPER_ADMIN'),
  certificateController.issueCertificates
);

module.exports = router;
