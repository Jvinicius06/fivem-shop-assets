import { onRequest } from 'firebase-functions/v2/https';
import { setGlobalOptions } from 'firebase-functions/v2/options';
import { app } from './app.js';

setGlobalOptions({
  region: 'southamerica-east1',
});

// Main API (Express router)
export const api = onRequest(
  {
    region: 'southamerica-east1',
    cors: true,
    memory: '512MiB',
    timeoutSeconds: 60,
  },
  app,
);

// Separate function for license validation (independent scaling)
// export { validateLicense } from './validate-license.js';

// Firestore Triggers
// export { onUserCreate } from './triggers/on-user-create.js';
// export { onOrderPaid } from './triggers/on-order-paid.js';
// export { onLicenseChange } from './triggers/on-license-change.js';
// export { onScriptUpdate } from './triggers/on-script-update.js';

// Scheduled Functions
// export { licenseExpiryJob } from './scheduled/license-expiry-job.js';
// export { analyticsAggregation } from './scheduled/analytics-aggregation.js';
