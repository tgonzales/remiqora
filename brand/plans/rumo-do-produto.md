# Rumo do produto: três camadas

**Estado:** direção definida em 01/12/2026, em conversa. Ainda sem PRDs por camada nem datas.

**Foco atual:** a DAW independente e o Maestro no Reaper. Humanização e masterização ficam fora por enquanto:
dependem de buscar e homologar modelos em uma área que muda a cada mês, e o trabalho se perderia.

**Prioridade:** a DAW independente e o Maestro no Reaper vêm primeiro. A web cloud tem prioridade baixa: não há
demanda por ela neste momento. Ela fica descrita aqui para orientar as decisões das outras duas camadas, não
para ser construída agora.

## A decisão

O NiX Studio deixa de ser "o mesmo app em todo lugar" e passa a ter três camadas, cada uma com um público e
um papel:

| Camada | O que é | Para quem |
|---|---|---|
| **DAW independente** (software instalado, gratuito) | Editor, Mixer e Maestro: arranjo e mixagem de música feita com IA, do começo ao fim, sem outro programa. | Quem produz 100% com IA. |
| **Maestro no Reaper** (plugin ou script) | O Maestro chamado de dentro do Reaper, para gerar ou trocar uma parte de instrumento sobre o que está na sessão. | O músico que grava instrumentos reais e usa plugins. Público menor. |
| **Web cloud** (plataforma por assinatura, prioridade baixa) | Geração de música, playlists, download, humanização, masterização e treino de LoRA. Minimalista, sem DAW. | Quem não tem GPU, quem usa o celular, e quem quer finalizar faixas. |

O modelo de negócio segue o do CultoOS: o software instalado é gratuito, e quem quiser assina a plataforma web
com recursos integrados a ele.

## Por que essa divisão

- **O valor da nuvem é a GPU.** Gerar, treinar e finalizar pedem placa e modelos grandes; a DAW não.
- **Geração cabe no celular; DAW não.** Linha do tempo e mesa não funcionam em tela pequena.
- **O software instalado não é nativo.** É o mesmo código web em uma janela Electron, com as mesmas limitações
  de latência, conexão com instrumentos e plugins. Por isso gravação e mixagem fina ficam com o Reaper, e não
  com a DAW do NiX.
- **Sem sincronização entre ferramentas.** O fluxo com o Reaper é de mão única: termina o arranjo com IA no NiX
  Studio, exporta, grava no Reaper, e chama o Maestro de lá quando quiser mudar um instrumento de IA.

## O que entra em cada camada

### DAW independente

- Fica: Editor, Mixer, Maestro, Samples, separação de stems, exportação para outros DAWs.
- Edição e equalização em nível básico. Não compete com DAWs profissionais.
- Gera com a GPU local, ou com a nuvem para quem não tem placa.
- Pode usar o YuE2, por ser uso individual (ver a nota de licença abaixo).

### Maestro no Reaper

- Um script ou extensão no Reaper renderiza o trecho selecionado, pede a geração ao NiX Studio e insere o
  resultado como pista.
- A ida do NiX Studio para o Reaper é a exportação que já existe (stems e projeto do Reaper).
- Mixagem, efeitos e gravação ficam com o Reaper e os plugins do músico.

### Web cloud

Prioridade baixa, sem demanda no momento. O que segue é o desenho para quando ela for construída.

- Geração de música a partir de descrição ou letra, lista de faixas, playlists e download.
- **Humanizar e masterizar**, tratados como um recurso só: finalizar a faixa. Humanizar é melhorar a qualidade
  (menos artefatos, mais dinâmica), não esconder que a faixa foi gerada. As faixas tratadas levam marcação de
  que passaram por humanização e masterização com IA.
- **Treino de LoRA** do ACE-Step, com a inferência na mesma infraestrutura.
- Fora: DAW, Maestro e separação de stems.
- Sem YuE2: um serviço pago é uso comercial dos pesos por empresa.

