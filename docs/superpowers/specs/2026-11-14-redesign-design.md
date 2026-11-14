# Redesign do Unidesk — papel, tinta e marcador

**Data:** 2026-11-14
**Estado:** REJEITADO pela Vitória depois de ver o resultado. O design e o layout voltaram ao original; ficaram só as correções de bugs e as funcionalidades. Ver a secção final.
**Base:** `79078e8` (feat/presencas), ramo `feat/redesign`

## Porquê

O pedido: melhorar o visual "muito", melhorar as funcionalidades e não deixar
bugs — "passar de um Android para um iPhone". A referência é o portfolio
(`~/dev/portfolio`): tipografia com carácter, movimento com intenção, detalhe
obsessivo, uma cor de acento por projeto. Leva-se o nível de cuidado, não a
paleta creme e rosa: o Unidesk é uma ferramenta de estudo usada todos os dias.

## Estado de partida (medido a 14/11)

- Tipos sem erros, 271 testes a passar, build funciona, 177 avisos de lint.
- Texto principal `#6B7280` sobre `#faf9f7`; lima usado como cor de letra.
- Painel inicial: faixa de boas-vindas sem dados e um botão sem ação.
- `SubjectDetail` 2,2 MB; precache da PWA 13,9 MB.
- O host do Supabase em `.env` não resolve. O site publicado usa o mesmo.

## Objetivos

1. Identidade visual própria e legível, em claro e escuro, do telemóvel ao desktop.
2. Um ecrã inicial que diga o que interessa hoje.
3. Nenhum botão morto, nenhum ecrã sem estado vazio, de erro e de carregamento.
4. App mais leve a abrir.

## Fora de âmbito

- IA (saiu a 13/9 por decisão registada; não volta aqui).
- Migrações de base de dados: sem acesso ao backend, não se muda o esquema.
- Auditoria de segurança das políticas RLS.

## O que seria falhar

- Ficar com cara de modelo genérico de painel.
- Partir funcionalidades que hoje funcionam.
- Animações sobrepostas ou em cascata (gosto registado da Vitória).

## Abordagens consideradas

1. **Só trocar tokens de cor.** Rápido, mas o painel vazio e a hierarquia
   plana ficavam iguais. Rejeitada: não é a mudança pedida.
2. **Reescrever de raiz noutra stack.** Rejeitada: deita fora 271 testes e
   código que funciona; a Vitória já disse que não quer apagar para refazer.
3. **Fundações primeiro, depois ecrã a ecrã, sobre o código existente.**
   Escolhida: cada passo fica verificável e nada se perde.

## Design

### Cor

| Nome | Claro | Escuro | Papel |
|---|---|---|---|
| Papel | `#F6F7F2` | `#131410` | fundo |
| Folha | `#FFFFFF` | `#1C1D18` | cartões, barra lateral |
| Tinta | `#16170F` | `#ECEDE4` | texto principal |
| Tinta suave | `#5C5E52` | `#A3A598` | texto secundário (≥ 4.5:1) |
| Marcador | `#D7EB3C` | `#C9DC2E` | fundo de destaques e estados ativos |
| Régua | `#E2E4DA` | `#2C2E26` | linhas e contornos |

O marcador nunca é cor de letra. Sobre ele escreve-se sempre a tinta.
Os temas de cor que o utilizador escolhe nas Definições continuam a funcionar:
trocam o marcador, com a mesma regra.

Cada cadeira tem a sua cor (campo `color_theme`, já existente), usada no
horário, nos cartões e no cabeçalho do detalhe.

### Tipografia

- **Bricolage Grotesque** — títulos de página e números grandes.
- **DM Sans** — todo o resto (já em uso).
- Fontes servidas localmente (`@fontsource`), para não depender da rede.
- Sem rótulos em maiúsculas espaçadas.

### Estrutura

- Barra lateral mantém-se; no telemóvel passa a barra inferior com 5 destinos.
- Painel passa a "Hoje": próxima aula, o que entregar esta semana, próximo
  exame, cadeiras em risco de faltas, média atual.
- Raios: 6 px em controlos, 12 px em cartões, 20 px só em superfícies grandes.

### Movimento

