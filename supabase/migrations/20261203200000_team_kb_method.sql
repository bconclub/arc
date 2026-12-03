-- Sales hub: "How we sell" (the Axlrate method and the PROXe pain model).
alter table public.team_kb drop constraint if exists team_kb_section_check;
alter table public.team_kb add constraint team_kb_section_check
  check (section = any (array['feedback','method','pipeline','product','bcon','pricing','links','creatives','files','rebuttals','process','faq']));
