/*
 * Copyright The Authors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { build } from "esbuild";
// eslint-disable-next-line @nx/enforce-module-boundaries
import { openTelemetryPlugin } from "opentelemetry-esbuild-plugin-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import path from "path";

build({
  entryPoints: [path.join(import.meta.dirname, "../test-app/app.ts")],
  bundle: true,
  outfile: "test-dist/esbuild-esm/app.mjs",
  format: "esm",
  target: "node20",
  platform: "node",
  // Bundled CommonJS modules use `require`, `__dirname` and `__filename`, which
  // an ESM module does not have.
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url); const __filename = import.meta.filename, __dirname = import.meta.dirname;",
  },
  plugins: [
    openTelemetryPlugin({
      instrumentations: getNodeAutoInstrumentations({
        "@opentelemetry/instrumentation-pino": {
          logKeys: {
            traceId: "traceId",
            spanId: "spanId",
            traceFlags: "traceFlags",
          },
        },
        "@opentelemetry/instrumentation-fastify": {
          requestHook: (span) => {
            span.setAttribute("test.attribute", "test");
          },
        },
      }),
    }),
  ],
}).catch((err) => {
  throw err;
});
