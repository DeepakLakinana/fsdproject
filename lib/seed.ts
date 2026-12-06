import { createSampleData } from '@/lib/forum-data'
import { hashPassword } from '@/lib/auth'
import { CommentModel } from '@/models/Comment'
import { PostModel } from '@/models/Post'
import { UserModel } from '@/models/User'

const SAMPLE_TIMESTAMP = new Date('2026-12-04T16:30:00Z').getTime()

let seedPromise: Promise<void> | null = null

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise

  seedPromise = (async () => {
    const postCount = await PostModel.countDocuments()
    if (postCount === 0) {
      const sample = createSampleData(SAMPLE_TIMESTAMP)

      await PostModel.insertMany(
        sample.posts.map((p) => ({
          postId: p.id,
          categorySlug: p.categorySlug,
          authorName: p.author.name,
          anonymous: p.author.anonymous,
          authorId: p.authorId,
          createdAt: p.createdAt,
          title: p.title,
          body: p.body,
          image: p.image,
          baseScore: p.baseScore,
          isSample: true,
        })),
      )

      await CommentModel.insertMany(
        sample.comments.map((c) => ({
          commentId: c.id,
          postId: c.postId,
          parentCommentId: c.parentCommentId,
          authorName: c.author.name,
          anonymous: c.author.anonymous,
          authorId: c.authorId,
          createdAt: c.createdAt,
          body: c.body,
          baseScore: c.baseScore,
          isSample: true,
        })),
      )
    }

    const hasAstraeMember = await UserModel.findOne({ email: 'member@astrae.org' }).lean()
    if (!hasAstraeMember) {
      const [adminHash, memberHash] = await Promise.all([
        hashPassword('admin123'),
        hashPassword('member123'),
      ])
      await UserModel.updateOne(
        { email: 'admin@astrae.org' },
        {
          $setOnInsert: {
            name: 'ASTRAE Moderator',
            email: 'admin@astrae.org',
            passwordHash: adminHash,
            role: 'admin',
          },
        },
        { upsert: true },
      )
      await UserModel.updateOne(
        { email: 'member@astrae.org' },
        {
          $setOnInsert: {
            name: 'Aanya',
            email: 'member@astrae.org',
            passwordHash: memberHash,
            role: 'member',
          },
        },
        { upsert: true },
      )
    }
  })()

  try {
    await seedPromise
  } catch (err) {
    seedPromise = null
    throw err
  }
}
