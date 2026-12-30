// Saves every question and answer in Postgres (Neon). The table is created the first time the chat is used.
const { neon } = require('@neondatabase/serverless');

// Questions allowed: per visitor in a minute, per visitor in a day, and from everyone in a day.
const LIMITS = { minute: 10, day: 40, all: 400 };

let sql, ready;
const connect = () => {
  sql ||= neon(process.env.DATABASE_URL);
  ready ||= sql.transaction([
    sql`SELECT pg_advisory_xact_lock(727001)`, // two first visitors at once must not both create it
    sql`CREATE TABLE IF NOT EXISTS chat_messages (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      created_at timestamptz NOT NULL DEFAULT now(),
      question text NOT NULL,
      answer text,
      status text NOT NULL DEFAULT 'waiting', -- answered, refused, limited, failed
      page text,
      session_id uuid NOT NULL,
      visitor text NOT NULL
    )`,
    sql`ALTER TABLE chat_messages ADD COLUMN IF NOT EXISTS error text`, // why Gemini failed, also when a later try worked
    sql`CREATE INDEX IF NOT EXISTS chat_messages_created_at ON chat_messages (created_at)`,
    sql`CREATE INDEX IF NOT EXISTS chat_messages_session ON chat_messages (session_id, id)`,
  ]).catch((e) => { ready = undefined; throw e; });
  return ready;
};

// Saves the question, and returns the last turns of this chat and whether the visitor is over a limit.
exports.open = async ({ session, visitor, page, question }) => {
  await connect();
  const [[row], [count], history] = await sql.transaction([
    sql`INSERT INTO chat_messages (session_id, visitor, page, question) VALUES (${session}, ${visitor}, ${page}, ${question}) RETURNING id`,
    sql`SELECT count(*) FILTER (WHERE visitor = ${visitor} AND created_at > now() - interval '1 minute')::int AS minute,
      count(*) FILTER (WHERE visitor = ${visitor})::int AS day,
      count(*) FILTER (WHERE status <> 'limited')::int AS all
      FROM chat_messages WHERE created_at > now() - interval '1 day'`,
    sql`SELECT question, answer FROM chat_messages WHERE session_id = ${session} AND status = 'answered' ORDER BY id DESC LIMIT 4`,
  ]);
  return { id: row.id, history: history.reverse(), limited: Object.keys(LIMITS).some((k) => count[k] > LIMITS[k]) };
};

exports.close = async (id, { status, answer, error = null }) => { await sql`UPDATE chat_messages SET status = ${status}, answer = ${answer}, error = ${error} WHERE id = ${id}`; };
