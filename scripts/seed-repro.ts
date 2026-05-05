/**
 * Runs the same seed as `onInit` in payload.config (when PAYLOAD_SEED=true).
 * Payload has no `payload seed` CLI; this one-liner boots Payload once to trigger onInit.
 */
import 'dotenv/config'

import { getPayload } from 'payload'

import config from '../src/payload.config.js'

process.env.PAYLOAD_SEED = 'true'

const payloadConfig = await config
const payload = await getPayload({ config: payloadConfig })
await payload.destroy()
