import "server-only";
import { CAPS, isIdeaStatus, isWatch, isWorkStatus } from "./constants";
import { addDays } from "./dates";
import { sql } from "./db";
import { asIso, capMessage, flag, HttpError, likePattern } from "./http";
import type {
  Day,
  DayPayload,
  DaySummary,
  Idea,
  IdeaStatus,
  SearchResults,
  SearchWork,
  Summary,
  WatchId,
  Work,
  WorkStatus,
} from "./types";

type DayRow = {
  id: string;
  log_date: string;
  watch: string;
  voyage: string;
  plant_note: string;
  handover: string;
};

type WorkRow = {
  id: string;
  title: string;
  detail: string;
  system: string;
  status: string;
  log_date?: string;
  watch?: string;
};

type IdeaRow = {
  id: string;
  day_id: string | null;
  log_date: string | null;
  watch: string | null;
  title: string;
  system: string;
  symptom: string;
  hypothesis: string;
  next_check: string;
  finding: string;
  status: string;
  updated_at: unknown;
};

const DAY_RETURNING = `id, log_date::text as log_date, watch, voyage, plant_note, handover`;

const IDEA_SELECT = `
  i.id, i.day_id, d.log_date::text as log_date, d.watch,
  i.title, i.system, i.symptom, i.hypothesis, i.next_check, i.finding, i.status, i.updated_at
`;

function mapDay(row: DayRow): Day {
  if (!isWatch(row.watch)) throw new HttpError(500, "Could not read that page.");
  return {
    id: row.id,
    logDate: row.log_date,
    watch: row.watch,
    voyage: row.voyage,
    plantNote: row.plant_note,
    handover: row.handover,
  };
}

function mapWork(row: WorkRow): Work {
  if (!isWorkStatus(row.status)) throw new HttpError(500, "Could not read that job.");
  return {
    id: row.id,
    title: row.title,
    detail: row.detail,
    system: row.system,
    status: row.status,
  };
}

function mapSearchWork(row: WorkRow): SearchWork {
  if (!row.log_date || !row.watch || !isWatch(row.watch)) throw new HttpError(500, "Could not read that job.");
  return { ...mapWork(row), logDate: row.log_date, watch: row.watch };
}

function mapIdea(row: IdeaRow): Idea {
  const status: IdeaStatus = isIdeaStatus(row.status) ? row.status : "open";
  const watch = row.watch && isWatch(row.watch) ? row.watch : null;
  return {
    id: row.id,
    dayId: row.day_id,
    logDate: row.log_date,
    watch,
    title: row.title,
    system: row.system,
    symptom: row.symptom,
    hypothesis: row.hypothesis,
    nextCheck: row.next_check,
    finding: row.finding,
    status,
    updatedAt: asIso(row.updated_at),
  };
}

async function scalar(text: string, params: unknown[]): Promise<number> {
  const rows = await sql<{ n: number | string }>(text, params);
  return Number(rows[0]?.n ?? 0);
}

async function findDay(owner: string, date: string, watch: WatchId): Promise<Day | null> {
  const rows = await sql<DayRow>(
    `select ${DAY_RETURNING} from days where owner = $1 and log_date = $2::date and watch = $3`,
    [owner, date, watch],
  );
  return rows[0] ? mapDay(rows[0]) : null;
}

async function assertDayRoom(owner: string): Promise<void> {
  const count = await scalar("select count(*)::int as n from days where owner = $1", [owner]);
  if (count >= CAPS.days) throw new HttpError(400, capMessage("days"));
}

export async function ensureDay(owner: string, date: string, watch: WatchId): Promise<Day> {
  const existing = await findDay(owner, date, watch);
  if (existing) return existing;
  await assertDayRoom(owner);
  const rows = await sql<DayRow>(
    `insert into days (id, owner, log_date, watch)
     values ($1, $2, $3::date, $4)
     on conflict (owner, log_date, watch) do update set updated_at = days.updated_at
     returning ${DAY_RETURNING}`,
    [crypto.randomUUID(), owner, date, watch],
  );
  if (!rows[0]) throw new HttpError(500, "Could not save that page.");
  return mapDay(rows[0]);
}

