import { createHash, timingSafeEqual } from 'node:crypto';

export function reviewAccess(password) {
  if (typeof password !== 'string' || !/^[!-~]{24,128}$/.test(password)) {
    throw new Error('REVIEW_PASSWORD must contain 24 to 128 printable ASCII characters.');
  }
  const digest = value => createHash('sha256').update(value).digest();
  const expected = digest('reviewer:' + password);
  return (req, res, next) => {
    const authorization = req.get('authorization') || '';
    const match = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(authorization);
    if (match && authorization.length <= 256 &&
        timingSafeEqual(digest(Buffer.from(match[1], 'base64')), expected)) return next();
    res.set('WWW-Authenticate', 'Basic realm="NEXORA office review", charset="UTF-8"');
    res.set('Cache-Control', 'no-store');
    res.status(401).send('Office review credentials are required.');
  };
}
