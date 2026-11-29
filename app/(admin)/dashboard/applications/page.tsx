import ApplicationsTable from "@/components/common/admin/ApplicationsTable";
import PageHeader from "@/components/common/PageHeader";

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
      <ApplicationsTable />
    </>
  );
}

export default Applications;