export async function getDay(owner: string, date: string, watch: WatchId): Promise<DayPayload> {
  const day = await findDay(owner, date, watch);
  if (!day) return { day: null, works: [], ideas: [] };
  const [works, ideas] = await Promise.all([listWorks(owner, day.id), listIdeasForDay(owner, day.id)]);
  return { day, works, ideas };
}

export async function saveDay(
  owner: string,
  date: string,
  watch: WatchId,
  fields: { voyage: string; plantNote: string; handover: string },
): Promise<Day> {
  const existing = await findDay(owner, date, watch);
  if (!existing) await assertDayRoom(owner);
  const rows = await sql<DayRow>(
    `insert into days (id, owner, log_date, watch, voyage, plant_note, handover)
     values ($1, $2, $3::date, $4, $5, $6, $7)
     on conflict (owner, log_date, watch) do update set
       voyage = excluded.voyage,
       plant_note = excluded.plant_note,
       handover = excluded.handover,
       updated_at = now()
     returning ${DAY_RETURNING}`,
    [crypto.randomUUID(), owner, date, watch, fields.voyage, fields.plantNote, fields.handover],
  );
  if (!rows[0]) throw new HttpError(500, "Could not save that page.");
  return mapDay(rows[0]);
}

export async function getSummary(owner: string): Promise<Summary> {
  const [openIdeas, days] = await Promise.all([
    scalar("select count(*)::int as n from ideas where owner = $1 and status = 'open'", [owner]),
    sql<{
      id: string;
      log_date: string;
      watch: string;
      voyage: string;
      work_count: number | string;
      done_count: number | string;
      idea_count: number | string;
      has_handover: unknown;
      has_plant: unknown;
    }>(
      `select d.id, d.log_date::text as log_date, d.watch, d.voyage,
         (select count(*)::int from works w where w.day_id = d.id and w.owner = d.owner) as work_count,
         (select count(*)::int from works w where w.day_id = d.id and w.owner = d.owner and w.status = 'done') as done_count,
         (select count(*)::int from ideas i where i.day_id = d.id and i.owner = d.owner) as idea_count,
         (d.handover <> '') as has_handover,
         (d.plant_note <> '') as has_plant
       from days d
       where d.owner = $1
         and (
           d.voyage <> '' or d.plant_note <> '' or d.handover <> ''
           or exists (select 1 from works w where w.day_id = d.id and w.owner = d.owner)
           or exists (select 1 from ideas i where i.day_id = d.id and i.owner = d.owner)
         )
       order by d.log_date desc,
         case d.watch
           when '00-04' then 0
           when '04-08' then 1
           when '08-12' then 2
           when '12-16' then 3
           when '16-20' then 4
           when '20-24' then 5
           else 6
         end
       limit 180`,
      [owner],
    ),
  ]);

  return {
    openIdeas,
    days: days.flatMap((row): DaySummary[] => {
      if (!isWatch(row.watch)) return [];
      return [
        {
          id: row.id,
          logDate: row.log_date,
          watch: row.watch,
          voyage: row.voyage,
          workCount: Number(row.work_count),
          doneCount: Number(row.done_count),
          ideaCount: Number(row.idea_count),
          hasHandover: flag(row.has_handover),
          hasPlant: flag(row.has_plant),
        },
      ];
    }),
  };
}

async function listWorks(owner: string, dayId: string): Promise<Work[]> {
  const rows = await sql<WorkRow>(
    `select id, title, detail, system, status
     from works
     where owner = $1 and day_id = $2
     order by sort_order asc, created_at asc`,
    [owner, dayId],
  );
  return rows.map(mapWork);
}

async function listIdeasForDay(owner: string, dayId: string): Promise<Idea[]> {
  const rows = await sql<IdeaRow>(
    `select ${IDEA_SELECT}
     from ideas i
     left join days d on d.id = i.day_id and d.owner = i.owner
     where i.owner = $1 and i.day_id = $2
     order by i.created_at asc`,
    [owner, dayId],
  );
  return rows.map(mapIdea);
}

