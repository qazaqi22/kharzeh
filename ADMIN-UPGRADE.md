# Admin operations upgrade
The backend creates four additive tables on startup. Back up MySQL before running. Preserve backend/.env and backend/uploads. No new dependencies.
Implemented: 30-second dashboard refresh, order Kanban (existing order status API), manual variant stock and low-stock threshold 5, coupon register, customer order/revenue analytics, saved-design count, successful admin mutation activity log, homepage headline/local image path, maintenance flag blocking new orders. Existing admin-only access retained.
Not implemented: checkout stock reservation, coupon redemption, provider AI cost/request tracking, employee role permissions, full CMS, full site maintenance gate. Audit writes are asynchronous and not guaranteed if DB fails. No live MySQL/browser testing performed.
