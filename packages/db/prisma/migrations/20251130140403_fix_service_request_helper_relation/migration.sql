-- DropForeignKey
ALTER TABLE "service_requests" DROP CONSTRAINT "service_requests_assigned_helper_id_fkey";

-- AddForeignKey
ALTER TABLE "service_requests" ADD CONSTRAINT "service_requests_assigned_helper_id_fkey" FOREIGN KEY ("assigned_helper_id") REFERENCES "service_persons"("id") ON DELETE SET NULL ON UPDATE CASCADE;