## Repositório: o fork é o monorepo

O upstream não é abandonado. O próprio fork passa a ser o monorepo: as camadas novas entram como pastas no
topo, ao lado das do upstream. Como o upstream nunca toca nelas, o sync continua funcionando como hoje, do mesmo
jeito que já acontece com `brand/`.

```
backend/  frontend/  desktop/  external/    upstream, sincronizado
brand/                                      marca e tema
reaper/                                     Maestro no Reaper (novo)
cloud/                                      serviço da web cloud (novo, quando houver demanda)
web/                                        interface mínima da web cloud (novo, quando houver demanda)
```

As pastas do upstream não podem ser renomeadas nem movidas, senão os merges param de funcionar.

| Camada | Código | Relação com o upstream |
|---|---|---|
| DAW instalada | `backend/`, `frontend/`, `desktop/` como estão, mais `frontend/src/nix/` | Continua sincronizando. É onde o upstream vale mais. |
| Maestro no Reaper | Pasta nova | Nenhuma. Fala com o servidor local do NiX Studio. |
| Web cloud | Pastas novas | Nenhuma. Código nosso desde o início. |

**Por que não cortar agora.** Medido em 01/12/2026: editamos 4 arquivos do upstream, cerca de 160 linhas; o resto
do que é nosso (umas 4.500 linhas) está em pastas próprias. Da 0.6 para a 0.7 o upstream entregou 24 mil linhas
de frontend, 3.800 de backend e 650 na integração dos motores. O que mais custaria manter sozinho não é a
interface: é o instalador desktop (downloads de 18 a 90 GB, checagem de GPU e driver) e a integração dos motores
(patch do ACE-Step, versões fixadas, correções por modelo de placa).

**O backend não serve para a web cloud como está.** Ele foi feito para uma pessoa em uma máquina: liga os motores
como processos locais e grava em SQLite e em disco. A web cloud precisa de fila por usuário, GPU sob demanda,
armazenamento de objetos e cobrança. Dali se aproveita o conhecimento (como montar o pedido de cada motor, o
patch, as tags, os títulos), não a estrutura. Para a DAW instalada, o backend é reaproveitado inteiro.

**Gatilhos para cortar de vez.** O corte fica como decisão futura, tomada se um destes acontecer:

- o sync de uma versão custar mais que um dia de conflitos no frontend da DAW;
- o upstream parar ou mudar de direção (é projeto de uma pessoa só);
- a DAW precisar de uma mudança estrutural que o `EditorPage.vue` atual não comporta.

Mesmo nesses casos, o corte pode ser só do frontend da DAW, mantendo backend, instalador e motores
sincronizados.

## Limitação aceita na primeira versão

Os motores geram instrumentos já com efeitos embutidos (reverb, compressão). Em música 100% IA isso não
aparece; misturado com gravações reais, soa inconsistente. É uma limitação dos modelos atuais, que deve
melhorar com as próximas gerações. A primeira versão convive com ela.

## O que muda no que já foi feito

| Trabalho | Situação |
|---|---|
| Camada de marca e sync com o upstream | Continua. |
| Redesign da DAW (Editor, Mixer, Maestro) | Continua, só no software instalado. O Mixer fica como está: mixagem fina é com o Reaper. |
| Login com Adaflow | Fica guardado para a web cloud. Sem uso enquanto ela não for construída. |
| Scripts da RunPod | Continuam úteis para quem usa a DAW instalada sem GPU. Mais tarde, base da geração na nuvem e do treino de LoRA. |
| Plano de dados por usuário | Adiado junto com a web cloud. Fica menor: na nuvem só há faixas, playlists, datasets e adaptadores, sem projetos de DAW. Precisa ser reescrito. |
| PRD de gravação de áudio e MIDI | Suspenso. Gravação é com o Reaper. |
| Modo cloud atual (o app inteiro atrás do login) | Deixa de ser o alvo. A web cloud é uma interface própria e menor. |

