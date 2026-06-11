/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import app from './app';
import { env } from './lib/env';

app.listen(env.port, () => {
  console.log(`Momentum API listening on ${env.backendUrl} (port ${env.port})`);
  console.log(`API docs: ${env.backendUrl}/api/docs`);
});

export default app;
