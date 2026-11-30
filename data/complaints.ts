import { AdminComplaint } from "@/types/complaint";

export const complaints: AdminComplaint[] = [
  {
    id: "CP-041",
    type: "No-show",
    reason: "Craftsman did not arrive for the agreed appointment.",
    details:
      "Reporter booked an AC maintenance visit for Saturday morning and waited three hours. The craftsman stopped answering calls after the agreed time.",
    reporter: "Dina Mahmoud",
    craftsmanId: "cr-001",
    craftsmanName: "Mohamed El-Sayed",
    createdAt: "2026-11-18",
    status: "new",
  },
  {
    id: "CP-040",
    type: "Overcharging",
    reason: "Charged more than the quoted price for a water heater installation.",
    details:
      "The craftsman agreed on 850 EGP over the phone, then demanded 1,400 EGP upon completion without prior notice or additional parts.",
    reporter: "Hany Farouk",
    craftsmanId: "cr-002",
    craftsmanName: "Sayed El-Sherbiny",
    createdAt: "2026-11-16",
    status: "new",
  },
  {
    id: "CP-039",
    type: "Poor workmanship",
    reason: "Wall paint started peeling within two weeks of the job.",
    details:
      "Living room walls were painted without proper primer or putty sanding. Paint began bubbling and peeling along the window frame after 10 days.",
    reporter: "Mona Adel",
    craftsmanId: "cr-003",
    craftsmanName: "Tarek Ismail",
    createdAt: "2026-11-14",
    status: "new",
  },
  {
    id: "CP-038",
    type: "Unprofessional behavior",
    reason: "Left electrical wiring exposed after finishing panel work.",
    details:
      "Reporter noted that two junction boxes were left uncovered in a hallway accessible to children. Issue was escalated and inspected.",
    reporter: "Khaled Nabil",
    craftsmanId: "cr-004",
    craftsmanName: "Mahmoud Abdelrahman",
    createdAt: "2026-11-09",
    status: "resolved",
  },
  {
    id: "CP-037",
    type: "No-show",
    reason: "Cancelled twice on the morning of the scheduled carpentry repair.",
    details:
      "Reporter took time off work twice for kitchen cabinet hinge replacement, and both visits were cancelled less than an hour before arrival.",
    reporter: "Salma Hassan",
    craftsmanId: "cr-005",
    craftsmanName: "Ahmed Fathy",
    createdAt: "2026-11-05",
    status: "resolved",
  },
];
