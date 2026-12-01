import { redirect } from "next/navigation";

export const instant = false;

function Dashboard() {
  redirect("/dashboard/applications");
}

export default Dashboard;