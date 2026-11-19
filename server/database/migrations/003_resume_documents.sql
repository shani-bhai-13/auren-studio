-- Single active public résumé PDF. Keep small documents in PostgreSQL for this starter deployment.
CREATE TABLE IF NOT EXISTS resume_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name VARCHAR(180) NOT NULL,
  mime_type VARCHAR(80) NOT NULL DEFAULT 'application/pdf' CHECK (mime_type = 'application/pdf'),
  file_size INTEGER NOT NULL CHECK (file_size > 0 AND file_size <= 5242880),
  file_data BYTEA NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS resume_documents_uploaded_at_idx ON resume_documents (uploaded_at DESC);
