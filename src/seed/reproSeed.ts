import { randomUUID } from 'node:crypto'

import type { Payload } from 'payload'

export const REPRO_ARTICLE_TYPE_NAME = '[repro] Article type'
export const REPRO_ARTICLE_TITLE_NULL_REL = '[repro] Article (articleType unset)'
export const REPRO_ARTICLE_TITLE_WITH_REL = '[repro] Article (articleType set)'

/** Idempotent data for the UUID relationship query repro. Runs when `PAYLOAD_SEED=true` (see `onInit` in payload.config). */
export async function seedReproData(payload: Payload): Promise<void> {
  let articleType = (
    await payload.find({
      collection: 'article-types',
      where: { name: { equals: REPRO_ARTICLE_TYPE_NAME } },
      limit: 1,
    })
  ).docs[0]

  if (!articleType)
    articleType = await payload.create({
      collection: 'article-types',
      data: { name: REPRO_ARTICLE_TYPE_NAME },
    })

  const existingNull = await payload.find({
    collection: 'articles',
    where: { title: { equals: REPRO_ARTICLE_TITLE_NULL_REL } },
    limit: 1,
  })
  if (!existingNull.docs[0])
    await payload.create({
      collection: 'articles',
      data: { title: REPRO_ARTICLE_TITLE_NULL_REL },
    })

  const existingWith = await payload.find({
    collection: 'articles',
    where: { title: { equals: REPRO_ARTICLE_TITLE_WITH_REL } },
    limit: 1,
  })
  if (!existingWith.docs[0])
    await payload.create({
      collection: 'articles',
      data: {
        title: REPRO_ARTICLE_TITLE_WITH_REL,
        articleType: articleType.id,
      },
    })

  payload.logger.info('Repro seed OK.')
  payload.logger.info(`  article-types: "${REPRO_ARTICLE_TYPE_NAME}" → ${articleType.id}`)
  payload.logger.info(`  articles: "${REPRO_ARTICLE_TITLE_NULL_REL}" (null articleType)`)
  payload.logger.info(`  articles: "${REPRO_ARTICLE_TITLE_WITH_REL}" → articleType ${articleType.id}`)
  payload.logger.info('GraphQL: try articleType.equals with a random UUID vs "invalid-something".')
  payload.logger.info(`  example valid non-match: equals: "${randomUUID()}"`)
}
