import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { ensureSeeded } from '@/lib/seed'
import { BookingModel, type BookingStatus } from '@/models/Booking'
import { CommentModel } from '@/models/Comment'
import { ReportModel, SavedPostModel, VoteModel } from '@/models/Interaction'
import { PostModel } from '@/models/Post'
import { ProviderModel } from '@/models/Provider'
import { UserModel, type UserRole } from '@/models/User'

function isAdminUser(role?: string): boolean {
  return role === 'admin' || role === 'moderator'
}

const VALID_BOOKING_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled']
const ASSIGNABLE_ROLES: UserRole[] = ['member', 'support_member', 'therapist', 'admin']

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user || !isAdminUser(user.role)) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })
    }

    await connectDB()
    await ensureSeeded()

    const [bookingDocs, reportDocs, userDocs] = await Promise.all([
      BookingModel.find({}).sort({ createdAt: -1 }).lean(),
      ReportModel.find({}).sort({ createdAt: -1 }).lean(),
      user.role === 'admin'
        ? UserModel.find({}).select('name email role createdAt').sort({ createdAt: -1 }).lean()
        : [],
    ])

    const postIds = Array.from(
      new Set(reportDocs.filter((r) => r.targetKind === 'post').map((r) => r.targetId)),
    )
    const commentIds = Array.from(
      new Set(reportDocs.filter((r) => r.targetKind === 'comment').map((r) => r.targetId)),
    )

    const [posts, comments] = await Promise.all([
      postIds.length ? PostModel.find({ postId: { $in: postIds } }).lean() : [],
      commentIds.length ? CommentModel.find({ commentId: { $in: commentIds } }).lean() : [],
    ])

    const postMap = new Map(posts.map((p) => [p.postId, p]))
    const commentMap = new Map(comments.map((c) => [c.commentId, c]))

    const grouped = new Map<
      string,
      {
        targetKind: 'post' | 'comment'
        targetId: string
        reportCount: number
        reasons: string[]
        latestReportedAt: number
        authorName: string
        title?: string
        body: string
        postId?: string
        exists: boolean
      }
    >()

    for (const r of reportDocs) {
      const key = `${r.targetKind}:${r.targetId}`
      const existing = grouped.get(key)
      const reasonText = r.reason?.trim()
      if (existing) {
        existing.reportCount += 1
        if (reasonText && !existing.reasons.includes(reasonText)) {
          existing.reasons.push(reasonText)
        }
        if (r.createdAt > existing.latestReportedAt) {
          existing.latestReportedAt = r.createdAt
        }
        continue
      }

      if (r.targetKind === 'post') {
        const post = postMap.get(r.targetId)
        grouped.set(key, {
          targetKind: 'post',
          targetId: r.targetId,
          reportCount: 1,
          reasons: reasonText ? [reasonText] : [],
          latestReportedAt: r.createdAt,
          authorName: post ? (post.anonymous ? 'Anonymous' : post.authorName) : 'Removed',
          title: post?.title || 'Post already removed',
          body: post?.body || '',
          postId: post?.postId,
          exists: Boolean(post),
        })
      } else {
        const comment = commentMap.get(r.targetId)
        grouped.set(key, {
          targetKind: 'comment',
          targetId: r.targetId,
          reportCount: 1,
          reasons: reasonText ? [reasonText] : [],
          latestReportedAt: r.createdAt,
          authorName: comment ? (comment.anonymous ? 'Anonymous' : comment.authorName) : 'Removed',
          body: comment?.body || 'Reply already removed',
          postId: comment?.postId,
          exists: Boolean(comment),
        })
      }
    }

    const bookings = bookingDocs.map((b) => ({
      id: b.bookingId,
      supportType: b.supportType,
      specialistName: b.specialistName,
      format: b.format,
      date: b.date,
      timeSlot: b.timeSlot,
      clientName: b.clientName,
      contactEmail: b.contactEmail,
      note: b.note || '',
      status: b.status,
      createdAt: b.createdAt,
    }))

    const users = userDocs.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt ? new Date(u.createdAt).toISOString().slice(0, 10) : '',
    }))

    return NextResponse.json({
      bookings,
      reportedItems: Array.from(grouped.values()).filter((item) => item.exists),
      users,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load admin data'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !isAdminUser(user.role)) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })
    }

    const body = (await request.json()) as {
      action?: 'update_booking' | 'dismiss_report' | 'update_role'
      bookingId?: string
      status?: BookingStatus
      targetKind?: 'post' | 'comment'
      targetId?: string
      userId?: string
      role?: UserRole
    }

    await connectDB()

    if (body.action === 'dismiss_report' && body.targetId && body.targetKind) {
      await ReportModel.deleteMany({ targetKind: body.targetKind, targetId: body.targetId })
      return NextResponse.json({ ok: true })
    }

    if (
      body.action === 'update_booking' &&
      body.bookingId &&
      body.status &&
      VALID_BOOKING_STATUSES.includes(body.status)
    ) {
      const updated = await BookingModel.findOneAndUpdate(
        { bookingId: body.bookingId },
        { status: body.status },
        { new: true },
      ).lean()
      if (!updated) {
        return NextResponse.json({ error: 'Appointment not found.' }, { status: 404 })
      }
      return NextResponse.json({ ok: true, status: updated.status })
    }

    if (body.action === 'update_role') {
      if (user.role !== 'admin') {
        return NextResponse.json({ error: 'Only admins can change user roles.' }, { status: 403 })
      }
      if (!body.userId || !body.role || !ASSIGNABLE_ROLES.includes(body.role)) {
        return NextResponse.json({ error: 'Valid userId and role are required.' }, { status: 400 })
      }
      if (body.userId === user.id && body.role !== 'admin') {
        return NextResponse.json(
          { error: 'You cannot demote your own admin account while signed in.' },
          { status: 400 },
        )
      }

      const targetUser = await UserModel.findByIdAndUpdate(
        body.userId,
        { role: body.role },
        { new: true },
      ).lean()

      if (!targetUser) {
        return NextResponse.json({ error: 'User not found.' }, { status: 404 })
      }

      // Sync therapist/support_member role changes with the /support provider directory
      const providerId = `prov-user-${targetUser._id.toString()}`
      if (body.role === 'therapist' || body.role === 'support_member') {
        const supportType = body.role === 'therapist' ? 'therapist' : 'astrae_member'
        const defaultRoleTitle =
          body.role === 'therapist'
            ? 'Licensed Therapist · Confidential Counselling'
            : 'ASTRAE Support Member · Guidance & Safety Planning'
        await ProviderModel.findOneAndUpdate(
          { $or: [{ providerId }, { name: targetUser.name }] },
          {
            $set: {
              supportType,
              name: targetUser.name,
              active: true,
            },
            $setOnInsert: {
              providerId,
              role: defaultRoleTitle,
            },
          },
          { upsert: true },
        )
      } else {
        await ProviderModel.updateMany(
          { $or: [{ providerId }, { name: targetUser.name }] },
          { $set: { active: false } },
        )
      }

      return NextResponse.json({ ok: true, role: targetUser.role })
    }

    return NextResponse.json({ error: 'Invalid admin action.' }, { status: 400 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !isAdminUser(user.role)) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })
    }

    const body = (await request.json()) as {
      targetKind?: 'post' | 'comment'
      targetId?: string
    }

    const targetId = body.targetId?.trim()
    if (!targetId || (body.targetKind !== 'post' && body.targetKind !== 'comment')) {
      return NextResponse.json({ error: 'Valid targetKind and targetId required.' }, { status: 400 })
    }

    await connectDB()

    if (body.targetKind === 'post') {
      const childComments = await CommentModel.find({ postId: targetId }).select('commentId').lean()
      const childIds = childComments.map((c) => c.commentId)

      await Promise.all([
        PostModel.deleteOne({ postId: targetId }),
        CommentModel.deleteMany({ postId: targetId }),
        SavedPostModel.deleteMany({ postId: targetId }),
        VoteModel.deleteMany({ targetId: { $in: [targetId, ...childIds] } }),
        ReportModel.deleteMany({ targetId: { $in: [targetId, ...childIds] } }),
      ])
    } else {
      const firstComment = await CommentModel.findOne({ commentId: targetId }).lean()
      const idsToDelete = new Set<string>([targetId])

      if (firstComment) {
        const postComments = await CommentModel.find({ postId: firstComment.postId })
          .select('commentId parentCommentId')
          .lean()
        let added = true
        while (added) {
          added = false
          for (const c of postComments) {
            if (c.parentCommentId && idsToDelete.has(c.parentCommentId) && !idsToDelete.has(c.commentId)) {
              idsToDelete.add(c.commentId)
              added = true
            }
          }
        }
      }

      const allIds = Array.from(idsToDelete)
      await Promise.all([
        CommentModel.deleteMany({ commentId: { $in: allIds } }),
        VoteModel.deleteMany({ targetId: { $in: allIds } }),
        ReportModel.deleteMany({ targetId: { $in: allIds } }),
      ])
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to remove content'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
