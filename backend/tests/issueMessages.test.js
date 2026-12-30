jest.mock('../src/services/certificateService', () => ({ issueEventCertificates: jest.fn() }));
const service = require('../src/services/certificateService');
const { issueCertificates } = require('../src/controllers/certificateController');

test.each([
  [1, 0, 'Issued 1 certificate.'],
  [0, 2, 'Updated 2 certificates.'],
  [2, 1, 'Issued 2 certificates. Updated 1 certificate.'],
  [0, 0, 'No new certificates to issue.'],
])('issued %i updated %i', async (totalIssued, totalUpdated, expected) => {
  service.issueEventCertificates.mockResolvedValueOnce({ totalIssued, totalUpdated });
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  await issueCertificates({ params: {} }, res, err => { throw err; });
  expect(res.json.mock.calls[0][0].message).toContain(expected);
});
