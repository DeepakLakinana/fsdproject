import { Suspense } from 'react'
import { ForumProvider } from '@/components/community/forum-store'
import { ForumToolbar } from '@/components/community/forum-toolbar'
import { ForumNav, ForumNavMobile } from '@/components/community/forum-nav'
import { ForumRail } from '@/components/community/forum-rail'
import { ForumProfileDialog, ForumToast, ReportDialog } from '@/components/community/forum-overlays'

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  return (
    <ForumProvider>
      <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-6 md:px-10 md:pt-8">
        <Suspense fallback={<div className="h-24 border-b border-plum/10" />}>
          <ForumToolbar />
        </Suspense>

        <div className="mt-5 lg:hidden">
          <Suspense fallback={null}>
            <ForumNavMobile />
          </Suspense>
        </div>

        <div className="mt-8 flex flex-col gap-10 lg:flex-row lg:items-start">
          <aside aria-label="Community navigation" className="hidden w-60 shrink-0 lg:sticky lg:top-24 lg:block">
            <Suspense fallback={null}>
              <ForumNav />
            </Suspense>
          </aside>

          <div className="min-w-0 flex-1">{children}</div>

          <div className="w-full shrink-0 xl:sticky xl:top-24 xl:w-80">
            <ForumRail />
          </div>
        </div>
      </div>

      <ReportDialog />
      <ForumProfileDialog />
      <ForumToast />
    </ForumProvider>
  )
}
