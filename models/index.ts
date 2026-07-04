// Importing this module registers every Mongoose schema exactly once, regardless of
// which route or lib function connects to the database first. Without this, a model
// referenced only via `populate()` (e.g. "Patient" from Bill/Appointment) throws
// MissingSchemaError if its own module was never imported earlier in the request.
export * from "./User"
export * from "./Patient"
export * from "./Appointment"
export * from "./Bill"
export * from "./Expense"
export * from "./Settings"
