# Sistema de Gerenciamento de Cadastro e Inscrições de Eventos

Sistema para criação e gerenciamento de eventos, controle de vagas, inscrições e fila de espera.

## Problemas Resolvidos

- Criação e gerenciamento de eventos
- Gerenciamento de vagas
- Gerenciamento de inscrições
- Controle de quantidade de vagas
- Fila de espera

## Stack

| Camada | Tecnologia |
|---|---|
| Front-end | Vue |
| Back-end | JS/Node (sem banco de dados) |

## Personas

| Persona | ID | Permissões |
|---|---|---|
| Admin | id1 | Criar e gerenciar eventos, e se inscrever em eventos |
| Participante | id2 | Somente se inscrever e cancelar inscrições em eventos |

## Autenticação Simulada

Não há login real. O sistema abre em uma tela de **Seleção de Persona**:

- Dois botões/cards: **Admin** e **Participante**
- Clicar em um leva direto à página inicial daquela persona (sem confirmação extra)
- Existe uma ação de **"trocar persona"** para voltar à tela de seleção

---

## Regras de Negócio

### Eventos

| Regra | Descrição |
|---|---|
| RN01 | Todo evento tem: título, descrição, data/hora, local (ou link, se online), quantidade total de vagas e status (`aberto`, `lotado`, `cancelado`, `encerrado`) |
| RN02 | Só o Admin que criou o evento pode editá-lo ou cancelá-lo |
| RN03 | Um evento não pode ser criado com data no passado |
| RN04 | A quantidade de vagas deve ser maior que zero |

### Vagas e Fila de Espera

| Regra | Descrição |
|---|---|
| RN05 | Vagas disponíveis = vagas totais − inscrições confirmadas |
| RN06 | Quando as vagas disponíveis chegam a zero, o status do evento muda automaticamente para `lotado` |
| RN07 | Quando o evento está lotado, novas tentativas de inscrição entram automaticamente na fila de espera, em ordem de chegada |
| RN07.1 | Quando um inscrito confirmado cancela, a primeira pessoa da fila é promovida automaticamente para inscrição confirmada |
| RN07.2 | Um participante na fila de espera pode desistir a qualquer momento, sem penalidade |
| RN07.3 | O status "aguardando vaga" deve ser visualmente diferente do status "inscrito confirmado" |
| RN07.4 | Se o evento for cancelado, todos os participantes da fila também são marcados como cancelados junto com os confirmados |

### Inscrições (Participantes)

| Regra | Descrição |
|---|---|
| RN08 | Um participante não pode se inscrever duas vezes no mesmo evento |
| RN09 | Só é possível se inscrever em eventos com status `aberto` ou `lotado` (neste último caso, entrando na fila) |
| RN010 | O participante pode cancelar a própria inscrição a qualquer momento antes da data do evento |
| RN011 | Após a data/hora do evento, a inscrição não pode mais ser cancelada (vira histórico) |

### Edição de Eventos (Admin)

| Regra | Descrição |
|---|---|
| RN012 | O Admin pode editar informações do evento mesmo com pessoas já inscritas |
| RN013 | O Admin não pode reduzir a quantidade de vagas para um número menor do que o de inscritos já confirmados |
| RN014 | Se o Admin alterar data/hora ou local, todos os inscritos (confirmados e em fila) recebem um badge visual de "evento alterado" na tela de inscrições — sem envio de notificação externa |

### Cancelamento de Evento (Admin)

| Regra | Descrição |
|---|---|
| RN015 | O Admin pode cancelar um evento livremente se menos de 50% das vagas estiverem preenchidas |
| RN016 | Se 50% ou mais das vagas estiverem preenchidas, o cancelamento exige confirmação extra com justificativa obrigatória |
| RN017 | Evento cancelado muda para status `cancelado`, todas as inscrições (confirmadas e em fila) são marcadas como canceladas, e o evento não pode mais ser editado |

### Geral

| Regra | Descrição |
|---|---|
| RN018 | Um Admin também pode se inscrever em eventos de outros Admins, agindo como participante |
| RN019 | Um evento encerrado não aparece mais na lista de eventos disponíveis para inscrição, apenas no histórico |

---

## Estrutura de Frames

### Seleção de Persona (tela inicial)

- Card **Admin** → leva à página inicial do Admin
- Card **Participante** → leva à página inicial do Participante

### Admin

**Página inicial**
- Lista dos eventos disponíveis, com as vagas exatas visíveis
- Botão para criação de eventos ("criar evento")
- Navegação por abas: `Meus eventos` | `Minhas inscrições`

**Aba "Minhas Inscrições"**
- Lista dos eventos em que o Admin está inscrito (como participante), agrupada por status: `Confirmado` / `Aguardando vaga` / `Encerrado` / `Cancelado`
- Notificação de evento alterado (por outro admin)
- Cancelar inscrição / sair da fila