export async function listIdeas(owner: string, status: IdeaStatus | null): Promise<{ ideas: Idea[]; truncated: boolean }> {
  const params: unknown[] = [owner];
  let where = "where i.owner = $1";
  if (status) {
    params.push(status);
    where += ` and i.status = $${params.length}`;
  }
  const rows = await sql<IdeaRow>(
    `select ${IDEA_SELECT}
     from ideas i
     left join days d on d.id = i.day_id and d.owner = i.owner
     ${where}
     order by i.updated_at desc
     limit 301`,
    params,
  );
  return { ideas: rows.slice(0, 300).map(mapIdea), truncated: rows.length > 300 };
}

async function ideaById(owner: string, id: string): Promise<Idea | null> {
  const rows = await sql<IdeaRow>(
    `select ${IDEA_SELECT}
     from ideas i
     left join days d on d.id = i.day_id and d.owner = i.owner
     where i.owner = $1 and i.id = $2`,
    [owner, id],
  );
  return rows[0] ? mapIdea(rows[0]) : null;
}

type WorkInput = { title: string; detail: string; system: string; status: WorkStatus };

async function insertWork(owner: string, dayId: string, input: WorkInput): Promise<Work> {
  const count = await scalar("select count(*)::int as n from works where owner = $1 and day_id = $2", [owner, dayId]);
  if (count >= CAPS.worksPerDay) throw new HttpError(400, capMessage("works"));
  const rows = await sql<WorkRow>(
    `insert into works (id, owner, day_id, title, detail, system, status, sort_order)
     values ($1, $2, $3, $4, $5, $6, $7, coalesce((select max(sort_order) + 1 from works where day_id = $3), 1))
     returning id, title, detail, system, status`,
    [crypto.randomUUID(), owner, dayId, input.title, input.detail, input.system, input.status],
  );
  if (!rows[0]) throw new HttpError(500, "Could not save that job.");
  return mapWork(rows[0]);
}

export async function addWork(owner: string, date: string, watch: WatchId, input: WorkInput): Promise<Work> {
  const day = await ensureDay(owner, date, watch);
  return insertWork(owner, day.id, input);
}

export async function updateWork(owner: string, id: string, input: WorkInput): Promise<Work> {
  const rows = await sql<WorkRow>(
    `update works
     set title = $1, detail = $2, system = $3, status = $4, updated_at = now()
     where id = $5 and owner = $6
     returning id, title, detail, system, status`,
    [input.title, input.detail, input.system, input.status, id, owner],
  );
  if (!rows[0]) throw new HttpError(404, "That record is not on this journal.");
  return mapWork(rows[0]);
}

export async function deleteWork(owner: string, id: string): Promise<void> {
  const rows = await sql<{ id: string }>("delete from works where id = $1 and owner = $2 returning id", [id, owner]);
  if (!rows[0]) throw new HttpError(404, "That record is not on this journal.");
}

export async function carryWork(
  owner: string,
  id: string,
): Promise<{ work: Work; destinationDate: string; alreadyThere: boolean }> {
  const rows = await sql<WorkRow>(
    `select w.id, w.title, w.detail, w.system, w.status, d.log_date::text as log_date, d.watch
     from works w
     join days d on d.id = w.day_id and d.owner = w.owner
     where w.id = $1 and w.owner = $2`,
    [id, owner],
  );
  const source = rows[0];
  if (!source?.log_date || !source.watch || !isWatch(source.watch)) {
    throw new HttpError(404, "That record is not on this journal.");
  }
  if (source.status === "done") throw new HttpError(400, "Finished jobs stay on this page.");
  const destinationDate = addDays(source.log_date, 1);
  const day = await ensureDay(owner, destinationDate, source.watch);
  const duplicate = await sql<{ id: string }>(
    "select id from works where day_id = $1 and owner = $2 and title = $3 limit 1",
    [day.id, owner, source.title],
  );
  const alreadyThere = Boolean(duplicate[0]);
  if (!alreadyThere) {
    await insertWork(owner, day.id, {
      title: source.title,
      detail: source.detail,
      system: source.system,
      status: "planned",
    });
  }
  const work = await updateWork(owner, id, {
    title: source.title,
    detail: source.detail,
    system: source.system,
    status: "carried",
  });
  return { work, destinationDate, alreadyThere };
}

