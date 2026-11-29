"use client"
import { useEffect, useState } from "react";
import { applications as initialApplications } from "@/data/applications";
import ApplicationDetails from "./ApplicationDetails";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function ApplicationsTable() {
  const [applications, setApplications] = useState(initialApplications);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedApplication = applications.find(
    (application) => application.id === selectedId,
  );

  useEffect(() => {
    if (!selectedApplication) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedId(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedApplication]);

  function reviewApplication(id: string) {
    setApplications((current) =>
      current.filter((application) => application.id !== id),
    );
    setSelectedId(null);
  }

  return (
    <>
      <div>
        <div className="mt-7 overflow-x-auto rounded-md border border-border bg-card">
          <table className="w-full min-w-175 table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[35%]" />
              <col className="w-[18%]" />
              <col className="w-[22%]" />
              <col className="w-[13%]" />
              <col className="w-[12%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="px-4 py-3.5 mono-label">
                  Name
                </th>
                <th scope="col" className="px-3 py-3.5 mono-label">
                  Trade
                </th>
                <th scope="col" className="px-3 py-3.5 mono-label">
                  Governorate
                </th>
                <th scope="col" className="px-3 py-3.5 text-right mono-label">
                  Experience
                </th>
                <th scope="col" className="px-4 py-3.5 text-right mono-label">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr
                  key={application.id}
                  onClick={() => setSelectedId(application.id)}
                  className="cursor-pointer border-b border-border last:border-b-0 hover:bg-accent/50"
                >
                  <td className="px-4 py-2.5">
                    <div className="flex w-full items-center gap-3 text-left">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-foreground font-mono text-[10px] text-background">
                        {getInitials(application.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-medium text-foreground">
                          {application.name}
                        </span>
                        <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                          {application.id}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-[12px] text-muted-foreground">
                    {application.trade}
                  </td>
                  <td className="px-3 py-2.5 text-[12px] text-muted-foreground">
                    {application.governorate}
                  </td>
                  <td className="px-3 py-2.5 text-right text-[12px] font-medium">
                    {application.experienceYears} yrs
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                    {formatDate(application.submittedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {applications.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">
              No applications are waiting for review.
            </p>
          )}
        </div>
      </div>

      {selectedApplication && (
        <ApplicationDetails
          key={selectedApplication.id}
          application={selectedApplication}
          onClose={() => setSelectedId(null)}
          onReview={reviewApplication}
        />
      )}
    </>
  );
}

export default ApplicationsTable;