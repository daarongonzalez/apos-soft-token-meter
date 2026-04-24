// Maps known CSV column name variants to UsageEvent field names.
// Sources: OpenAI usage export, Anthropic Console export, generic REST logs.

export type MeterField =
  | "external_request_id"
  | "model"
  | "tokens_in"
  | "tokens_out"
  | "cost_usd"
  | "run_id"
  | "created_at"
  | "provider"
  | "skip";

const ALIASES: Record<string, MeterField> = {
  // external_request_id
  request_id: "external_request_id",
  external_request_id: "external_request_id",
  id: "external_request_id",
  event_id: "external_request_id",
  log_id: "external_request_id",

  // model
  model: "model",
  model_id: "model",
  engine: "model",
  deployment: "model",
  model_name: "model",

  // tokens_in
  prompt_tokens: "tokens_in",
  input_tokens: "tokens_in",
  tokens_in: "tokens_in",
  input_token_count: "tokens_in",
  prompt_token_count: "tokens_in",
  context_tokens: "tokens_in",

  // tokens_out
  completion_tokens: "tokens_out",
  output_tokens: "tokens_out",
  tokens_out: "tokens_out",
  output_token_count: "tokens_out",
  completion_token_count: "tokens_out",
  generated_tokens: "tokens_out",

  // cost_usd
  cost: "cost_usd",
  cost_usd: "cost_usd",
  total_cost: "cost_usd",
  cost_dollars: "cost_usd",
  amount: "cost_usd",
  price: "cost_usd",
  spend: "cost_usd",
  usage_cost: "cost_usd",

  // run_id
  run_id: "run_id",
  session_id: "run_id",
  trace_id: "run_id",
  conversation_id: "run_id",
  thread_id: "run_id",

  // created_at / timestamp
  created_at: "created_at",
  timestamp: "created_at",
  occurred_at: "created_at",
  date: "created_at",
  datetime: "created_at",
  request_time: "created_at",
  time: "created_at",
  created: "created_at",
  event_time: "created_at",

  // provider
  provider: "provider",
  api_provider: "provider",
  vendor: "provider",
  service: "provider",
};

export function inferField(header: string): MeterField {
  const normalized = header.toLowerCase().trim().replace(/[\s\-]/g, "_");
  return ALIASES[normalized] ?? "skip";
}

export const METER_FIELD_LABELS: Record<MeterField, string> = {
  external_request_id: "Request ID",
  model: "Model",
  tokens_in: "Input tokens",
  tokens_out: "Output tokens",
  cost_usd: "Cost (USD)",
  run_id: "Run / Session ID",
  created_at: "Timestamp",
  provider: "Provider",
  skip: "Skip",
};

export const ALL_METER_FIELDS: MeterField[] = [
  "model",
  "tokens_in",
  "tokens_out",
  "created_at",
  "provider",
  "cost_usd",
  "external_request_id",
  "run_id",
  "skip",
];
