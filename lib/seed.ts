import { createSampleData } from '@/lib/forum-data'
import { hashPassword } from '@/lib/auth'
import { CommentModel } from '@/models/Comment'
import { PostModel } from '@/models/Post'
import { ProviderModel } from '@/models/Provider'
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

    const hasAllStaff = await UserModel.findOne({ email: 'ananya.rao@astrae.org' }).lean()
    if (!hasAllStaff) {
      const [adminHash, memberHash, therapistHash, supportHash] = await Promise.all([
        hashPassword('admin123'),
        hashPassword('member123'),
        hashPassword('therapist123'),
        hashPassword('support123'),
      ])

      const seedUsers = [
        { name: 'ASTRAE Moderator', email: 'admin@astrae.org', passwordHash: adminHash, role: 'admin' },
        { name: 'Aanya', email: 'member@astrae.org', passwordHash: memberHash, role: 'member' },
        // 5 Therapists matching /support directory
        { name: 'Dr. Meera Nair', email: 'therapist@astrae.org', passwordHash: therapistHash, role: 'therapist' },
        { name: 'Dr. Ananya Rao', email: 'ananya.rao@astrae.org', passwordHash: therapistHash, role: 'therapist' },
        { name: 'Dr. Shalini Verma', email: 'shalini.verma@astrae.org', passwordHash: therapistHash, role: 'therapist' },
        { name: 'Dr. Farah Siddiqui', email: 'farah.siddiqui@astrae.org', passwordHash: therapistHash, role: 'therapist' },
        { name: 'Dr. Nandini Iyer', email: 'nandini.iyer@astrae.org', passwordHash: therapistHash, role: 'therapist' },
        // 5 ASTRAE Support Members matching /support directory
        { name: 'Kavya Sharma', email: 'support@astrae.org', passwordHash: supportHash, role: 'support_member' },
        { name: 'Rhea Deshmukh', email: 'rhea.deshmukh@astrae.org', passwordHash: supportHash, role: 'support_member' },
        { name: 'Zoya Khan', email: 'zoya.khan@astrae.org', passwordHash: supportHash, role: 'support_member' },
        { name: 'Neha Kulkarni', email: 'neha.kulkarni@astrae.org', passwordHash: supportHash, role: 'support_member' },
        { name: 'Diya Menon', email: 'diya.menon@astrae.org', passwordHash: supportHash, role: 'support_member' },
      ] as const

      await Promise.all(
        seedUsers.map((u) =>
          UserModel.updateOne(
            { email: u.email },
            {
              $setOnInsert: {
                name: u.name,
                email: u.email,
                passwordHash: u.passwordHash,
                role: u.role,
              },
            },
            { upsert: true },
          ),
        ),
      )
    }

    const providerCount = await ProviderModel.countDocuments()
    if (providerCount === 0) {
      await ProviderModel.insertMany([
        {
          providerId: 'prov-therapist-1',
          supportType: 'therapist',
          name: 'Dr. Meera Nair',
          role: 'Clinical Psychologist · Trauma & Anxiety',
          active: true,
        },
        {
          providerId: 'prov-therapist-2',
          supportType: 'therapist',
          name: 'Dr. Ananya Rao',
          role: 'Counselling Therapist · Relationships & Stress',
          active: true,
        },
        {
          providerId: 'prov-therapist-3',
          supportType: 'therapist',
          name: 'Dr. Shalini Verma',
          role: 'Psychotherapist · Grief, Burnout & Recovery',
          active: true,
        },
        {
          providerId: 'prov-therapist-4',
          supportType: 'therapist',
          name: 'Dr. Farah Siddiqui',
          role: 'Trauma-Informed Specialist · Emotional Safety',
          active: true,
        },
        {
          providerId: 'prov-therapist-5',
          supportType: 'therapist',
          name: 'Dr. Nandini Iyer',
          role: 'Behavioral Therapist · Panic, Sleep & Boundaries',
          active: true,
        },
        {
          providerId: 'prov-member-1',
          supportType: 'astrae_member',
          name: 'Kavya Sharma',
          role: 'ASTRAE Support Worker · Safety Planning',
          active: true,
        },
        {
          providerId: 'prov-member-2',
          supportType: 'astrae_member',
          name: 'Rhea Deshmukh',
          role: 'ASTRAE Peer Advocate · Guided Listening',
          active: true,
        },
        {
          providerId: 'prov-member-3',
          supportType: 'astrae_member',
          name: 'Zoya Khan',
          role: 'ASTRAE Community Lead · Workplace & Legal Pathways',
          active: true,
        },
        {
          providerId: 'prov-member-4',
          supportType: 'astrae_member',
          name: 'Neha Kulkarni',
          role: 'ASTRAE Care Coordinator · First-Step Guidance',
          active: true,
        },
        {
          providerId: 'prov-member-5',
          supportType: 'astrae_member',
          name: 'Diya Menon',
          role: 'ASTRAE Peer Listener · Everyday Check-ins',
          active: true,
        },
      ])
    }
  })()

  try {
    await seedPromise
  } catch (err) {
    seedPromise = null
    throw err
  }
}
