export type Role =
  | "super_admin"
  | "sub_admin"
  | "reseller"
  | "customer_owner"
  | "customer"
  | "agent";

export interface Profile {
  id: string;
  role: Role;
  full_name: string | null;
  email: string | null;
  customer_id: string | null;
  reseller_id: string | null;
}

export interface Customer {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  contact_name: string | null;
  plan: string | null;
  seat_limit: number | null;
  status: string | null;
  payment_status: string | null;
  renewal_date: string | null;
  balance: number | null;
  reseller_id: string | null;
  signup_source: string | null;
  created_at: string | null;
}

export interface Agent {
  id: string;
  customer_id: string | null;
  profile_id: string | null;
  name: string | null;
  email: string | null;
  sip_username: string | null;
  caller_id_e164: string | null;
  feat_campaigns: boolean;
  feat_messaging: boolean;
  feat_recording: boolean;
  feat_ai: boolean;
  is_active: boolean;
  presence: string | null;
}

export interface PhoneNumber {
  id: string;
  e164: string | null;
  provider: string | null;
  twilio_sid: string | null;
  country: string | null;
  type: string | null;
  status: string | null;
  customer_id: string | null;
  agent_id: string | null;
  monthly_cost: number | null;
}

export interface Call {
  id: string;
  customer_id: string | null;
  agent_id: string | null;
  direction: string | null;
  from_e164: string | null;
  to_e164: string | null;
  status: string | null;
  disposition: string | null;
  notes: string | null;
  started_at: string | null;
  ended_at: string | null;
  duration_sec: number | null;
  recording_ref: string | null;
  connexcs_call_id: string | null;
}
