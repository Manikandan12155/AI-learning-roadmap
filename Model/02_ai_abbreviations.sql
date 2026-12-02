create table if not exists ai_abbreviations (
  id serial primary key,
  term text not null,
  full_form text not null,
  category text,
  explanation text
);
truncate table ai_abbreviations restart identity;
insert into ai_abbreviations (term, full_form, category, explanation) values
('', '', '', ''),
('', '', '', ''),
('', '', '', ''),
('', '', '', ''),
('', '', '', ''),
('', '', '', '');
