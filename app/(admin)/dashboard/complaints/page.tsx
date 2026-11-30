import ComplaintsTable from "@/components/common/admin/complaintsTable";
import PageHeader from "@/components/common/PageHeader";

function Complaints() {
  return (
    <>
      <PageHeader
        title="Complaints"
        subTitle="Reports raised by users about craftsmen listed in the directory."
      />
      <hr className="mt-5" />
      <ComplaintsTable />
    </>
  );
}

export default Complaints;
