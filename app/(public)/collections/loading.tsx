import { PublicPage } from "@/components/common/page-intro"
import { CardGridSkeleton, Skeleton } from "@/components/common/skeletons"

export default function CollectionsLoading() {
  return (
    <PublicPage>
      <Skeleton className="h-44 rounded-3xl" />
      <CardGridSkeleton label="Loading collections" className="mt-8" />
    </PublicPage>
  )
}
