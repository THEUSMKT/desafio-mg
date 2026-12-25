/* Conteúdo do Desafio MG · 90 dias. Um arquivo só, fácil de editar. */
var FASES = {
  1: { nome: 'Fundação', frase: 'Parar de adiar e começar' },
  2: { nome: 'Constância', frase: 'Virar rotina' },
  3: { nome: 'Identidade', frase: 'Virar quem tu decidiu ser' }
};

var AREAS = {
  fe:       { nome: 'Fé e propósito',    curto: 'Fé',       cor: '#e8d9a8', desc: 'Leitura bíblica guiada, oração e atitude. Fé que vira ação no dia a dia.', minimo: 'Lê só 5 versículos e ora 1 minuto.' },
  mente:    { nome: 'Mente e hábitos',   curto: 'Mente',    cor: '#cfd3dc', desc: 'Foco, rotina e disciplina. Sair do automático e cumprir o que tu combina contigo.', minimo: 'Faz só 2 minutos da missão.' },
  dinheiro: { nome: 'Dinheiro e negócios', curto: 'Dinheiro', cor: '#9fd3a8', desc: 'Controle do dinheiro, reserva e primeira renda. Passo a passo, sem promessa de atalho.', minimo: 'Anota só 1 gasto ou 1 ideia agora.' },
  corpo:    { nome: 'Corpo e saúde',     curto: 'Corpo',    cor: '#f0a08f', desc: 'Movimento, sono e comida simples. Energia pra aguentar o resto da vida.', minimo: 'Caminha ou alonga por 5 minutos.' }
};

var SEMANAS = [
  { n: 1,  fase: 1, tema: 'Começar sem estar pronto',        resumo: 'Tu não precisa de motivação perfeita. Precisa de um primeiro passo e de um momento fixo no teu dia.', fe: 'Pede coragem pra começar sem estar pronto.' },
  { n: 2,  fase: 1, tema: 'Rotina mínima',                   resumo: 'Menos improviso, mais ritmo. Uma rotina pequena que tu consegue manter vale mais que uma grande que cai na terça.', fe: 'Cria um horário fixo com Deus, mesmo que curto.' },
  { n: 3,  fase: 1, tema: 'Cortar o que te trava',           resumo: 'Antes de acrescentar, tira o que rouba tua energia, teu tempo e tua atenção.', fe: 'Pede que Deus te mostre o que precisa sair da tua vida.' },
  { n: 4,  fase: 1, tema: 'Primeiro marco',                  resumo: 'Fecha o primeiro mês. Olha o que funcionou, o que travou e define a meta da próxima fase.', fe: 'Agradece pelo primeiro mês e entrega a próxima fase em oração.' },
  { n: 5,  fase: 2, tema: 'Constância no dia sem graça',     resumo: 'A fase em que ninguém bate palma. É aqui que o hábito cresce de verdade.', fe: 'Fidelidade nos dias comuns forma o caráter.' },
  { n: 6,  fase: 2, tema: 'Foco de verdade',                 resumo: 'Uma coisa de cada vez, bem feita. Foco é treino, não dom.', fe: 'Pede sabedoria pra escolher o que merece tua atenção.' },
  { n: 7,  fase: 2, tema: 'Quando bater vontade de desistir', resumo: 'O cansaço vem. Tu monta o plano agora pra não decidir no pior momento.', fe: 'Quando o cansaço vier, volta pra fonte: leitura e oração.' },
  { n: 8,  fase: 2, tema: 'Ambiente e companhia',            resumo: 'Tu vira parecido com o que consome e com quem anda contigo. Escolhe melhor os dois.', fe: 'Busca comunidade de fé que te puxe pra cima.' },
  { n: 9,  fase: 3, tema: 'Quem tu decidiu ser',             resumo: 'Hábito vira identidade quando cada missão é um voto: eu sou alguém que faz isso.', fe: 'Anota o que a Bíblia diz sobre quem tu és.' },
  { n: 10, fase: 3, tema: 'Servir com excelência',           resumo: 'Antes de ser grande, serve bem. Quem resolve problema dos outros vira indispensável.', fe: 'Servir é viver o que tu lês. Procura uma pessoa pra servir.' },
  { n: 11, fase: 3, tema: 'Subir o nível',                   resumo: 'Mais um degrau, não mil. Aumenta um pouco, aprende algo novo e aceita um desconforto bom.', fe: 'Pede um próximo passo de coragem e age nele.' },
  { n: 12, fase: 3, tema: 'Provar com resultado',            resumo: 'Números e fatos reais. O que tu fez nesses dias é tua prova, não um discurso.', fe: 'A fé vira testemunho quando tu conta o que mudou.' },
  { n: 13, fase: 3, tema: 'Continuar depois dos 90',         resumo: 'O desafio acaba, o teu jeito novo não. Define o que fica e a próxima meta.', fe: 'Entrega os próximos 90 dias em oração.' }
];

