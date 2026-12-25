-- The contracts database (Cloudflare D1, binding CONTRACTS_DB). The files themselves are in the KV namespace CONTRACTS_FILES.
CREATE TABLE IF NOT EXISTS contracts (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL, created_by TEXT NOT NULL, updated_at TEXT NOT NULL, updated_by TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS contract_files (id TEXT PRIMARY KEY, contract_id TEXT NOT NULL, name TEXT NOT NULL, size INTEGER NOT NULL, added_at TEXT NOT NULL, added_by TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS contract_files_contract ON contract_files (contract_id);
CREATE TABLE IF NOT EXISTS contract_readers (email TEXT PRIMARY KEY, added_at TEXT NOT NULL, added_by TEXT NOT NULL);
