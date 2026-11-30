-- Quran content imported by scripts/quran-data (download → build → upload).
-- Layer 1, read-only reference data. Our own reviewed lesson content comes later
-- in separate tables.
--
-- Public read (anon + authenticated): content_source, surah, ayah, division, word.
-- No public policy (dashboard, service role and future editor tools only):
-- gharib_*, tafsir_*, surah_info. These are third-party works kept as drafting
-- references; the app shows only our own reviewed meanings.

create table public.content_source (
  id text primary key,
  name text not null,
  publisher text not null,
  url text not null,
  licence text not null,
  rights text not null check (rights in ('open', 'classical', 'contemporary')),
  version text,
  file text not null,
  sha256 text not null,
  retrieved_at timestamptz not null
);
comment on table public.content_source is 'Where every imported dataset came from: licence, version, file checksum.';

create table public.surah (
  id smallint primary key check (id between 1 and 114),
  name_ar text not null,
  name_translit text not null,
  name_en text not null,
  revelation_place text not null check (revelation_place in ('meccan', 'medinan')),
  revelation_order smallint not null,
  ayah_count smallint not null,
  ruku_count smallint not null,
  first_ayah_id integer not null
);

create table public.ayah (
  id integer primary key check (id between 1 and 6236),
  surah_id smallint not null references public.surah (id),
  number smallint not null,
  text_uthmani text not null,
  basmala text,
  juz smallint not null check (juz between 1 and 30),
  hizb smallint not null check (hizb between 1 and 60),
  hizb_quarter smallint not null check (hizb_quarter between 1 and 240),
  manzil smallint not null check (manzil between 1 and 7),
  ruku smallint not null,
  page smallint not null check (page between 1 and 604),
  sajda text check (sajda in ('recommended', 'obligatory')),
  word_count smallint not null,
  unique (surah_id, number)
);
comment on column public.ayah.text_uthmani is 'Tanzil Uthmani text, verbatim. Never edit; display only in the quran-* styles.';
comment on column public.ayah.basmala is 'The basmala that opens ayah 1 in the Tanzil line, split off exactly as written (null when none).';
create index ayah_juz_idx on public.ayah (juz);
create index ayah_page_idx on public.ayah (page);

create table public.division (
  kind text not null check (kind in ('juz', 'hizb_quarter', 'manzil', 'ruku', 'page')),
  number smallint not null,
  start_ayah_id integer not null references public.ayah (id),
  primary key (kind, number)
);
create index division_start_ayah_idx on public.division (start_ayah_id);

create table public.word (
  id integer primary key,
  ayah_id integer not null references public.ayah (id),
  surah_id smallint not null references public.surah (id),
  ayah_number smallint not null,
  position smallint not null,
  location text not null unique,
  text_uthmani text not null,
  mark_before text,
  mark_after text,
  text_search text not null,
  unique (ayah_id, position)
);
comment on table public.word is 'Every word occurrence, keyed by surah:ayah:position. Lessons point at occurrences, never at text.';
comment on column public.word.text_search is 'Normalised letters for matching and search only; never displayed.';
create index word_surah_idx on public.word (surah_id, ayah_number);
create index word_text_search_idx on public.word (text_search);

create table public.gharib_book (
  id integer primary key,
  name text not null,
  author text not null,
  editor text,
  publisher text,
  edition text,
  source_id text not null references public.content_source (id)
);
create index gharib_book_source_idx on public.gharib_book (source_id);

create table public.gharib_entry (
  book_id integer not null references public.gharib_book (id),
  ayah_id integer not null references public.ayah (id),
  seq smallint not null,
  phrase text not null,
  meaning text not null,
  word_from smallint,
  word_to smallint,
  primary key (book_id, ayah_id, seq),
  check ((word_from is null) = (word_to is null) and word_from <= word_to)
);
comment on column public.gharib_entry.word_from is 'First word position the phrase was matched to (null if the matcher could not place it).';
create index gharib_entry_ayah_idx on public.gharib_entry (ayah_id);

create table public.tafsir_book (
  id integer primary key,
  name text not null,
  short_name text,
  author text,
  publisher text,
  edition text,
  rights text not null check (rights in ('classical', 'contemporary')),
  source_id text not null references public.content_source (id)
);
create index tafsir_book_source_idx on public.tafsir_book (source_id);

create table public.tafsir_entry (
  book_id integer not null references public.tafsir_book (id),
  ayah_id integer not null references public.ayah (id),
  seq smallint not null,
  text text not null,
  primary key (book_id, ayah_id, seq)
);
create index tafsir_entry_ayah_idx on public.tafsir_entry (ayah_id);

create table public.surah_info (
  surah_id smallint not null references public.surah (id),
  key text not null,
  title text not null,
  value text not null,
  source_id text not null references public.content_source (id),
  primary key (surah_id, key)
);
comment on table public.surah_info is 'Quranpedia surah notes (HTML). Quoted ayat inside are not Tanzil text: never display them as Quran.';
create index surah_info_source_idx on public.surah_info (source_id);

-- Row-level security on every table.
alter table public.content_source enable row level security;
alter table public.surah enable row level security;
alter table public.ayah enable row level security;
alter table public.division enable row level security;
alter table public.word enable row level security;
alter table public.gharib_book enable row level security;
alter table public.gharib_entry enable row level security;
alter table public.tafsir_book enable row level security;
alter table public.tafsir_entry enable row level security;
alter table public.surah_info enable row level security;

create policy "Quran reference data is readable by everyone" on public.content_source for select to anon, authenticated using (true);
create policy "Quran reference data is readable by everyone" on public.surah for select to anon, authenticated using (true);
create policy "Quran reference data is readable by everyone" on public.ayah for select to anon, authenticated using (true);
create policy "Quran reference data is readable by everyone" on public.division for select to anon, authenticated using (true);
create policy "Quran reference data is readable by everyone" on public.word for select to anon, authenticated using (true);

-- Writes only through migrations or the service role: no insert/update/delete grants for app roles.
revoke insert, update, delete, truncate on
  public.content_source, public.surah, public.ayah, public.division, public.word,
  public.gharib_book, public.gharib_entry, public.tafsir_book, public.tafsir_entry, public.surah_info
from anon, authenticated;
