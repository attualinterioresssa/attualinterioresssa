# Attual Interiores — CRM (Fase 2: landing page + captação de leads)

Next.js 14 + TypeScript. O formulário grava no Supabase pela função `registrar_lead` (arquivo `fase2-banco.sql`, rodar no SQL Editor).

## Rodar no computador
1. Instale o Node.js 20 ou superior.
2. Copie `.env.example` para `.env.local`.
3. `npm install` e depois `npm run dev`. Abra http://localhost:3000

## Publicar (GitHub + Vercel)
1. Crie um repositório no GitHub e envie estes arquivos (não envie `.env.local`).
2. Na Vercel: Add New > Project > escolha o repositório > Deploy.
3. Antes do deploy, em Environment Variables, cadastre as 3 variáveis do `.env.example`.
4. Teste o formulário e confira o lead em Supabase > Table Editor > leads.

## Segurança
- Só a chave publishable vai no site. A secret key nunca entra no código nem na Vercel do site.
- As tabelas têm RLS ligado e sem acesso público; o cadastro entra só pela função.

## Fase 3: CRM (login, funil, ficha, tarefas)
1. Supabase > Authentication > Users > Add user (e-mail e senha, marcando "Auto Confirm User").
2. Supabase > Authentication > Sign In / Providers > Email: desligue "Allow new users to sign up".
3. SQL Editor: rode `fase3-crm.sql` (depois do `fase2-banco.sql`).
4. Envie os arquivos novos ao GitHub; a Vercel publica sozinha.
5. Acesse `/login` no site e entre com o e-mail e a senha criados.
Páginas: `/crm` (funil Kanban), `/crm/<id>` (ficha), `/privacidade` (aviso de privacidade).

## Fase 4: WhatsApp e mensagens rápidas
1. SQL Editor: rode `fase4-whatsapp.sql` (depois do `fase3-crm.sql`).
2. Envie os arquivos novos ao GitHub.
3. Na ficha do cliente, use "Mensagens rápidas". Os modelos são editados em `/crm/mensagens`.

## Fase 5: agenda de visitas e follow-up
1. SQL Editor: rode `fase5-agenda.sql` (depois do `fase4-whatsapp.sql`).
2. Envie os arquivos novos ao GitHub (atenção às pastas `app/crm/agenda`, `app/crm/[id]` e `components`).
3. Ao mover um lead para "Orçamento enviado", o sistema cria lembretes nos dias 1, 3, 7, 15 e 30, visíveis em `/crm/agenda`.
4. Venda fechada, perdido ou "não contatar" cancelam os lembretes pendentes.

## Fase 6: orçamentos, vendas, produção e entregas
1. SQL Editor: rode `fase6-orcamentos.sql` (depois do `fase5-agenda.sql`).
2. Envie os arquivos novos ao GitHub (pasta inteira, conteúdo do zip).
3. Na ficha do cliente: "Orçamentos" (versões, PDF privado, enviar, fechar venda) e "Produção". Painel geral em `/crm/producao`.

## Fase 7: dashboard e campanhas
1. SQL Editor: rode `fase7-campanhas.sql` (depois do `fase6-orcamentos.sql`).
2. Envie os arquivos novos ao GitHub (conteúdo inteiro do zip).
3. `/crm/dashboard`: indicadores, gráficos por período e exportação CSV. `/crm/campanhas`: lançamentos de investimento (manual ou CSV) e análise por campanha. As integrações com Google Ads, GA4, GTM, Meta Pixel e Conversions API aparecem como pendentes.

## Fase 8: segurança, LGPD, testes e documentação
1. SQL Editor: rode `fase8-seguranca.sql`. As duas consultas finais devem voltar vazias.
2. SQL Editor: rode `teste-fluxo.sql`. Deve aparecer "TESTE OK (nada foi gravado)" em vermelho.
3. Envie os arquivos novos ao GitHub (conteúdo inteiro do zip).
4. Documentação em `docs/`: DOCUMENTACAO.md, TESTES.md e BACKUP.md.
5. Pixels: preencha `NEXT_PUBLIC_GTM_ID` ou `NEXT_PUBLIC_META_PIXEL_ID` na Vercel quando tiver os IDs. O banner de cookies aparece só nesse caso.

## Fase 9: propostas comerciais (PDF no modelo da empresa)
1. SQL Editor: rode `fase9-propostas.sql` (depois do `fase8-seguranca.sql`).
2. Envie os arquivos novos ao GitHub, mantendo as pastas (`app/crm/propostas`, `lib`, `public/logo.png`).
3. `/crm/propostas/empresa`: preencha telefone, banco, agência e conta, titular e PIX (só o administrador salva).
4. Na ficha do cliente: "Redigir proposta (PDF)". No editor, "Ver / Imprimir PDF" e "Registrar no funil como orçamento".

