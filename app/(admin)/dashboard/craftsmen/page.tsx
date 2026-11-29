import CraftsmenTable from "@/components/common/admin/CraftsmenTable";
import PageHeader from "@/components/common/PageHeader";

function Craftsmen() {
  return (
    <>
      <PageHeader
        title="Craftsmen"
        subTitle="Manage the craftsmen listed in the public directory."
      />
      <hr className="mt-5" />
      <CraftsmenTable />
    </>
  );
}

export default Craftsmen;