/* 77 missões por área: dias 1 a 89, sem os dias de revisão (7, 14, ... 84). Cada semana tem 6, e a última tem 5. */
var LISTAS = {
  mente: [
    ['Escolhe tua prioridade', 'Escreve a 1 coisa que mais quer mudar em 90 dias e por quê. Três linhas bastam.'],
    ['Define teu momento fixo', 'Escolhe um momento do teu dia pra fazer a missão, tipo "quando eu acordar". Decidir antes ajuda a cumprir. Salva no teu Perfil.'],
    ['10 minutos de início', 'Faz 10 minutos da coisa que mais adias. Só começar, sem cobrar resultado.'],
    ['Prepara a véspera', 'Antes de dormir, deixa separado tudo que tu vai precisar pra missão de amanhã.'],
    ['Lista de 3', 'Escreve as 3 tarefas que mais importam hoje e faz a primeira antes de abrir qualquer rede.'],
    ['Troca o feed por uma ação', 'Quando bater a vontade de rolar o feed, troca por uma ação de 2 minutos: beber água, alongar ou anotar uma ideia.'],

    ['Horário de acordar', 'Escolhe um horário de acordar que tu consegue manter a semana toda e cumpre hoje.'],
    ['Cama feita', 'Arruma a cama assim que levantar. É a primeira vitória do dia.'],
    ['Bloco de foco', '25 minutos numa tarefa só, com o celular em outro cômodo. Depois, 5 minutos de pausa.'],
    ['Menos uma tentação', 'Tira da tela inicial o app que mais rouba teu tempo.'],
    ['Planeja amanhã', 'À noite, escreve as 3 prioridades de amanhã em ordem de importância.'],
    ['Manhã de 15 minutos', 'Água, cama feita e a prioridade do dia escrita. Só isso, sem pressa.'],

    ['Mapa dos ladrões', 'Anota onde teu tempo vazou ontem: quais apps, em que horas, quanto tempo.'],
    ['Notificações off', 'Desliga as notificações de tudo que não for pessoa ou trabalho.'],
    ['Uma pendência', 'Resolve hoje 1 pendência pequena que está pesando na tua cabeça.'],
    ['Celular longe', 'Faz teu bloco de foco com o celular em outro cômodo, em modo avião.'],
    ['Diz não', 'Recusa hoje uma coisa que tu faria só por obrigação ou pra agradar.'],
    ['Hora de dormir', 'Escolhe um horário de dormir e deixa o celular carregando longe da cama.'],

    ['Relê teu porquê', 'Lê o que tu escreveu no dia 1. Mudou algo? Reescreve em 1 frase mais forte.'],
    ['Dobra o foco', 'Faz dois blocos de foco de 25 minutos hoje, na tua prioridade.'],
    ['Melhor hábito do mês', 'Escolhe o hábito que mais te ajudou até aqui e protege ele hoje com atenção extra.'],
    ['Pior hábito do mês', 'Escolhe o que mais te atrapalhou e escreve 1 plano "se... então..." pra ele.'],
    ['Agradece', 'Manda uma mensagem de agradecimento pra alguém que te apoia nisso.'],
    ['Prepara a fase 2', 'Escreve o que tu quer ter feito até o dia 56. Uma meta concreta que dê pra medir.'],

    ['Dia sem graça conta', 'Faz a missão mesmo sem vontade. Dia comum é onde o hábito cresce.'],
    ['Mesma hora, mesmo lugar', 'Faz tua missão no mesmo horário e no mesmo lugar de ontem.'],
    ['Versão mínima', 'Planeja a tua versão de 2 minutos da missão pra dias ruins e treina ela hoje.'],
    ['Corrente visível', 'Marca num papel na parede os dias que tu já cumpriu. Olha o tamanho da corrente.'],
    ['Não quebra duas', 'Se falhou um dia, hoje não pode falhar. Garante a missão logo cedo.'],
    ['Remove atrito', 'Tira um obstáculo que te atrasa pra começar: material, lugar, bagunça.'],

    ['Difícil primeiro', 'Faz a tarefa mais pesada do dia nas primeiras 2 horas depois de acordar.'],
    ['Um bloco de 50', 'Faz 50 minutos de foco numa coisa só, sem trocar de aba.'],
    ['Zero multitarefa', 'Hoje, uma coisa por vez. Termina antes de começar a próxima.'],
    ['Caderno de distrações', 'Quando a mente puxar outra coisa, anota num papel e volta pra tarefa.'],
    ['Tela limpa', 'Fecha tudo que não é da tarefa e deixa só uma janela aberta.'],
    ['Mede teu foco', 'Anota quanto tempo de foco de verdade tu teve hoje. Sem julgar, só medir.'],

    ['Teus 3 motivos', 'Escreve numa nota do celular 3 razões pra continuar, pra ler quando bater cansaço.'],
    ['Olha o começo', 'Lê o que tu escreveu no dia 1 e compara com hoje. O que já mudou?'],
    ['Plano pra recaída', 'Escreve: "Se eu falhar um dia, volto no dia seguinte com a versão mínima."'],
    ['Dia difícil, missão mínima', 'Mesmo sem energia, faz a versão mínima. O objetivo é não zerar.'],
    ['Fala com alguém', 'Conta pra uma pessoa de confiança como tu tá indo, inclusive o que tá difícil.'],
    ['Descansa sem culpa', 'Faz um descanso planejado de 30 minutos, sem tela, e volta mais inteiro.'],

    ['Arruma teu cantinho', 'Arruma o lugar onde tu estuda ou trabalha. Só o essencial na mesa.'],
    ['Quem te puxa pra cima', 'Lista 3 pessoas que te fazem melhor. Manda mensagem pra uma delas.'],
    ['Reduz o ruído', 'Deixa de seguir 5 perfis que só te deixam pra baixo ou perdido.'],
    ['Alimenta a mente', 'Consome 20 minutos de algo útil (livro, aula, podcast) no lugar de feed.'],
    ['Pede ajuda', 'Pede ajuda ou opinião de alguém sobre algo em que tu tá travado.'],
    ['Combina com alguém', 'Combina com um amigo de vocês se cobrarem uma meta por semana.'],

    ['Descreve quem tu é', 'Escreve 5 linhas sobre a pessoa que tu está virando. Como ela age no dia a dia?'],
    ['Voto de identidade', 'Completa: "Eu sou alguém que..." com 3 hábitos reais que tu já faz.'],
    ['Age como ele', 'Hoje, em 1 decisão, escolhe como essa pessoa escolheria.'],
    ['Elimina uma desculpa', 'Escolhe a desculpa que mais usa e escreve o que responderia a ela.'],
    ['Prova pequena', 'Faz hoje algo que tu dizia que "não tinha jeito". Qualquer passo vale.'],
    ['Conta pro mundo', 'Conta pra alguém o que tu está construindo. Falar em voz alta compromete.'],

    ['Resolve pra alguém', 'Resolve hoje um problema de alguém, sem ser pedido. Bem feito.'],
    ['Capricho invisível', 'Faz uma tarefa com mais cuidado do que o necessário, mesmo sem ninguém ver.'],
    ['Ouve primeiro', 'Numa conversa de hoje, ouve até o fim antes de responder.'],
    ['Entrega antes', 'Entrega algo hoje antes do combinado.'],
    ['Elogio de verdade', 'Faz um elogio específico e verdadeiro a alguém.'],
    ['Ensina o que sabe', 'Explica pra alguém uma coisa que tu aprendeu nesses dias. Ensinar fixa.'],

    ['Meta maior', 'Escolhe o hábito que mais importa pra ti e faz um pouco além hoje. Ex.: 30 minutos de foco em vez de 25.'],
    ['Habilidade nova', 'Dedica 30 minutos a aprender algo que te leva mais perto do teu objetivo.'],
    ['Feedback honesto', 'Pede a alguém uma crítica sincera sobre o teu progresso.'],
    ['Corta o supérfluo', 'Escolhe uma coisa da tua rotina que não ajuda mais e elimina.'],
    ['Desconforto bom', 'Faz hoje uma coisa que dá um pouco de medo e é boa pra ti.'],
    ['Planeja a semana', 'Marca na agenda os blocos da semana que vem antes de ela começar.'],

    ['Lista de vitórias', 'Escreve tudo que mudou desde o dia 1, de pequeno a grande.'],
    ['Dados de verdade', 'Conta quantos dias tu cumpriu a missão. O número é tua prova.'],
    ['Mostra a prova', 'Mostra pra uma pessoa algo concreto que tu fez nesses 80 dias.'],
    ['Teu maior obstáculo', 'Escreve o que mais te travou e como tu superou.'],
    ['Ajuda um iniciante', 'Ajuda alguém que está começando a se organizar. Explica teu método.'],
    ['Rascunho da carta', 'Rascunha a carta que tu vai escrever pra ti no dia 90.'],

    ['Escolhe o que fica', 'Marca quais hábitos tu vai manter depois do desafio e por quê.'],
    ['Próxima meta', 'Escreve a meta dos próximos 90 dias, com número e data.'],
    ['Quem te cobra', 'Escolhe quem vai te cobrar a próxima meta. Combina como.'],
    ['Rotina sem app', 'Escolhe como tu vai acompanhar teu progresso sem o app: caderno, calendário ou nota no celular.'],
    ['Agradece de novo', 'Agradece a 3 pessoas que te ajudaram nesses 3 meses.']
  ],

  dinheiro: [
    ['Anota o que entrou', 'Escreve quanto dinheiro entrou nos últimos 30 dias, de qualquer fonte. O primeiro passo é enxergar.'],
    ['Anota o que saiu', 'Lista os 10 maiores gastos do último mês. Sem culpa, só os números.'],
    ['Gasto invisível', 'Procura 1 gasto pequeno que se repete (app, delivery, assinatura) e anota quanto vira no mês.'],
    ['Meta de 90 dias', 'Escolhe 1 meta de dinheiro pra 90 dias (juntar, ganhar ou quitar) com valor e data.'],
    ['Registra o dia', 'Anota todos os gastos de hoje, até os pequenos. Hoje começa teu registro.'],
    ['Cancela uma', 'Cancela uma assinatura que tu não usa. Se não tem nenhuma, escolhe um gasto repetido pra pausar essa semana.'],

    ['Dia de olhar', 'Reserva 15 minutos pra olhar teu registro da semana. Marca o que foi vontade e o que foi necessidade.'],
    ['Regra das 24 horas', 'Antes de comprar algo que não é essencial, espera 24 horas. Se ainda quiser, compra.'],
    ['Separa o essencial', 'Lista teus gastos fixos do mês e soma o total.'],
    ['Teto do lazer', 'Define um valor máximo de lazer por semana e anota onde ele vai ficar.'],
    ['Primeiro valor guardado', 'Guarda hoje qualquer valor, mesmo pequeno, num lugar separado do dia a dia.'],
    ['Dia sem gastar', 'Passa o dia inteiro sem gastar nada que não seja essencial.'],

    ['Corte de 10%', 'Escolhe 1 categoria de gasto e reduz 10% nela esta semana.'],
    ['Troca inteligente', 'Troca 1 gasto recorrente por uma opção mais barata que tu já conhece.'],
    ['Revisa pendências', 'Se deve algo a alguém, anota valor e data pra resolver. Se não deve, confere se as contas do mês estão em dia.'],
    ['Preço em horas', 'Calcula quantas horas de trabalho um gasto do mês custou (se não trabalha, quanto tempo leva pra juntar). Valeu?'],
    ['Compara antes', 'Pesquisa 3 preços antes de uma compra que tu já ia fazer.'],
    ['Guardar no automático', 'Programa uma transferência pequena pra tua reserva. Se não tem conta, escolhe um dia fixo e um lugar pra guardar.'],

    ['Fecha o mês', 'Soma entradas, saídas e quanto sobrou ou faltou. Anota numa linha: o que aprendi.'],
    ['Reserva em números', 'Anota quanto tu tem de reserva hoje e quantos dias de gastos isso cobre.'],
    ['Meta da fase 2', 'Define o valor que tu quer guardar ou ganhar até o dia 56.'],
    ['Renda extra', 'Lista 3 formas de ganhar uma renda extra com o que tu já sabe fazer.'],
    ['Escolhe uma', 'Escolhe 1 das 3 e define o primeiro passo de 15 minutos.'],
    ['Primeiro passo', 'Faz esse primeiro passo hoje: uma mensagem, um rascunho, uma pergunta.'],

    ['Registro sem falhar', 'Registra todos os gastos de hoje, mesmo no dia corrido.'],
    ['Mesmo valor', 'Guarda hoje o mesmo valor da última vez. Constância vale mais que valor alto.'],
    ['Versão mínima', 'Se o dia apertar: só registra o maior gasto. Treina isso hoje.'],
    ['Primeiro cliente', 'Oferece o que tu sabe fazer a 1 pessoa. Pode ser um favor pago ou um serviço simples.'],
    ['Aprende o básico', 'Dedica 20 minutos a entender um conceito (juros, reserva ou inflação) numa fonte confiável.'],
    ['Revisão rápida', 'Olha o saldo da reserva e atualiza a meta. Quanto falta?'],

    ['Hora de ganhar', 'Reserva 1 hora hoje só pra tua renda extra ou pra estudar algo que gera renda.'],
    ['Proposta clara', 'Escreve em 3 linhas o que tu oferece e pra quem. Sem enrolar.'],
    ['Mostra o que faz', 'Junta 1 exemplo do teu trabalho (foto, texto, print) pra mostrar.'],
    ['Fala com 3 pessoas', 'Manda a tua oferta pra 3 pessoas que podem se interessar ou indicar.'],
    ['Responde rápido', 'Responde hoje quem te respondeu. Rapidez passa confiança.'],
    ['Anota o que ouviu', 'Escreve o que as pessoas disseram sobre a tua oferta e ajusta o texto.'],

    ['Teu porquê', 'Reescreve por que tu quer ter controle do teu dinheiro. Lê quando bater o cansaço.'],
    ['Olha o caminho', 'Compara teu registro da semana 1 com o de hoje. O que já melhorou?'],
    ['Plano pra recaída', 'Escreve: "Se eu gastar fora do plano, volto a registrar no dia seguinte."'],
    ['Carrinho parado', 'Deixa o carrinho de uma compra por impulso parado por 48 horas e anota se ainda faz sentido.'],
    ['Fala sobre dinheiro', 'Conversa com uma pessoa mais experiente sobre como ela organiza o dinheiro.'],
    ['Comemora de graça', 'Comemora uma vitória sem gastar dinheiro. Dá pra celebrar de graça.'],

    ['Separa as contas', 'Se ainda mistura tudo, separa um lugar pra reserva e outro pra gastos do mês.'],
    ['Fontes boas', 'Segue 3 fontes boas de educação financeira e deixa de seguir quem só vende promessa.'],
    ['Desconfia de atalho', 'Escreve 3 sinais de promessa de "dinheiro fácil" e como tu reconhece cada um.'],
    ['Aprende com quem fez', 'Assiste ou lê 20 minutos de alguém que construiu algo no caminho que tu quer.'],
    ['Pede indicação', 'Pede a alguém uma indicação ou contato que ajude teu projeto de renda.'],
    ['Meta junto', 'Combina com um amigo de dividir as metas de dinheiro e se cobrarem.'],

    ['Teu perfil financeiro', 'Escreve como a pessoa que tu está virando lida com dinheiro. Cinco linhas.'],
    ['Eu sou alguém que', 'Completa a frase com 3 hábitos de dinheiro que tu já está cumprindo.'],
    ['Decide como ele', 'Em 1 compra de hoje, escolhe como essa pessoa escolheria.'],
    ['Meta 2.0', 'Atualiza tua meta de dinheiro com base no que tu já viveu.'],
    ['Habilidade que paga', 'Escolhe 1 habilidade que aumenta tua renda e aprende 30 minutos dela hoje.'],
    ['Conta pra alguém', 'Conta pra uma pessoa tua meta de dinheiro e a data. Falar compromete.'],

    ['Resolve um problema', 'Procura um problema que alguém tem e que tu pode ajudar a resolver. Anota a ideia.'],
    ['Entrega acima', 'Faz uma entrega (trabalho, estudo, favor) um pouco melhor do que o pedido.'],
    ['Pergunta o que dói', 'Pergunta a um possível cliente: qual teu maior problema nisso?'],
    ['Preço justo', 'Define quanto tu cobra e por quê. Escreve a conta, não o chute.'],
    ['Retorno pós-entrega', 'Pede feedback de quem tu atendeu ou ajudou.'],
    ['Pede depoimento', 'Pede a quem já viu teu trabalho uma frase sobre ele, com autorização pra usar.'],

    ['Meta de renda', 'Define o próximo valor mensal que tu quer ganhar e o que precisa mudar pra chegar lá.'],
    ['Estudo de 30 minutos', 'Estuda algo ligado à tua profissão ou negócio por 30 minutos.'],
    ['Fala com quem já faz', 'Conversa 15 minutos com quem já ganha com o que tu quer fazer.'],
    ['Pacote de oferta', 'Monta uma oferta com 2 ou 3 opções de preço pra quem te procurar.'],
    ['Divulga de verdade', 'Mostra teu trabalho num lugar novo hoje: grupo, perfil ou indicação.'],
    ['Reserva em dia', 'Confere se a tua reserva cresceu. Ajusta o valor automático se der.'],

    ['Balanço do desafio', 'Soma quanto tu guardou e quanto ganhou a mais desde o dia 1.'],
    ['Hábitos que ficaram', 'Marca quais hábitos de dinheiro viraram rotina e quais ainda exigem esforço.'],
    ['Mostra o caderno', 'Mostra teu controle a uma pessoa de confiança e pede 1 sugestão.'],
    ['Erro que virou lição', 'Escreve o maior erro de dinheiro que tu cometeu e o que aprendeu com ele.'],
    ['Ensina o básico', 'Explica a alguém como tu organiza o dinheiro. Ensinar fixa.'],
    ['Meta do próximo ciclo', 'Rascunha a meta de dinheiro dos próximos 90 dias.'],

    ['Plano de reserva', 'Define quanto vai guardar por mês depois do desafio e como.'],
    ['Plano de renda', 'Escolhe a fonte de renda que tu vai desenvolver nos próximos 90 dias.'],
    ['Revisão mensal fixa', 'Marca na agenda um dia do mês pra revisar tuas finanças.'],
    ['Teu maior freio', 'Escreve o que ainda te trava no dinheiro e o primeiro passo contra isso.'],
    ['Agradece', 'Agradece a quem te ajudou a aprender ou ganhar nesses 3 meses.']
  ],

  corpo: [
    ['Caminhada de 15', 'Caminha 15 minutos num ritmo em que dê pra conversar. No fim, anota como tá tua energia e teu sono, pra comparar depois.'],
    ['Água ao acordar', 'Bebe um copo de água logo que levantar e outro antes do almoço.'],
    ['Hora de dormir', 'Escolhe um horário de dormir realista e cumpre hoje.'],
    ['Alonga 5 minutos', 'Alonga pescoço, ombros, costas e pernas por 5 minutos, sem forçar.'],
    ['Prato com cor', 'Coloca em uma refeição pelo menos 1 vegetal ou fruta.'],
    ['Sobe e desce', 'Hoje, escolhe escada em vez de elevador, ou caminha 5 minutos a mais.'],

    ['Treino curto', '10 minutos de movimento (agachar, flexão adaptada, prancha) no teu nível.'],
    ['Sem tela na cama', 'Larga o celular 30 minutos antes de dormir hoje.'],
    ['Caminhada de 20', 'Caminha 20 minutos, no mesmo horário de ontem, se der.'],
    ['Lanche melhor', 'Troca um lanche processado por uma opção simples: fruta, ovo, castanhas ou iogurte.'],
    ['Mobilidade', '8 minutos de alongamento ou mobilidade antes de dormir.'],
    ['Dia de passos', 'Anda mais hoje e vê quantos passos tu fez. Só medir.'],

    ['Corta um líquido', 'Troca uma bebida açucarada do dia por água.'],
    ['Movimento de 20', '20 minutos de treino leve ou caminhada rápida, no teu nível.'],
    ['Cafeína com hora', 'Se tu toma cafeína, evita nas últimas 8 horas antes de dormir.'],
    ['Força com o corpo', '15 minutos de exercícios com o peso do corpo, com boa postura e sem dor.'],
    ['Cozinha uma vez', 'Prepara uma refeição simples em casa em vez de pedir.'],
    ['Luz da manhã', 'Fica 10 minutos ao ar livre com a luz da manhã.'],

    ['Mede onde tá', 'Anota hoje: como te sentes, quanto dorme e quanto se mexe por semana. Sem julgar.'],
    ['Treino de 25', 'Faz 25 minutos de movimento que tu goste.'],
    ['Sono em dia', 'Cumpre hoje o horário de dormir e anota como acordou amanhã.'],
    ['Refeição sem tela', 'Come uma refeição sem celular, devagar, mastigando bem.'],
    ['Testa algo novo', 'Testa um tipo de movimento novo: dança, bicicleta, pular corda ou futebol.'],
    ['Meta da fase 2', 'Escolhe a meta de corpo do dia 56: algo que dê pra medir, como dias de treino ou passos.'],

    ['Dia sem vontade', 'Faz a missão mesmo sem vontade, nem que seja a versão curta.'],
    ['Mesmo horário', 'Treina ou caminha no mesmo horário de ontem.'],
    ['Versão mínima', 'A versão mínima são 5 minutos de movimento. Treina ela hoje.'],
    ['Conta a semana', 'Confere em quantos dias tu se mexeu nesta semana e marca o próximo.'],
    ['Separa a roupa', 'Deixa roupa e tênis separados pro treino de amanhã.'],
    ['Comida básica', 'Planeja 3 refeições simples pro dia seguinte, antes de dormir.'],

    ['Treino de 30', '30 minutos de treino, com 5 minutos de aquecimento.'],
    ['Postura no dia', 'A cada 1 hora sentado, levanta e se mexe por 2 minutos.'],
    ['Proteína na refeição', 'Inclui uma fonte de proteína nas refeições principais que tu conseguir.'],
    ['Cardio leve', '20 minutos de corrida leve, bicicleta ou caminhada acelerada.'],
    ['Respiração lenta', '5 minutos de respiração lenta, sem celular.'],
    ['Treino com amigo', 'Chama alguém pra se mexer junto hoje.'],

    ['Lembra por quê', 'Escreve por que tu quer cuidar do corpo. Lê quando o cansaço apertar.'],
    ['Compara o começo', 'Compara como tu te sentia no dia 1 com hoje: energia, humor e sono.'],
    ['Plano pra recaída', 'Escreve: "Se eu pular um treino, no dia seguinte faço a versão mínima."'],
    ['Treino leve', 'Se estiver sem energia, faz 10 minutos leves. Não zerar é a regra.'],
    ['Descanso ativo', 'Caminha leve ou alonga. Descansar bem também faz parte.'],
    ['Sono de recuperação', 'Dorme 30 minutos mais cedo hoje.'],

    ['Cantinho de treino', 'Deixa em casa um cantinho pronto pro treino: tapete, garrafa e roupa.'],
    ['Segue quem ensina', 'Segue 2 perfis com treino seguro e responsável. Para de seguir os de comparação.'],
    ['Cozinha com tempo', 'Prepara 2 refeições simples pra amanhã.'],
    ['Passeio ativo', 'Faz um passeio a pé ou de bicicleta com alguém.'],
    ['Pede orientação', 'Se tem dor ou dúvida, anota pra falar com um profissional de saúde ou de educação física.'],
    ['Treino em dupla', 'Combina com um amigo de treinarem juntos esta semana.'],

    ['Teu corpo, tua rotina', 'Descreve em 5 linhas como a pessoa que tu está virando cuida do corpo.'],
    ['Eu sou alguém que', 'Completa a frase com 3 hábitos de corpo que tu já cumpre.'],
    ['Escolhe como ele', 'Na hora de comer ou de se mexer, escolhe como essa pessoa escolheria.'],
    ['Sai do conforto', 'Faz um treino um pouco mais puxado que o habitual, com segurança.'],
    ['Registra a evolução', 'Mede algo de forma simples (distância, repetições ou tempo) pra comparar depois.'],
    ['Conta pra alguém', 'Compartilha tua meta de corpo com uma pessoa. Falar compromete.'],

    ['Treino com propósito', 'Dedica o treino de hoje a alguém: tua família, teu futuro, quem tu quer ser.'],
    ['Cuida de quem tá perto', 'Convida alguém que está parado pra caminhar contigo.'],
    ['Descanso como serviço', 'Dorme bem hoje. Quem descansa serve melhor.'],
    ['Cozinha pra alguém', 'Prepara uma refeição simples pra outra pessoa.'],
    ['Tempo sem tela', 'Passa 1 hora hoje ao ar livre ou fazendo algo físico em vez de tela.'],
    ['Ensina o que sabe', 'Mostra a alguém um exercício seguro que tu aprendeu nesses dias.'],

    ['Meta maior', 'Aumenta de leve teu treino: mais 5 minutos ou mais 1 série.'],
    ['Aprende a técnica', 'Assiste 15 minutos de um vídeo de técnica de um exercício que tu faz.'],
    ['Compara a medida', 'Repete a medida que tu anotou semanas atrás (distância, repetições ou tempo) e vê a diferença.'],
    ['Troca um hábito', 'Troca um hábito ruim de alimentação por um melhor, sem radicalizar.'],
    ['Desafio do dia', 'Faz um treino diferente no teu nível: subida, corrida curta ou circuito. Sentiu dor, para.'],
    ['Planeja a semana', 'Marca na agenda os dias e horas de treino da próxima semana.'],

    ['Lista de vitórias', 'Escreve o que mudou no corpo, no sono e na energia desde o dia 1.'],
    ['Quantos dias', 'Conta quantos dias tu cumpriu a missão de corpo. Esse é teu número.'],
    ['Treino de prova', 'Repete um treino de teste e anota o resultado.'],
    ['O que mais ajudou', 'Escreve qual hábito de corpo mais ajudou a tua vida inteira.'],
    ['Convida alguém', 'Convida alguém pra começar o que tu já faz há 80 dias.'],
    ['Plano de manutenção', 'Rascunha tua rotina de corpo pra depois do dia 90.'],

    ['Escolhe o essencial', 'Escolhe os 3 hábitos de corpo que tu vai manter.'],
    ['Meta dos próximos 90', 'Define uma meta de corpo pros próximos 90 dias, com número.'],
    ['Check-up', 'Se faz tempo que tu não faz um check-up, combina uma consulta (se for menor, fala com teu responsável).'],
    ['Semana ideal', 'Escreve tua semana ideal de movimento, sono e comida.'],
    ['Agradece ao teu corpo', 'Escreve 3 coisas que teu corpo faz por ti todo dia.']
  ]
};