## Fase 10: contratos e segundo modelo de proposta
1. SQL Editor: rode `fase10-contratos.sql` (depois do `fase9-propostas.sql`).
2. Envie os arquivos novos ao GitHub (conteúdo inteiro do zip).
3. `/crm/propostas/empresa`: preencha também os dados do representante legal (nome, cargo, qualificação e CPF).
4. Na proposta: escolha o modelo do PDF (clássico ou moderno) e use "Gerar contrato". O contrato nasce com as cláusulas do modelo da empresa, todas editáveis; depois: Ver / Imprimir PDF, Enviar pelo WhatsApp, anexar o PDF assinado e Marcar como assinado (bloqueia o texto e fecha a venda no funil quando a proposta foi registrada como orçamento).

## Fase 11: medidor de markup nas propostas
1. SQL Editor: rode `fase11-markup.sql` (depois do `fase10-contratos.sql`).
2. Envie os arquivos novos ao GitHub (conteúdo inteiro do zip).
3. Na proposta: informe o custo interno de cada item. O painel mostra custo, venda, lucro, margem, markup, simulador e desconto limite seguro. A meta de margem (padrão 35%) fica em Propostas > Dados da empresa. Custos e margem nunca aparecem no PDF do cliente.

## Engenharia e orçamentos: etapas 2 e 3
- Etapa 2 (banco): `eng-etapa2-estrutura.sql`, teste `eng-etapa2-teste.sql`, reversão `eng-etapa2-reversao.sql`.
- Etapa 3 (cadastro): `/crm/engenharia`, `/crm/engenharia/materiais`, `/crm/engenharia/fornecedores`. Importação por CSV.
- Testes automáticos das regras puras: `npm test` (Node 22 ou superior).

## Engenharia e orçamentos, etapa 2 e 3
1. SQL Editor: `eng-etapa2-estrutura.sql` e depois `eng-etapa2-teste.sql` (deve terminar em "TESTE OK"). Reversão: `eng-etapa2-reversao.sql`.
2. Envie os arquivos do zip ao GitHub (atenção às pastas `app/crm/engenharia`, `components/engenharia`, `lib/engenharia` e `tests`).
3. `/crm/engenharia`: fornecedores, chapas e fitas, ferragens, insumos e embalagens, com histórico de preços e importação por planilha CSV. Somente o administrador altera preços.
4. Testes automáticos do cálculo e da leitura de planilhas: `npm test`.

## Engenharia, Etapa 3: materiais e fornecedores
1. Rode antes o `eng-etapa2-estrutura.sql` (e o teste, se ainda não rodou).
2. SQL Editor: rode `eng-etapa3-materiais.sql`. No final deve aparecer `categorias_ok` com 1.
3. Envie os arquivos novos ao GitHub (conteúdo inteiro do zip).
4. No menu superior, "Materiais". Abas: MDF e chapas, Fitas de borda, Dobradiças, Corrediças, Calços e suportes, Outras ferragens, Insumos, Embalagens e Ferramentas.
5. Só o administrador cadastra, altera e remove. "Remover" apaga o item; se ele já foi usado em estoque ou cálculo, o sistema pede para "Desativar", que o esconde sem apagar o histórico.

## Engenharia, Etapa 4: motor de cálculo (funções puras, sem tela)
- Arquivo: `lib/engenharia/calculo.ts` (função `calcularOrcamento`).
- Testes: `node --experimental-strip-types --test tests/calculo.test.mjs` (10 testes, todos passam).
- Calcula: fita de borda em rolos, chapas por área com perda, ferragens e insumos por regra, mão de obra, custos fixos por hora, indiretos, e dois custos (reposição e estoque).
- Bloqueia o orçamento se houver peça de leitura incerta não conferida, ou projeto sem peças.
- Ainda não calcula: plano de corte real (etapa 6) e formação do preço com impostos e margem (etapa 7).

## Engenharia, Etapa 6 (versão 1): plano de corte no motor
- Função `planoDeCorte` em `lib/engenharia/calculo.ts`: organiza as peças em faixas dentro da chapa, com a serra (4 mm) e o veio. Calcula o número de chapas e o aproveitamento.
- Testes: `node --experimental-strip-types --test tests/corte.test.mjs` (6 testes) e `tests/calculo.test.mjs` (10 testes).
- Ainda não há tela de plano de corte nem etiquetas; isso vem na interface da etapa 6.

## Parâmetros de fabricação e preço (tela)
- Tela: `/crm/parametros` (menu "Parâmetros"). Salva em `system_settings`, chave `eng_fabricacao`. Só o administrador altera.
- Converte os valores para o motor de cálculo (`lib/engenharia/parametros.ts`, função `paraCalculo`).
- Não precisa de SQL novo.