type IdeaInput = {
  title: string;
  system: string;
  symptom: string;
  hypothesis: string;
  nextCheck: string;
  finding: string;
  status: IdeaStatus;
  date: string | null;
  watch: WatchId | null;
};

export async function addIdea(owner: string, input: IdeaInput): Promise<Idea> {
  const count = await scalar("select count(*)::int as n from ideas where owner = $1", [owner]);
  if (count >= CAPS.ideas) throw new HttpError(400, capMessage("ideas"));
  let dayId: string | null = null;
  if (input.date && input.watch) {
    dayId = (await ensureDay(owner, input.date, input.watch)).id;
  }
  const id = crypto.randomUUID();
  const rows = await sql<{ id: string }>(
    `insert into ideas (id, owner, day_id, title, system, symptom, hypothesis, next_check, finding, status)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     returning id`,
    [id, owner, dayId, input.title, input.system, input.symptom, input.hypothesis, input.nextCheck, input.finding, input.status],
  );
  if (!rows[0]) throw new HttpError(500, "Could not save that idea.");
  const idea = await ideaById(owner, rows[0].id);
  if (!idea) throw new HttpError(500, "Could not save that idea.");
  return idea;
}

export async function updateIdea(owner: string, id: string, input: Omit<IdeaInput, "date" | "watch">): Promise<Idea> {
  const rows = await sql<{ id: string }>(
    `update ideas
     set title = $1, system = $2, symptom = $3, hypothesis = $4, next_check = $5, finding = $6, status = $7, updated_at = now()
     where id = $8 and owner = $9
     returning id`,
    [input.title, input.system, input.symptom, input.hypothesis, input.nextCheck, input.finding, input.status, id, owner],
  );
  if (!rows[0]) throw new HttpError(404, "That record is not on this journal.");
  const idea = await ideaById(owner, rows[0].id);
  if (!idea) throw new HttpError(404, "That record is not on this journal.");
  return idea;
}

export async function deleteIdea(owner: string, id: string): Promise<void> {
  const rows = await sql<{ id: string }>("delete from ideas where id = $1 and owner = $2 returning id", [id, owner]);
  if (!rows[0]) throw new HttpError(404, "That record is not on this journal.");
}

export async function searchJournal(owner: string, query: string): Promise<SearchResults> {
  const pattern = likePattern(query);
  const [works, ideas] = await Promise.all([
    sql<WorkRow>(
      `select w.id, w.title, w.detail, w.system, w.status, d.log_date::text as log_date, d.watch
       from works w
       join days d on d.id = w.day_id and d.owner = w.owner
       where w.owner = $1
         and (w.title ilike $2 escape '\\' or w.detail ilike $2 escape '\\' or w.system ilike $2 escape '\\')
       order by d.log_date desc, w.created_at desc
       limit 20`,
      [owner, pattern],
    ),
    sql<IdeaRow>(
      `select ${IDEA_SELECT}
       from ideas i
       left join days d on d.id = i.day_id and d.owner = i.owner
       where i.owner = $1
         and (
           i.title ilike $2 escape '\\'
           or i.system ilike $2 escape '\\'
           or i.symptom ilike $2 escape '\\'
           or i.hypothesis ilike $2 escape '\\'
           or i.next_check ilike $2 escape '\\'
           or i.finding ilike $2 escape '\\'
         )
       order by i.updated_at desc
       limit 20`,
      [owner, pattern],
    ),
  ]);
  return { works: works.map(mapSearchWork), ideas: ideas.map(mapIdea) };
}
