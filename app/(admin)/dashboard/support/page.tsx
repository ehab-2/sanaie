import { Suspense } from "react";
import { connection } from "next/server";
import { LoadingPage } from "@/components/common/LoadingPage";
import PageHeader from "@/components/common/PageHeader";
import SupportInbox from "@/components/common/admin/SupportInbox";
import { getAdminSupportRequests } from "@/lib/queries/admin";

async function SupportRequests() {
  await connection();
  const requests = await getAdminSupportRequests();
  return <SupportInbox initialRequests={requests} />;
}

export default function SupportPage() {
  return (
    <>
      <PageHeader
        title="Support"
        subTitle="Review account-access issues and other requests submitted by users."
      />
      <hr className="mt-5" />
      <Suspense fallback={<LoadingPage message="Loading support requests..." />}>
        <SupportRequests />
      </Suspense>
    </>
  );
}
