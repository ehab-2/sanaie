import { Suspense } from "react";
import { connection } from "next/server";
import ApplicationsTable from "@/components/common/admin/ApplicationsTable";
import { LoadingPage } from "@/components/common/LoadingPage";
import PageHeader from "@/components/common/PageHeader";
import { getPendingApplications } from "@/lib/queries/admin";

async function ApplicationsList() {
  await connection();
  const applications = await getPendingApplications();
  return <ApplicationsTable initialApplications={applications} />;
}

function Applications() {
  return (
    <>
      <PageHeader
        title={"Applications"}
        subTitle={
          "Craftsmen waiting for review before they appear in the public directory."
        }
      />
      <hr className="mt-5" />
      <Suspense fallback={<LoadingPage message="Loading applications..." />}>
        <ApplicationsList />
      </Suspense>
    </>
  );
}

export default Applications;
