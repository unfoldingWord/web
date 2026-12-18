// security.txt (RFC 9116): where to report a security problem.
//
// The standard requires an Expires date, recommended less than a year away,
// after which the file counts as stale. Rather than someone remembering to
// bump it, every build sets it to one year minus a day from the build date.
// The site deploys far more often than that; .github/workflows/security-txt.yml
// checks the live file each month in case deploys ever stop.
import type { APIRoute } from 'astro';
import { absolute } from '../../lib/seo-data';

const CONTACT = 'security@unfoldingword.org';
const VALID_DAYS = 364;

export const GET: APIRoute = () => {
  const expires = new Date();
  expires.setUTCHours(0, 0, 0, 0);
  expires.setUTCDate(expires.getUTCDate() + VALID_DAYS);

  const body = `# To report a security problem with an unfoldingWord website or service,
# email the address below. Please don't publish details until we have replied.
Contact: mailto:${CONTACT}
Expires: ${expires.toISOString()}
Preferred-Languages: en
Canonical: ${absolute('/.well-known/security.txt')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
