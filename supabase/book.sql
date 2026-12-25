-- The technical part of the book, private. The app can only ask a question and gets the closest passages back.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table if not exists private.book (
  id int primary key, chapter text not null, title text not null, body text not null,
  tsv tsvector generated always as (setweight(to_tsvector('italian', title), 'A') || setweight(to_tsvector('italian', body), 'C')) stored
);
create index if not exists book_tsv on private.book using gin (tsv);
alter table private.book enable row level security;
create or replace function public.ask_book(q text) returns table (chapter text, title text, body text)
language sql stable security definer set search_path = '' as $$
  with w as (select nullif(replace(plainto_tsquery('italian', left(coalesce(q, ''), 400))::text, '&', '|'), '')::tsquery as t)
  select b.chapter, b.title, b.body from private.book b, w
  where auth.uid() is not null and w.t is not null and b.tsv @@ w.t
  order by ts_rank_cd(b.tsv, w.t) + ts_rank(b.tsv, w.t) desc, b.id limit 3 $$;
revoke all on function public.ask_book(text) from public, anon;
grant execute on function public.ask_book(text) to authenticated;