Só em resposta a ações. Uma transição por momento, 150–220 ms, respeitando
`prefers-reduced-motion`. O `ClickSpark` global sai.

### Funcionalidades novas

- Simulador "quanto preciso no exame" nas classificações de cada cadeira.
- Painel "Hoje" (acima).

## Verificação

- `npm run typecheck`, `npx vitest run`, `npm run lint`, `npm run build`.
- Capturas de todos os ecrãs em claro, escuro e 390 px com dados de
  demonstração locais (pedidos ao Supabase interceptados no browser de teste).

## Decisões minhas (não discutidas)

- Bricolage Grotesque como fonte de títulos.
- Barra inferior no telemóvel.
- Retirar o `ClickSpark`.
- Dados de demonstração por interceção de rede, por o backend estar inacessível.

## Resultado medido (14/11, fim do trabalho)

| | Antes | Depois |
|---|---|---|
| Testes | 271 | 362 |
| Erros de tipos | 0 | 0 |
| Bloco `SubjectDetail` | 2 177 kB | 192 kB |
| Cache de instalação da PWA | 13 875 KiB | 2 907 KiB (toda a app menos editor, PDF e gramáticas) |
| Bloco principal `index` | 696 kB | 691 kB (não mexido) |

Bugs encontrados e corrigidos pelo caminho:

- Horário: aulas um dia à frente (duas convenções de dia da semana misturadas); domingo caía na sexta na vista mensal.
- Horário: as tarefas viviam só em memória e perdiam-se ao recarregar.
- Cadeira inexistente: o estado "não encontrada" nunca aparecia (condição impossível).
- Painel: botão "Ver Estatísticas Completas" sem ação.
- Entrada: caixa "Lembrar-me" sem efeito; falha de rede mostrava "Failed to fetch".
- Cadeiras: o ecrã de erro oferecia "Criar primeira cadeira" sem abrir nada; editar permitia apagar o nome.
- Classificações: melhor e pior nota sempre a lima e a vermelho; pesos podiam passar de 100 %.
- Temas personalizados: letra branca sobre amarelo (decisão por luminosidade HSL).
- Seletor de cor: chaves duplicadas no modo escuro.

Ficou por fazer:

- Recuperação de palavra-passe (não existe; precisa do backend para ser testada).
- Dados já gravados pelo horário antigo: aulas criadas na grelha ficaram guardadas um dia antes do pretendido e vão aparecer um dia antes. Sem acesso ao backend não foi possível corrigi-los.
- Separadores "Exames e trabalhos" e "Presenças" dentro da cadeira, Definições e Admin só receberam as mudanças transversais (cores, tipografia, botões).
- 179 avisos de lint (eram 177).

## Reversão (14/11)

A Vitória viu o resultado e rejeitou-o: "antes estava bem mais elegante", "o design e
layout todo, estava bem melhor antes". O Unidesk era um dos projetos onde o estilo do
portfolio não se aplicava; o pedido era só bugs e funcionalidades.

Todo o código visual voltou ao estado de `79078e8`. Por cima ficou apenas:

- Horário: uma só convenção de dia da semana (`weekday.ts`), domingo certo na vista
  mensal e no diálogo do dia, tarefas guardadas no dispositivo.
- Cadeira inexistente mostra o aviso que já existia mas nunca aparecia.
- Simulador "quanto preciso no que falta" nas classificações da cadeira, com o aspeto original.
- Validação de nota, escala e peso; edição de cadeira exige nome e abreviatura; botões
  de guardar bloqueados enquanto gravam.
- "Ver Estatísticas Completas" leva às Notas; o ecrã de erro das cadeiras oferece "Tentar novamente".
- Trabalho por entregar fora de prazo diz "Em atraso" em vez de "Passou".
- Falha de rede ao entrar mostra uma mensagem clara em vez de "Failed to fetch".
- Tema personalizado escolhe a cor da letra pela luminância real.
- Seletor de cor sem chaves duplicadas.
- Editor e leitor de PDF carregam a pedido; cache de instalação mais leve.
- `npm run shots` e `npm run demo`.

Saíram com a reversão: o painel "Hoje", a barra inferior do telemóvel, o formulário único
de cadeira, o ecrã inicial da cadeira e a página 404 nova. Continuam no histórico do ramo.
