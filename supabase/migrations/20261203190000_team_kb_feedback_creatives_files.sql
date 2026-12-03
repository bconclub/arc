-- Sales hub: three more playbook sections (daily feedback, ads we run, scripts and files).
alter table public.team_kb drop constraint if exists team_kb_section_check;
alter table public.team_kb add constraint team_kb_section_check
  check (section = any (array['feedback','pipeline','product','bcon','pricing','links','creatives','files','rebuttals','process','faq']));
