import { Suspense } from "react";
import { connection } from "next/server";
import ComplaintsTable from "@/components/common/admin/complaintsTable";
import { LoadingPage } from "@/components/common/LoadingPage";
import PageHeader from "@/components/common/PageHeader";
import { getAdminComplaints } from "@/lib/queries/admin";

async function ComplaintsList() {
  await connection();
  const complaints = await getAdminComplaints();
  return <ComplaintsTable initialComplaints={complaints} />;
}

function Complaints() {
  return (
    <>
      <PageHeader
        title="Complaints"
        subTitle="Reports raised by users about craftsmen listed in the directory."
      />
      <hr className="mt-5" />
      <Suspense fallback={<LoadingPage message="Loading complaints..." />}>
        <ComplaintsList />
      </Suspense>
    </>
  );
}

export default Complaints;
