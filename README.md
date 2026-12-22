# Amigo Oculto XP

Next.js 14 + Supabase, visual Windows XP.

## Setup
1. Supabase > SQL Editor: rode `supabase/schema.sql`.
2. Supabase > Authentication: se não quiser confirmação por e-mail, desative "Confirm email" (Providers > Email).
3. Copie `.env.example` para `.env.local` e preencha `SUPABASE_SERVICE_ROLE_KEY` (Project Settings > API) e `ADMIN_EMAIL`.
4. `npm install && npm run dev`

## Deploy no Render
Crie um Web Service apontando para o repositório (o `render.yaml` já configura). Defina `SUPABASE_SERVICE_ROLE_KEY` e `ADMIN_EMAIL` nas variáveis de ambiente.
Depois, em Supabase > Authentication > URL Configuration, coloque a URL do Render em Site URL.

## Segurança
- Tabelas com RLS ligado e sem policies: a chave pública não acessa nada direto.
- Todo acesso passa pelas rotas `/api`, que usam a service role key (só no servidor) e verificam dono, admin (`ADMIN_EMAIL`) ou PIN.
- O dono do sorteio vê quem já sorteou, mas não quem tirou quem. Só o admin vê os pares.
