/**
 * Reproduces invalid UUID strings in relationship `equals` being treated like `null`,
 * which yields `IS NULL` semantics (see drizzle sanitizeQueryValue + parseParams).
 *
 * GraphQL equivalent (after seeding): query Articles(where: { articleType: { equals: "invalid-something" } }) { docs { id articleType { id } } }
 *
 * Known Payload bug (invalid UUID → null → IS NULL): run with RUN_UUID_BUG_REPRO=1 to execute
 * failing assertions that document current behavior (`pnpm exec vitest run ...` with that env).
 *
 * @vitest-environment node
 */
import { randomUUID } from 'crypto'

import config from '@/payload.config'
import { getPayload, Payload } from 'payload'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const runBugRepro = process.env.RUN_UUID_BUG_REPRO === '1'

let payload!: Payload

describe('UUID relationship equals filter', () => {
  beforeAll(async () => {
    const payloadConfig = await config
    payload = await getPayload({ config: payloadConfig })
  })

  afterAll(async () => {
    await payload?.destroy()
  })

  it('excludes articles with a null relationship when equals is a valid UUID that matches nothing', async () => {
    await payload.create({
      collection: 'article-types',
      data: { name: `type-${randomUUID()}` },
    })

    const articleWithNullRel = await payload.create({
      collection: 'articles',
      data: { title: `null-rel-${randomUUID()}` },
    })

    const nonMatchingValidUuid = randomUUID()

    const result = await payload.find({
      collection: 'articles',
      where: { articleType: { equals: nonMatchingValidUuid } },
      depth: 0,
    })
    expect(result.docs.some((d) => d.id === articleWithNullRel.id)).toBe(false)
  })

  describe.skipIf(!runBugRepro)('invalid UUID equals (expected to fail until Payload fixes sanitization)', () => {
    it('does not return articles whose relationship is null when equals is not a valid UUID', async () => {
      await payload.create({
        collection: 'article-types',
        data: { name: `type-${randomUUID()}` },
      })

      const articleWithNullRel = await payload.create({
        collection: 'articles',
        data: { title: `null-rel-${randomUUID()}` },
      })

      const result = await payload.find({
        collection: 'articles',
        where: { articleType: { equals: 'invalid-something' } },
        depth: 0,
      })
      expect(result.docs.some((d) => d.id === articleWithNullRel.id)).toBe(false)
    })

    it('does not return null-relationship articles when equals is invalid UUID and exists is true', async () => {
      await payload.create({
        collection: 'article-types',
        data: { name: `type-${randomUUID()}` },
      })

      const articleWithNullRel = await payload.create({
        collection: 'articles',
        data: { title: `null-rel-${randomUUID()}` },
      })

      const result = await payload.find({
        collection: 'articles',
        where: {
          articleType: {
            equals: 'invalid-something',
            exists: true,
          },
        },
        depth: 0,
      })
      expect(result.docs.some((d) => d.id === articleWithNullRel.id)).toBe(false)
    })
  })
})
