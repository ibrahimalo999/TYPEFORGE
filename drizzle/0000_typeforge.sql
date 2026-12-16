CREATE TABLE tf_people (
  owner TEXT PRIMARY KEY NOT NULL,
  account TEXT NOT NULL UNIQUE,
  handle TEXT NOT NULL COLLATE NOCASE UNIQUE,
  given TEXT NOT NULL,
  family TEXT NOT NULL,
  avatar TEXT NOT NULL,
  photo TEXT NOT NULL,
  frame TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0,
  listed INTEGER NOT NULL DEFAULT 0,
  ranking INTEGER NOT NULL DEFAULT 0,
  rev INTEGER NOT NULL DEFAULT 1
);
--> statement-breakpoint
CREATE TABLE tf_edges (
  src TEXT NOT NULL REFERENCES tf_people(account) ON DELETE CASCADE,
  dst TEXT NOT NULL REFERENCES tf_people(account) ON DELETE CASCADE,
  CHECK (src <> dst),
  PRIMARY KEY (src,dst)
);
--> statement-breakpoint
CREATE INDEX tf_inbound ON tf_edges(dst,src);
--> statement-breakpoint
CREATE TABLE tf_results (
  account TEXT NOT NULL REFERENCES tf_people(account) ON DELETE CASCADE,
  rid TEXT NOT NULL,
  stamp INTEGER NOT NULL,
  lang TEXT NOT NULL,
  correct INTEGER,
  total INTEGER,
  summary TEXT NOT NULL,
  PRIMARY KEY(account,rid)
);
--> statement-breakpoint
CREATE INDEX tf_recent ON tf_results(account,stamp DESC);
--> statement-breakpoint
CREATE INDEX tf_speed ON tf_results(lang,correct DESC) WHERE correct IS NOT NULL;