/* Fé e propósito: plano de leitura de 77 dias + um jeito diferente de aplicar em cada dia da semana */
var LEITURAS = (function () {
  var r = [], i;
  for (i = 1; i <= 25; i++) r.push('Provérbios ' + i);
  for (i = 1; i <= 16; i++) r.push('Marcos ' + i);
  for (i = 1; i <= 5; i++) r.push('Tiago ' + i);
  for (i = 1; i <= 4; i++) r.push('Filipenses ' + i);
  for (i = 1; i <= 4; i++) r.push('Colossenses ' + i);
  [1, 8, 19, 23, 27, 34, 37, 40, 42, 46, 51, 62, 63, 84, 90, 91, 100, 103, 121, 127, 131, 139, 145].forEach(function (n) { r.push('Salmos ' + n); });
  return r;
})();
var FE_FORMATOS = [
  'Escreve a frase que mais te pegou.',
  'Ora 2 minutos agradecendo por 3 coisas específicas.',
  'Pergunta: o que isso pede de mim hoje? Escreve a resposta e faz.',
  'Manda uma mensagem de incentivo pra alguém usando o que leu.',
  'Ora por uma pessoa difícil na tua vida.',
  'Lê em voz alta o trecho que mais te pegou.',
  'Faz 10 minutos de silêncio com Deus, sem celular.'
];

