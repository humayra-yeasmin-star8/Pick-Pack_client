import { PublicPage } from "@/components/common/page-intro"
import { CardGridSkeleton, Skeleton } from "@/components/common/skeletons"

export default function StoresLoading() {
  return (
    <PublicPage>
      <Skeleton className="h-44 rounded-3xl" />
      <CardGridSkeleton label="Loading stores" count={4} className="mt-8" />
    </PublicPage>
  )
}
