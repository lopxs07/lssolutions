create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.admin_allowlist (
  email text primary key,
  created_at timestamptz not null default now()
);
grant all on public.admin_allowlist to service_role;
alter table public.admin_allowlist enable row level security;

create or replace function public.grant_admin_from_allowlist()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is not null
     and exists (select 1 from public.admin_allowlist a where lower(a.email) = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.grant_admin_from_allowlist() from public, anon, authenticated;
create trigger on_auth_user_grant_admin
  after insert or update of email_confirmed_at on auth.users
  for each row execute function public.grant_admin_from_allowlist();

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- projects
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null default '',
  description text not null default '',
  content text not null default '',
  cover_image_url text,
  technologies text[] not null default '{}',
  demo_url text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_published_sort_idx on public.projects (published, sort_order);
grant select on public.projects to anon;
grant select, insert, update, delete on public.projects to authenticated;
grant all on public.projects to service_role;
alter table public.projects enable row level security;
create policy "Public reads published projects" on public.projects for select to anon using (published);
create policy "Signed-in reads published or admin all" on public.projects for select to authenticated
  using (published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert projects" on public.projects for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update projects" on public.projects for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete projects" on public.projects for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create trigger projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

-- project images
create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  image_url text not null,
  alt text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index project_images_project_idx on public.project_images (project_id, sort_order);
grant select on public.project_images to anon;
grant select, insert, update, delete on public.project_images to authenticated;
grant all on public.project_images to service_role;
alter table public.project_images enable row level security;
create policy "Public reads images of published projects" on public.project_images for select to anon
  using (project_id in (select id from public.projects where published));
create policy "Signed-in reads images" on public.project_images for select to authenticated
  using (project_id in (select id from public.projects where published)
         or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert images" on public.project_images for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update images" on public.project_images for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete images" on public.project_images for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- services
create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_description text not null default '',
  description text not null default '',
  icon text not null default 'Code2',
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index services_published_sort_idx on public.services (published, sort_order);
grant select on public.services to anon;
grant select, insert, update, delete on public.services to authenticated;
grant all on public.services to service_role;
alter table public.services enable row level security;
create policy "Public reads published services" on public.services for select to anon using (published);
create policy "Signed-in reads published or admin all services" on public.services for select to authenticated
  using (published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert services" on public.services for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update services" on public.services for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete services" on public.services for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create trigger services_updated_at before update on public.services
  for each row execute function public.set_updated_at();

-- site settings
create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon;
grant select, insert, update, delete on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Public reads settings" on public.site_settings for select to anon using (true);
create policy "Signed-in reads settings" on public.site_settings for select to authenticated using (true);
create policy "Admins insert settings" on public.site_settings for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update settings" on public.site_settings for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete settings" on public.site_settings for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

-- contact messages
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  project_type text not null default '',
  message text not null,
  is_read boolean not null default false,
  is_answered boolean not null default false,
  created_at timestamptz not null default now()
);
create index contact_messages_created_idx on public.contact_messages (created_at desc);
grant select, update, delete on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
alter table public.contact_messages enable row level security;
create policy "Admins read messages" on public.contact_messages for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update messages" on public.contact_messages for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete messages" on public.contact_messages for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- storage: admin-only writes to the project-images bucket
create policy "Admins upload project images" on storage.objects for insert to authenticated
  with check (bucket_id = 'project-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update project images" on storage.objects for update to authenticated
  using (bucket_id = 'project-images' and (select public.has_role((select auth.uid()), 'admin')))
  with check (bucket_id = 'project-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete project images" on storage.objects for delete to authenticated
  using (bucket_id = 'project-images' and (select public.has_role((select auth.uid()), 'admin')));

-- seed
insert into public.admin_allowlist (email) values ('lopxs33@gmail.com');

insert into public.projects (slug, name, category, description, published, sort_order) values
  ('mercadofacil', 'MercadoFácil', 'SaaS / Gestão', 'Plataforma de gestão para mercadinhos de bairro.', true, 1),
  ('csr-contabilidade', 'CSR Contabilidade', 'Site institucional', 'Presença digital profissional para contabilidade.', true, 2);

insert into public.services (slug, title, short_description, description, icon, sort_order) values
  ('sites-institucionais', 'Sites institucionais', 'Presença digital profissional.', 'Um site institucional apresenta o seu negócio com clareza: quem você é, o que oferece e como falar com você. Cada página é planejada para carregar rápido, funcionar bem no celular e transmitir confiança desde o primeiro acesso.', 'Globe', 1),
  ('landing-pages', 'Landing pages', 'Páginas focadas em uma única ação.', 'Uma landing page concentra toda a atenção do visitante em um objetivo: pedir um orçamento, se cadastrar ou comprar. Estrutura, texto e visual são pensados em conjunto para conduzir até essa ação sem distrações.', 'Rocket', 2),
  ('sistemas-web', 'Sistemas web personalizados', 'Soluções completas e sob medida.', 'Quando planilhas e ferramentas prontas não acompanham mais a rotina, um sistema próprio resolve. O desenvolvimento parte do seu processo real, com as telas, regras e relatórios que o seu negócio precisa.', 'Code2', 3),
  ('paineis-administrativos', 'Painéis administrativos', 'Controle total do seu negócio.', 'Um painel administrativo reúne em um só lugar o que você precisa acompanhar e editar: cadastros, conteúdos, pedidos e mensagens. Acesso protegido e uma interface simples para o dia a dia.', 'ShieldCheck', 4),
  ('e-commerce', 'E-commerce', 'Venda online com segurança.', 'Uma loja virtual organizada, com catálogo, carrinho e pagamento integrados. A experiência de compra é pensada para ser direta no celular e no computador.', 'ShoppingCart', 5),
  ('plataformas-saas', 'Plataformas SaaS', 'Seu produto digital em constante evolução.', 'Desenvolvimento de plataformas acessadas por assinatura, com contas de usuário, permissões e uma base preparada para receber novas funcionalidades ao longo do tempo.', 'Cloud', 6),
  ('automacoes-digitais', 'Automações digitais', 'Menos tarefas manuais.', 'Integrações e rotinas automáticas que conectam ferramentas e eliminam trabalho repetitivo, para que o seu tempo fique livre para o que realmente importa.', 'Workflow', 7);

insert into public.site_settings (key, value) values
  ('brand', '{"name":"LOPES SOLUTIONS","signature":"INDEPENDENT DEVELOPER","description":"Desenvolvimento de sites, sistemas web e soluções digitais personalizadas."}'),
  ('hero', '{"badge":"Desenvolvedor Independente","title":"Transformando ideias em","highlight":"soluções digitais.","description":"Desenvolvimento de sites, sistemas e soluções personalizadas para impulsionar o seu negócio.","primaryLabel":"Conheça meus projetos","secondaryLabel":"Fale comigo"}'),
  ('about', '{"eyebrow":"Sobre mim","title":"Desenvolvimento independente. Grandes ideias.","paragraphs":["A LOPES SOLUTIONS é o trabalho de um desenvolvedor independente. Cada projeto é conduzido de ponta a ponta pela mesma pessoa, da primeira conversa até a entrega.","Isso significa contato direto, decisões rápidas e uma solução construída para a sua necessidade real, não adaptada de um modelo pronto."],"highlights":[{"title":"Desenvolvimento personalizado","description":"Cada solução nasce do seu contexto e dos seus objetivos."},{"title":"Criatividade","description":"Ideias próprias para problemas que pedem mais do que o padrão."},{"title":"Organização","description":"Etapas claras e comunicação objetiva durante todo o projeto."},{"title":"Atenção aos detalhes","description":"Cuidado com o que se vê e com o que sustenta o funcionamento."},{"title":"Compromisso com qualidade","description":"Entregas revisadas, testadas e prontas para uso."},{"title":"Soluções para necessidades reais","description":"Tecnologia aplicada ao que resolve o seu dia a dia."}]}'),
  ('process', '{"eyebrow":"Processo","title":"Do planejamento à entrega.","description":"Um caminho simples e transparente, do primeiro contato ao projeto funcionando.","steps":[{"title":"Entendimento","description":"Compreender as necessidades e objetivos."},{"title":"Planejamento","description":"Definir estrutura e solução."},{"title":"Desenvolvimento","description":"Transformar o planejamento em produto funcional."},{"title":"Entrega","description":"Apresentar o projeto e orientar sua utilização."}]}'),
  ('contact', '{"eyebrow":"Contato","title":"Vamos transformar sua ideia em um projeto real?","description":"Conte um pouco sobre o que você precisa. A resposta chega pelo e-mail informado ou pelo WhatsApp.","whatsapp":"85994282595","whatsappMessage":"Olá! Vim pelo site da LOPES SOLUTIONS e gostaria de conversar sobre um projeto.","email":"","projectTypes":["Site institucional","Landing page","Sistema web","Painel administrativo","E-commerce","Plataforma SaaS","Automação","Outro"]}'),
  ('footer', '{"text":"Sites, sistemas web e soluções digitais sob medida.","rights":"Todos os direitos reservados.","socials":[]}');