## Validação do Maestro no Reaper (01/12/2026)

Pesquisa de viabilidade, sem rodar o Reaper. Conclusão: é viável com script, sem extensão compilada.

**Há precedente funcionando.** O plugin Mirelo para Reaper (código aberto, MIT) faz geração, extensão e
preenchimento de trechos de dentro do Reaper. É Lua puro com interface em ReaImGui, distribuído pelo ReaPack.
O código dele mostra as peças de que precisamos:

| Necessidade | Como o precedente resolve |
|---|---|
| Saber o trecho selecionado | Leitura da seleção de tempo do projeto. |
| Renderizar o trecho para um arquivo | Ajusta as configurações de render do projeto e dispara a ação de render. |
| Chamar um servidor | Executa o `curl` do sistema em segundo plano e acompanha por um arquivo de status, sem travar o Reaper. |
| Inserir o resultado | Cria um item na pista a partir do arquivo de áudio. |
| Interface | Painel em ReaImGui. |
| Instalação | Repositório do ReaPack; o usuário precisa ter ReaPack e ReaImGui. |

**O que o NiX Studio já oferece ao plugin.** O servidor local aceita chamadas de scripts na própria máquina, e
expõe as rotas que o Maestro usa hoje: ligar o motor, enviar o pedido com o áudio de contexto, consultar o
resultado e baixar o áudio.

**O que falta do nosso lado.** A lógica do Maestro (como montar o pedido para cada modo, quantos passos por
modelo, como ajustar o volume das variantes) está no frontend, em TypeScript. O plugin não tem como reaproveitar
isso. Duas saídas: repetir a lógica em Lua, ou criar uma rota "Maestro" no backend que receba o áudio e os
parâmetros e devolva as variantes. A segunda evita duas implementações e serve também a outros clientes.

**Não verificado:** os nomes exatos das configurações de render, o comportamento no Windows e no macOS, e o
atrito real da instalação para um usuário comum.

## O que validar quando a web cloud entrar na pauta

1. **Finalização:** uma cadeia simples de masterização sobre faixas geradas, comparada de ouvido com um serviço
   comercial; e o que "humanizar" faz de concreto no áudio.
2. **LoRA na nuvem:** custo e duração de um treino típico, e como carregar o adaptador de cada usuário na
   inferência.

## Riscos e pontos de atenção

| Tema | Ponto |
|---|---|
| Treino de LoRA | O usuário envia áudio para treinar. Precisa de termos de uso e de uma regra clara sobre treinar com voz ou obra de terceiros. |
| Marcação de IA | Etiqueta nos metadados do arquivo é simples e o app já grava algo parecido, mas sai com facilidade. Marca d'água no próprio áudio, resistente, é um problema técnico à parte. |
| Bibliotecas GPL | O código é MIT e evita dependências GPL. Algumas ferramentas conhecidas de masterização por referência são GPL. |
| Licença dos modelos | ACE-Step é MIT e serve a nuvem. YuE2 só no uso individual. Stable Audio 3 tem teto de receita. |
| Divergência do upstream | A web cloud como interface própria e o plugin do Reaper são código novo, fora do upstream. A DAW continua sendo a parte que conflita nos syncs. |
| Dependência do Reaper | A segunda camada depende de um produto de terceiros, pago, que o usuário precisa ter. |

## Decisões em aberto

1. Entre a DAW independente e o Maestro no Reaper, qual vem primeiro.
2. No plugin do Reaper: repetir a lógica do Maestro em Lua, ou criar uma rota "Maestro" no backend.

Decidido em 01/12/2026: humanizar e masterizar não entram agora, nem na DAW instalada.

Para quando a web cloud entrar na pauta:

3. Como a faixa gerada na web chega à DAW instalada: download ou biblioteca sincronizada.
4. O que é gratuito e o que é pago.
5. Se a separação de stems entra mais tarde.