/* Revisão semanal e dia final, iguais pra todas as áreas */
var REVISAO = { titulo: 'Revisão da semana', texto: 'Para, olha pra trás e responde às 3 perguntas. Isso vale mais que qualquer missão do dia.' };
var DIA90 = { titulo: 'Dia 90: carta pra ti', texto: 'Escreve uma carta pra ti: o que mudou, o que tu aprendeu e o que tu promete manter. Guarda ela.' };

/* Mensagem do companheiro, uma por dia */
var MSG_DIA = [
  'Dia 1. {nome}, tu não precisa estar pronto, precisa começar. O resto a gente constrói junto.',
  'Dia 2. É aqui que dá preguiça de continuar. {nome}, tu voltou, e isso já conta muito.',
  '{nome}, começar pequeno não é fraqueza. É estratégia.',
  'Quatro dias, {nome}. Já é prova de que tu consegue cumprir o que combina contigo.',
  'Tem dia que a preguiça aparece, {nome}. Aparecer mesmo assim é o que constrói.',
  'Quase uma semana, {nome}. Amanhã a gente olha o caminho junto.',
  'Semana 1 fechada. Respira, {nome}: tu fez mais do que muita gente que só pensa em mudar.',
  'Semana 2: agora é montar rotina, {nome}. Rotina é o que sobra quando a motivação vai embora.',
  'Motivação vai e volta. O que fica é o combinado que tu fez contigo, {nome}.',
  'Dez dias, {nome}. Tu já tem história pra contar sobre ti mesmo.',
  'Um dia ruim não apaga os bons, {nome}. Só não deixa virar dois.',
  'Cada missão feita é um voto, {nome}: eu sou alguém que faz o que diz.',
  'Amanhã tem revisão, {nome}. Mais um pedaço do caminho ficou pra trás.',
  'Duas semanas, {nome}! Olha pra trás um instante: o dia 1 já ficou longe.',
  'Semana 3: hora de cortar o que te trava, {nome}. Tirar é tão importante quanto fazer.',
  '{nome}, o que tu tira da tua vida abre espaço pro que tu quer.',
  'Distração sempre vai ter, {nome}. Onde botar a atenção continua sendo escolha tua.',
  'Dezoito dias, {nome}. A rotina começa a andar sozinha em alguns momentos.',
  '{nome}, dizer não pra uma coisa é dizer sim pra outra.',
  'Faltam poucos dias pro primeiro mês, {nome}. Segura o ritmo.',
  'Três semanas, {nome}. Dá orgulho, mas ainda tem chão. Bora.',
  'Semana 4: primeiro marco chegando. Hoje a gente olha pro que já mudou em ti, {nome}.',
  'Quem começa e continua passa quem começa e para. {nome}, tu tá continuando.',
  '{nome}, o que funcionou até aqui merece ser protegido.',
  'O que não funcionou não é derrota, {nome}. É informação.',
  'Gratidão é combustível, {nome}. Lembra de quem te ajudou nessa estrada.',
  'Amanhã fecha o primeiro mês, {nome}. Chega com a cabeça tranquila.',
  'Primeiro mês feito. {nome}, tu não é mais a mesma pessoa que começou. Parabéns de verdade.',
  'Mês 2: agora vem a fase em que ninguém bate palma, {nome}. É aqui que o hábito cresce.',
  'Dia 30. A vida seguiu normal e, por dentro, tu mudou, {nome}. É assim que muda: no normal.',
  'Dia sem graça também conta, {nome}. Principalmente ele.',
  'Cada dia marcado é uma prova visível, {nome}. Olha a tua corrente.',
  '{nome}, se falhou, volta no dia seguinte. Falhar dois dias seguidos é o que vira abandono.',
  'Tirar uma pedra do caminho hoje poupa esforço pelo resto do mês, {nome}.',
  'Semana 5 fechada. {nome}, constância é o que separa quem quer de quem consegue.',
  'Semana 6: foco, {nome}. Uma coisa de cada vez, bem feita.',
  'Foco é treino, {nome}. Quanto mais tu pratica, mais fácil fica.',
  'O mundo interrompe o tempo todo, {nome}. Nem tudo merece tua atenção.',
  'A cabeça foge, {nome}, e isso é normal. O que conta é saber voltar.',
  'Quarenta dias, {nome}. Quase metade do desafio já ficou pra trás.',
  'Hoje mede o que tu fez de verdade, {nome}. Dado não mente e não julga.',
  'Seis semanas, {nome}. Boa parte do que tu faz já virou rotina.',
  'Semana 7: provavelmente o cansaço bate, {nome}. É normal. É teste.',
  '{nome}, lembra por que tu começou. O porquê aguenta quando a vontade cai.',
  'Quarenta e cinco dias: metade do desafio. {nome}, tu chegou até aqui.',
  'Nem todo dia tem energia sobrando, {nome}. Não zerar vale mais que fazer perfeito.',
  '{nome}, pedir ajuda não é fraqueza. É inteligência.',
  'Descansar não é desistir, {nome}. É parte do plano.',
  'Sete semanas. {nome}, quem chega aqui já não é visita: é morador do desafio.',
  'Semana 8: teu ambiente te empurra pra um lado, {nome}. Escolhe o lado.',
  'Tu vira parecido com quem anda perto, {nome}. Escolhe bem quem fica perto.',
  'Menos ruído, mais espaço pra pensar, {nome}.',
  '{nome}, o que tu consome vira o que tu pensa.',
  'Quem pede ajuda chega mais rápido que quem tenta sozinho, {nome}.',
  'Amanhã é a revisão da oitava semana, {nome}. Chega firme.',
  'Mês 2 fechado. Quase dois terços do caminho feitos. Orgulho de ti, {nome}, de verdade.',
  'Mês 3: aqui o jogo muda, {nome}. Não é mais sobre fazer, é sobre quem tu tá virando.',
  'Identidade se constrói em votos pequenos, {nome}. Hoje é mais um.',
  '{nome}, quem tu quer ser se decide nas escolhas pequenas.',
  'Sessenta dias, {nome}. Isso é difícil de fingir: é prova real.',
  'Muita coisa que tu dizia que não tinha jeito começa a ter, {nome}.',
  '{nome}, o que tu repete todo dia fala mais alto que qualquer promessa.',
  'Semana 9 fechada. {nome}, tu já é outra pessoa em muita coisa.',
  'Semana 10: servir, {nome}. Quem serve bem vira indispensável.',
  'Excelência é caprichar mesmo quando ninguém olha, {nome}.',
  'Ouvir primeiro é um jeito de respeitar o outro, {nome}.',
  'Entregar antes do combinado constrói confiança, {nome}.',
  '{nome}, um elogio verdadeiro pode mudar o dia de alguém.',
  'Quem ensina aprende duas vezes, {nome}.',
  'Setenta dias, {nome}. Falta pouco, mas o pouco que falta também precisa de ti.',
  'Semana 11: subir o nível, {nome}. Mais um degrau, não mil.',
  'Habilidade nova hoje é opção nova amanhã, {nome}.',
  'Crítica sincera dói um pouco e ajuda muito, {nome}.',
  '{nome}, cortar o supérfluo é maturidade.',
  'O que dá um pouco de medo costuma valer a pena, {nome}.',
  'Planejar a semana é cuidar do teu eu do futuro, {nome}.',
  'Semana 11 fechada. {nome}, faltam 13 dias. Bora terminar forte.',
  'Semana 12, {nome}: hora de provar o que mudou.',
  'Teus números contam a história melhor do que qualquer discurso, {nome}.',
  'Oitenta dias, {nome}. Faltam só dez. Segura firme.',
  'Teu maior obstáculo virou tua maior história, {nome}.',
  'Ajudar quem está começando mostra o quanto tu já andou, {nome}.',
  'Amanhã tem revisão, {nome}. Chega com a cabeça no final.',
  'Doze semanas, {nome}! Só falta a última curva.',
  'Semana 13: o desafio acaba, {nome}, mas o teu jeito novo de viver, não.',
  '{nome}, o que tu vai fazer depois do dia 90 importa mais que o dia 90.',
  'Escolhe quem vai te cobrar, {nome}. Ninguém muda sozinho pra sempre.',
  '{nome}, tu já sabe como fazer. Agora é continuar.',
  'Amanhã é o último dia, {nome}. Antes, agradece.',
  'Dia 90. {nome}, tu cumpriu o que prometeu a ti mesmo. Isso ninguém tira.'
];

