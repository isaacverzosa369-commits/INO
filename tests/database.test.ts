import { test } from "node:test";
import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";
import { initialData } from "../src/domain.ts";
test("Supabase migration enforces user isolation, revisions, and attendance invariants", async () => {
  const db = new PGlite({ extensions: { btree_gist } });
  await db.exec(
    `create schema auth; create schema extensions; create role anon; create role authenticated; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon; set search_path=public,extensions;`,
  );
  await db.exec(
    await readFile(
      new URL("../supabase/migrations/202612230001_ino.sql", import.meta.url),
      "utf8",
    ),
  );
  await db.exec(
    await readFile(
      new URL(
        "../supabase/migrations/202612230002_security_hardening.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  await db.exec(
    await readFile(
      new URL(
        "../supabase/migrations/202612230003_ino_brand.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  const alice = "00000000-0000-4000-8000-000000000001",
    bob = "00000000-0000-4000-8000-000000000002";
  await db.query("insert into auth.users(id) values($1),($2)", [alice, bob]);
  await db.exec(`set role authenticated;`);
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
    alice,
  ]);
  const payload = {
    ...initialData,
    attendance: [
      {
        id: "a1",
        start: 1000000,
        end: 2000000,
        breaks: [{ start: 1200000, end: 1300000 }],
      },
    ],
    journals: [
      {
        id: "j1",
        date: "2026-01-01",
        title: "Alice private notes",
        body: "Private",
        updatedAt: 1000000,
      },
    ],
    transactions: [
      {
        id: "t1",
        date: "2026-01-01",
        kind: "expense",
        amount: 29,
        category: "Food",
        note: "Lunch",
      },
    ],
  };
  const saved = await db.query<{ save_workspace: number }>(
    "select public.save_workspace($1,$2)",
    [0, payload],
  );
  assert.equal(saved.rows[0].save_workspace, 1);
  const read = await db.query<{ read_workspace: any }>(
    "select public.read_workspace()",
  );
  assert.equal(
    read.rows[0].read_workspace.data.journals[0].title,
    "Alice private notes",
  );
  assert.equal(read.rows[0].read_workspace.data.transactions[0].amount, 29);
  assert.equal(
    read.rows[0].read_workspace.data.attendance[0].breaks[0].start,
    1200000,
  );
  await assert.rejects(
    db.query("select public.save_workspace($1,$2)", [0, payload]),
    /INO_CONFLICT/,
  );
  await assert.rejects(
    db.query("select public.save_workspace($1,$2)", [
      1,
      {
        ...payload,
        attendance: [
          ...payload.attendance,
          { id: "overlap", start: 1500000, end: 2200000, breaks: [] },
        ],
      },
    ]),
    /exclusion constraint/,
  );
  await assert.rejects(
    db.query("select public.save_workspace($1,$2)", [
      1,
      {
        ...payload,
        attendance: [
          {
            id: "bad",
            start: 1000000,
            end: 2000000,
            breaks: [{ start: 900000, end: 1100000 }],
          },
        ],
      },
    ]),
    /within its attendance/,
  );
  for (const [revision, bad] of [
    [null, payload],
    [1, { ...payload, settings: { ...payload.settings, theme: null } }],
    [1, { ...payload, settings: { ...payload.settings, allowance: null } }],
    [1, { ...payload, settings: { ...payload.settings, allowance: 0.5 } }],
    [1, { ...payload, drafts: [] }],
    [
      1,
      { ...payload, attendance: [{ ...payload.attendance[0], breaks: null }] },
    ],
    [
      1,
      {
        ...payload,
        transactions: [{ ...payload.transactions[0], amount: 0.5 }],
      },
    ],
  ]) {
    await assert.rejects(
      db.query("select public.save_workspace($1,$2)", [revision, bad]),
      /Invalid/,
    );
    const unchanged = await db.query<{ read_workspace: any }>(
      "select public.read_workspace()",
    );
    assert.equal(unchanged.rows[0].read_workspace.revision, 1);
    assert.equal(
      unchanged.rows[0].read_workspace.data.journals[0].title,
      "Alice private notes",
    );
  }
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [bob]);
  assert.equal(
    (await db.query("select * from public.journal_entries")).rows.length,
    0,
  );
  const empty = await db.query<{ read_workspace: any }>(
    "select public.read_workspace()",
  );
  assert.equal(empty.rows[0].read_workspace.data, null);
  await assert.rejects(
    db.query(
      "insert into public.journal_entries(user_id,id,entry_date,title,updated_at) values($1,'evil','2026-01-01','Overwrite',now())",
      [alice],
    ),
    /permission denied/,
  );
  await db.exec("reset role; set role anon;");
  await assert.rejects(
    db.query("select public.read_workspace()"),
    /permission denied/,
  );
  await db.close();
});
