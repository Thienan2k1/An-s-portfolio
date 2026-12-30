// Saves every message in Postgres (Neon). The table is created the first time the form is used.
const { neon } = require('@neondatabase/serverless');

// Messages allowed: per visitor in a minute, per visitor in a day, and from everyone in a day (Resend's free plan sends 100).
const LIMITS = { minute: 3, day: 10, all: 90 };

let sql, ready;
const connect = () => {
  sql ||= neon(process.env.DATABASE_URL);
  ready ||= sql.transaction([
    sql`SELECT pg_advisory_xact_lock(727002)`, // two first visitors at once must not both create it
    sql`CREATE TABLE IF NOT EXISTS contact_messages (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      created_at timestamptz NOT NULL DEFAULT now(),
      name text NOT NULL,
      email text NOT NULL,
      message text NOT NULL,
      status text NOT NULL DEFAULT 'waiting', -- sent, limited, robot, failed
      error text,
      page text,
      visitor text NOT NULL
    )`,
    sql`CREATE INDEX IF NOT EXISTS contact_messages_created_at ON contact_messages (created_at)`,
  ]).catch((e) => { ready = undefined; throw e; });
  return ready;
};

exports.open = async ({ name, email, message, page, visitor }) => {
  await connect();
  const [[row], [count]] = await sql.transaction([
    sql`INSERT INTO contact_messages (name, email, message, page, visitor) VALUES (${name}, ${email}, ${message}, ${page}, ${visitor}) RETURNING id`,
    sql`SELECT count(*) FILTER (WHERE visitor = ${visitor} AND created_at > now() - interval '1 minute')::int AS minute,
      count(*) FILTER (WHERE visitor = ${visitor})::int AS day,
      count(*) FILTER (WHERE status NOT IN ('limited', 'robot'))::int AS all
      FROM contact_messages WHERE created_at > now() - interval '1 day'`,
  ]);
  return { id: row.id, limited: Object.keys(LIMITS).some((k) => count[k] > LIMITS[k]) };
};

exports.close = async (id, status, error = null) => { await sql`UPDATE contact_messages SET status = ${status}, error = ${error} WHERE id = ${id}`; };
