-- CreateTable
CREATE TABLE "provider_notifications" (
    "id" TEXT NOT NULL,
    "provider_id" TEXT NOT NULL,
    "service_request_id" TEXT NOT NULL,
    "user_name" TEXT NOT NULL,
    "user_location" TEXT NOT NULL,
    "service_type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "responded_at" TIMESTAMP(3),

    CONSTRAINT "provider_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "provider_notifications_provider_id_idx" ON "provider_notifications"("provider_id");

-- CreateIndex
CREATE INDEX "provider_notifications_service_request_id_idx" ON "provider_notifications"("service_request_id");

-- CreateIndex
CREATE INDEX "provider_notifications_status_idx" ON "provider_notifications"("status");

-- AddForeignKey
ALTER TABLE "provider_notifications" ADD CONSTRAINT "provider_notifications_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "service_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "provider_notifications" ADD CONSTRAINT "provider_notifications_service_request_id_fkey" FOREIGN KEY ("service_request_id") REFERENCES "service_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
