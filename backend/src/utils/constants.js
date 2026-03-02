export const USER_ROLES = {
  CLIENT: "client",
  ADMIN: "admin",
  MECHANIC: "mechanic"
};

export const MECHANIC_STATUS = {
  FREE: "free",
  ON_WORK: "on_work",
  ON_LEAVE: "on_leave"
};

export const JOB_STATUS = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  IN_PROGRESS: "in_progress",
  AWAITING_PARTS: "awaiting_parts",
  COMPLETED: "completed",
  DECLINED: "declined"
};

export const PAYMENT_STATUS = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed"
};

export const SERVICE_CATALOG = [
  "Oil Change",
  "Routine Maintenance",
  "Car Wash",
  "Dent Repair",
  "Brake Service",
  "Battery Check",
  "Wheel Alignment",
  "AC Service",
  "Engine Diagnostics",
  "Tyre Rotation"
];

export const SERVICE_PRICE_MAP = {
  "Oil Change": 800,
  "Routine Maintenance": 1500,
  "Car Wash": 400,
  "Dent Repair": 2500,
  "Brake Service": 1800,
  "Battery Check": 600,
  "Wheel Alignment": 1200,
  "AC Service": 2200,
  "Engine Diagnostics": 1800,
  "Tyre Rotation": 700
};
