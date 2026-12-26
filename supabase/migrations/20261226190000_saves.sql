-- Uma vida salva por conta. O navegador só lê a própria linha; toda escrita passa pelas funções abaixo.
create table public.saves (
  dono uuid primary key references auth.users (id) on delete cascade,
  dados json,                          -- o save do jogo; nulo quando a pessoa apagou a vida (json, não jsonb: mantém a ordem dos campos)
  rev bigint not null default 1,       -- sobe a cada gravação; impede um aparelho de apagar o progresso do outro sem perguntar
  aparelho text not null default '',   -- código sorteado pelo navegador que gravou por último
  atualizado_em timestamptz not null default now(),
  constraint tamanho check (dados is null or octet_length(dados::text) <= 200000),
  constraint formato check (dados is null or json_typeof(dados) = 'object'),
  constraint aparelho_curto check (length(aparelho) <= 40)
);
alter table public.saves enable row level security;
revoke all on public.saves from anon, authenticated;
grant select on public.saves to authenticated;
create policy "cada um le o seu" on public.saves for select to authenticated using (dono = (select auth.uid()));

-- Grava só se ninguém gravou depois da revisão `base`. ok = false quer dizer que outro aparelho passou na frente.
create function public.salvar_vida(dados json, base bigint, aparelho text)
returns table (ok boolean, rev bigint)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare eu uuid := auth.uid(); nova bigint;
begin
  if eu is null then raise exception 'sem conta' using errcode = '42501'; end if;
  if salvar_vida.base = 0 then
    insert into public.saves as s (dono, dados, aparelho) values (eu, salvar_vida.dados, salvar_vida.aparelho)
    on conflict (dono) do nothing returning s.rev into nova;
  else
    update public.saves s set dados = salvar_vida.dados, aparelho = salvar_vida.aparelho, rev = s.rev + 1, atualizado_em = now()
    where s.dono = eu and s.rev = salvar_vida.base returning s.rev into nova;
  end if;
  if nova is not null then return query select true, nova; return; end if;
  return query select false, coalesce((select s.rev from public.saves s where s.dono = eu), 0);
end $$;

-- Apaga a conta e, em cascata, o save.
create function public.apagar_conta() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sem conta' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.salvar_vida(json, bigint, text), public.apagar_conta() from public, anon;
grant execute on function public.salvar_vida(json, bigint, text), public.apagar_conta() to authenticated;
