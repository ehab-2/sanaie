import { Suspense } from "react";
import { connection } from "next/server";
import CraftsmenTable from "@/components/common/admin/CraftsmenTable";
import { LoadingPage } from "@/components/common/LoadingPage";
import PageHeader from "@/components/common/PageHeader";
import { getAdminCraftsmen } from "@/lib/queries/admin";

async function CraftsmenList() {
  await connection();
  const craftsmen = await getAdminCraftsmen();
  return <CraftsmenTable initialCraftsmen={craftsmen} />;
}

function Craftsmen() {
  return (
    <>
      <PageHeader
        title="Craftsmen"
        subTitle="Manage the craftsmen listed in the public directory."
      />
      <hr className="mt-5" />
      <Suspense fallback={<LoadingPage message="Loading craftsmen..." />}>
        <CraftsmenList />
      </Suspense>
    </>
  );
}

export default Craftsmen;