/* Funções de montagem */
function ehRevisao(dia) { return dia % 7 === 0 && dia <= 84; }
function semanaDoDia(dia) { return Math.min(13, Math.ceil(dia / 7)); }
function indiceMissao(dia) { return dia - Math.floor(dia / 7) - 1; }
function missaoDoDia(area, dia) {
  if (dia === 90) return { titulo: DIA90.titulo, texto: DIA90.texto, tipo: 'final' };
  if (ehRevisao(dia)) return { titulo: REVISAO.titulo + ' ' + semanaDoDia(dia), texto: REVISAO.texto, tipo: 'revisao' };
  var i = indiceMissao(dia);
  if (area === 'fe') {
    var ref = LEITURAS[i];
    return { titulo: ref, texto: 'Lê ' + ref + '. ' + FE_FORMATOS[i % 7], tipo: 'missao' };
  }
  var m = LISTAS[area][i];
  return { titulo: m[0], texto: m[1], tipo: 'missao' };
}

/* Segunda tarefa do dia pra quem tem só 1 área: hábitos de apoio, em rodízio de 14. A chave é a área + '2' (ex.: 'fe2'). */
var SEGUNDAS = {
  fe: [
    ['Ora antes do celular', 'Ao acordar, ora 2 minutos antes de abrir qualquer rede.'],
    ['Três gratidões', 'Anota 3 coisas de hoje pelas quais tu agradece a Deus.'],
    ['Uma atitude', 'Escolhe 1 atitude do que tu leu e coloca em prática até a noite.'],
    ['Ora por alguém', 'Escolhe uma pessoa, ora por ela pelo nome e pergunta como ela tá.'],
    ['Louvor sem pressa', 'Ouve um louvor inteiro sem fazer outra coisa junto.'],
    ['Perdão na prática', 'Pensa se tem alguém que tu precisa perdoar ou pedir desculpa. Dá o primeiro passo se for seguro.'],
    ['Serve alguém', 'Faz um favor em casa ou fora sem ninguém pedir.'],
    ['Guarda uma frase', 'Anota uma frase curta do que leu e relê 3 vezes no dia.'],
    ['Palavra boa', 'Hoje, segura uma reclamação e troca por uma palavra que ajude.'],
    ['Entrega o dia', 'Antes de dormir, conta pra Deus como foi o dia, do teu jeito.'],
    ['Lembra do que ele fez', 'Escreve um momento em que tu viu Deus te ajudando.'],
    ['Comunidade', 'Fala com alguém da igreja ou combina de ir no próximo encontro.'],
    ['Pausa com Deus', 'No meio do dia, para 3 minutos e ora pelo que tá te preocupando.'],
    ['Compartilha', 'Conta pra um amigo algo que tu aprendeu na leitura.']
  ],
  mente: [
    ['Água e respiro', 'Bebe um copo de água e respira fundo 5 vezes antes de começar o dia.'],
    ['10 sem tela', 'Fica 10 minutos sem tela nenhuma, só pensando ou caminhando.'],
    ['Ordem em 5', 'Arruma por 5 minutos uma coisa bagunçada: mesa, mochila ou galeria.'],
    ['Leitura curta', 'Lê 5 páginas de um livro ou um texto que te ensine algo.'],
    ['Três prioridades', 'Confere as prioridades do dia e risca a que já fez.'],
    ['Uma coisa adiada', 'Resolve algo de menos de 5 minutos que tu vem empurrando.'],
    ['Sem feed na refeição', 'Faz uma refeição inteira sem celular.'],
    ['Nota do dia', 'Escreve 2 linhas: o que foi bem e o que dá pra melhorar.'],
    ['Primeira hora leve', 'Passa os primeiros 20 minutos do dia sem rede social.'],
    ['Uma conversa', 'Conversa 10 minutos com alguém olhando pra pessoa, sem celular.'],
    ['Mochila de amanhã', 'Deixa pronto o que tu vai usar amanhã de manhã.'],
    ['Aprende uma', 'Aprende uma coisa nova e anota em uma frase.'],
    ['Alonga a cabeça', 'Faz uma pausa de 5 minutos entre duas tarefas, sem tela.'],
    ['Fecha o dia', 'Larga o celular 20 minutos antes de dormir.']
  ],
  dinheiro: [
    ['Gastos de hoje', 'Anota o que tu gastou hoje. Se não gastou nada, anota zero.'],
    ['Olha o saldo', 'Confere quanto tu tem agora e compara com o que achava que tinha.'],
    ['Antes de comprar', 'Na próxima vontade de comprar, escreve se é precisa ou só quer.'],
    ['Uma ideia de renda', 'Anota uma ideia de como ganhar um dinheiro com algo que tu sabe.'],
    ['Cuida do que tem', 'Organiza ou conserta uma coisa tua pra não precisar comprar outra.'],
    ['Estudo de 10', 'Estuda 10 minutos sobre dinheiro ou sobre a tua profissão.'],
    ['Limpa as ofertas', 'Sai de 1 lista de promoção ou deixa de seguir 1 perfil que te faz gastar.'],
    ['Lembra a meta', 'Escreve tua meta de dinheiro num lugar que tu vê todo dia.'],
    ['Venda parada', 'Separa algo que tu não usa e pensa se dá pra vender ou doar (se for menor, combina com teu responsável).'],
    ['Leva de casa', 'Leva água ou lanche de casa em vez de comprar na rua.'],
    ['Semana que vem', 'Anota um gasto que vem por aí e como tu vai pagar.'],
    ['Melhora o trabalho', 'Treina por 15 minutos uma habilidade que pode virar renda.'],
    ['Contato útil', 'Manda uma mensagem pra alguém que pode te ensinar ou te indicar.'],
    ['Revisa o dia', 'Olha o gasto de hoje e escolhe 1 que dava pra evitar amanhã.']
  ],
  corpo: [
    ['Água no dia', 'Deixa uma garrafa por perto e toma água ao longo do dia.'],
    ['Alonga rápido', 'Alonga 3 minutos ao levantar ou antes de dormir.'],
    ['Fruta do dia', 'Come uma fruta hoje.'],
    ['Levanta e anda', 'Depois de um tempo sentado, caminha 5 minutos.'],
    ['Postura', 'Ajusta a altura da tela e senta direito no teu próximo estudo ou trabalho.'],
    ['Luz e ar', 'Fica 5 minutos ao ar livre.'],
    ['Devagar na mesa', 'Faz uma refeição mastigando com calma.'],
    ['Sono anotado', 'Anota que horas tu dormiu e acordou.'],
    ['Escada', 'Quando der, vai de escada ou a pé.'],
    ['Respira', 'Faz 2 minutos de respiração lenta quando o dia apertar.'],
    ['Mais um verde', 'Coloca um vegetal no almoço ou na janta.'],
    ['Olhos descansam', 'Descansa os olhos da tela por 2 minutos, olhando longe.'],
    ['Roupa pronta', 'Deixa separada a roupa de se mexer amanhã.'],
    ['Como tá o corpo', 'Para 1 minuto e anota tua energia de 1 a 5.']
  ]
};
function areaDe(k) { return String(k).replace(/2$/, ''); }
function tarefasDe(areas) { return areas.length === 1 ? [areas[0], areas[0] + '2'] : areas.slice(); }
var missaoBase = missaoDoDia;
missaoDoDia = function (k, dia) {
  var m = missaoBase(areaDe(k), dia);
  if (m.tipo !== 'missao' || k === areaDe(k)) return m;
  var x = SEGUNDAS[areaDe(k)][indiceMissao(dia) % 14];
  return { titulo: x[0], texto: x[1], tipo: 'missao' };
};
