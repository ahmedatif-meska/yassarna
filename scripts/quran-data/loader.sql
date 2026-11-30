-- Temporary loader for `npm run data:upload`. Lets the upload script write the
-- built rows through the public API without the secret/service-role key:
-- every call must carry a one-time token whose sha256 is baked in below.
--
-- 1. Make a token:   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
-- 2. Put its sha256 in place of __TOKEN_SHA256__ and apply this as a migration
--    (add_temporary_import_loader).
-- 3. YASSARNA_IMPORT_TOKEN=<token> npm run data:upload
-- 4. Apply the drop at the bottom as a migration (drop_temporary_import_loader).
-- Never commit the token; the loader must not stay in the database.

create function public.yassarna_import(p_token text, p_action text, p_table text default null, p_rows jsonb default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  if encode(pg_catalog.sha256(convert_to(p_token, 'UTF8')), 'hex') <> '__TOKEN_SHA256__' then
    raise exception 'invalid import token' using errcode = '42501';
  end if;
  if p_action = 'reset' then
    truncate public.surah_info, public.tafsir_entry, public.tafsir_book, public.gharib_entry,
      public.gharib_book, public.word, public.division, public.ayah, public.surah, public.content_source;
    return 0;
  end if;
  if p_action <> 'insert' or p_table not in ('content_source', 'surah', 'ayah', 'division', 'word',
      'gharib_book', 'gharib_entry', 'tafsir_book', 'tafsir_entry', 'surah_info') then
    raise exception 'unknown action or table';
  end if;
  execute format('insert into public.%I select * from jsonb_populate_recordset(null::public.%I, $1)', p_table, p_table)
    using p_rows;
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.yassarna_import(text, text, text, jsonb) from public;
grant execute on function public.yassarna_import(text, text, text, jsonb) to anon;

-- After the upload (separate migration):
-- drop function public.yassarna_import(text, text, text, jsonb);