**Aba "Meus Eventos"**
- Lista dos eventos criados, mostrando vagas confirmadas e tamanho da lista de espera
- Ações diretas nos itens da lista:
  - Editar informações do evento
  - Cancelar evento (com regra de ≥50% de vagas preenchidas)

### Participante

**Página inicial**
- Lista de eventos disponíveis, com vagas exatas visíveis
- Ação direta no card: "inscrever-se" / "entrar na fila de espera"

**Aba "Minhas Inscrições"**
- Eventos em que está inscrito, agrupados por status: `Confirmado` / `Aguardando vaga` (com posição na fila) / `Encerrado` / `Cancelado`
- Notificação de evento alterado (por outro admin)
- Cancelar inscrição / sair da fila

---

## Jornadas de Usuário

### Participante

- **Inscrição simples**: entra como participante → vê lista de eventos disponíveis → clica em "inscrever-se" num evento com vaga → inscrição confirmada, aparece em "minhas inscrições"
- **Inscrição em evento lotado**: vê evento como "lotado" → clica em "entrar na fila" → fica aguardando posição → quando alguém confirmado cancela, o primeiro da fila é promovido para confirmado
- **Cancelamento**: acessa "minhas inscrições" → encontra o evento (confirmado ou na fila) → cancela → se estava confirmado e havia fila, o primeiro da fila é promovido automaticamente
- **Evento alterado**: Admin muda data/local de um evento → participante inscrito vê o badge de "evento alterado" na próxima vez que acessa "minhas inscrições"

### Admin

- **Criação de evento**: entra como admin → clica em "criar evento" → preenche título, descrição, data/hora, local e vagas → sistema valida (data futura, vagas > 0) → evento aparece em "meus eventos"
- **Edição com inscritos**: acessa "meus eventos" → edita um evento que já tem gente inscrita → não consegue reduzir vagas abaixo do nº de confirmados → se mudou data/local, inscritos recebem o badge
- **Cancelamento com poucos inscritos (<50%)**: clica em "cancelar evento" → sistema cancela direto, sem pedir confirmação extra
- **Cancelamento com muitos inscritos (≥50%)**: clica em "cancelar evento" → sistema pede confirmação + justificativa → confirma → evento cancelado, inscritos avisados via badge
- **Admin como participante**: vê eventos de outros admins na própria página inicial → se inscreve normalmente, mesmo fluxo do participante → acompanha em "minhas inscrições"
- **Troca de persona**: clica em "trocar persona" → volta para a tela de seleção

---

## Modelagem de Dados

### Usuário
```
- id
- nome
- tipo (admin | participante)
```
> Como a autenticação é simulada, só existem 2 registros fixos — `id1` = Admin, `id2` = Participante. A estrutura fica pronta para crescer depois, mas não há cadastro de novos usuários por enquanto.

### Evento
```
- id
- titulo
- descricao
- dataHora
- local
- vagasTotais
- status (aberto | lotado | cancelado | encerrado)
- criadoPor (id do usuário admin que criou)
```
> `vagasDisponiveis` não é um campo salvo — é calculado (`vagasTotais - inscrições confirmadas`), conforme RN05.

### Inscrição
```
- id
- eventoId
- usuarioId
- status (confirmado | aguardando | cancelado | encerrado)
- posicaoFila (só preenchido quando status = aguardando)
- dataInscricao
- eventoAlterado (true/false, usado para o badge da RN014)
```

### Relacionamentos
- Um **Evento** tem várias **Inscrições** (1:N)
- Um **Usuário** tem várias **Inscrições** (1:N)
- Uma **Inscrição** pertence a um único **Evento** e um único **Usuário**

---

## Arquitetura

### Estrutura de Pastas (Monorepo)

```
/front                    → projeto Vue
  /src
    /views                 → SelecaoPersona, Admin, Participante
    /components            → componentes reutilizáveis (lista de eventos, abas, etc.)
    /services              → chamadas à API (axios/fetch)

/back
  /data
    eventos.json           → array de eventos
    inscricoes.json        → array de inscrições
  /routes
    eventos.js             → GET/POST/PUT/DELETE de eventos
    inscricoes.js          → POST/DELETE de inscrições
  /services
    eventoService.js       → regras RN01-RN04, RN012-RN017
    inscricaoService.js    → regras RN05-RN011, RN07.x, RN018-RN019
    filaService.js         → lógica de fila de espera (promoção automática)
  server.js                → ponto de entrada (Express)
<<<<<<< HEAD
```
=======
```
>>>>>>> b9f801f8cde4f8635fefba2987c832b7935358fe
