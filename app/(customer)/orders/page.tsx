"use client"

import * as React from "react"

import { ErrorState } from "@/components/admin/data-states"
import { FilterSelect } from "@/components/admin/list-toolbar"
import { Pagination } from "@/components/admin/pagination"
import { RequireAuth } from "@/components/auth/require-auth"
import {
  EmptyBlock,
  LoadingBlock,
  PageShell,
} from "@/components/customer/page-shell"
import { OrderCard } from "@/components/orders/order-card"
import { humanize, ORDER_STATUSES } from "@/lib/admin/format"
import { customerApi } from "@/lib/customer/api"
import { useLoad } from "@/lib/customer/use-load"

const CUSTOMER_ROLES = ["customer"] as const
const STATUS_OPTIONS = ORDER_STATUSES.map((value) => ({
  value,
  label: humanize(value),
}))

function OrdersContent() {
  const [page, setPage] = React.useState(1)
  const [status, setStatus] = React.useState("")
  const { data, error, isLoading, reload } = useLoad(`${status}|${page}`, () =>
    customerApi.listOrders({ page, status })
  )

  return (
    <div className="space-y-4">
      <FilterSelect
        label="Order status"
        value={status}
        onChange={(value) => {
          setStatus(value)
          setPage(1)
        }}
        allLabel="All orders"
        options={STATUS_OPTIONS}
        className="block w-48"
      />
      {error ? <ErrorState message={error} onRetry={reload} /> : null}
      {isLoading ? <LoadingBlock label="Loading your orders" /> : null}
      {data?.orders.length === 0 ? (
        <EmptyBlock
          message={
            status
              ? `No orders that are ${humanize(status).toLowerCase()}`
              : "You have no orders yet"
          }
        />
      ) : null}
      {data?.orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
      <Pagination
        pagination={data?.pagination}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  )
}

export default function OrdersPage() {
  return (
    <RequireAuth allowedRoles={CUSTOMER_ROLES}>
      <PageShell title="My orders">
        <OrdersContent />
      </PageShell>
    </RequireAuth>
  )
}
