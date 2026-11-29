export type OpportunityType = "Job" | "Internship" | "Volunteering";
export type OpportunityStatus = "Active" | "Pending" | "Expired";
export type AccountRole = "admin" | "company" | "student";

export type OpportunityRecord = {
  id: string;
  type: OpportunityType;
  title: string;
  organization: string;
  location: string;
  status: OpportunityStatus;
  createdAt: string;
  companyId?: string;
  description?: string;
  requirements?: string;
  schedule?: string;
  shadowDay?: boolean;
};

export type MemberRecord = {
  id: string;
  name: string;
  organization: string;
  role: string;
  joinedAt: string;
};

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
  organization?: string;
};

export type ApplicationRecord = {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  organization: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  message: string;
  guardianConsent: boolean;
  status: "Submitted" | "Reviewed";
  createdAt: string;
};
