/* Conteúdo inicial da plataforma Nexora. Tudo aqui pode ser editado depois pela interface. */

type Item = [title: string, content: string];
type Sections = Partial<Record<
  | "dificuldades"
  | "oportunidades"
  | "servicos"
  | "abordagem"
  | "primeiro_contato"
  | "reuniao"
  | "argumentos"
  | "perguntas"
  | "objecoes"
  | "fechamento"
  | "followup",
  Item[]
>>;

export const SERVICE_CATEGORIES: {
  slug: string;
  name: string;
  icon: string;
  color: string;
  services: [string, string][];
}[] = [
  {
    slug: "desenvolvimento",
    name: "Desenvolvimento",
    icon: "Code2",
    color: "#14b84a",
    services: [
      ["Site profissional", "Site institucional rápido, responsivo e otimizado para buscas."],
      ["Landing page", "Página de conversão focada em uma oferta ou campanha."],
      ["E-commerce", "Loja virtual com catálogo, carrinho, pagamentos e frete."],
      ["Sistema web", "Sistema sob medida para processos internos do cliente."],
      ["Aplicativo", "Aplicativo mobile ou PWA com experiência nativa."],
      ["Micro-SaaS", "Produto digital por assinatura com escopo enxuto."],
    ],
  },
  {
    slug: "inteligencia-artificial",
    name: "Inteligência Artificial",
    icon: "BrainCircuit",
    color: "#338ced",
    services: [
      ["Agente de IA", "Agente autônomo que executa tarefas e consulta sistemas do cliente."],
      ["Chatbot inteligente", "Chat com IA treinado no conteúdo e nas regras do negócio."],
      ["Atendimento automatizado", "Atendimento 24h com triagem, respostas e transbordo humano."],
      ["Assistente virtual", "Assistente interno para equipe: busca, resumos e rotinas."],
      ["Integração com IA", "IA conectada a sistemas existentes (CRM, ERP, planilhas)."],
    ],
  },
  {
    slug: "automacao",
    name: "Automação",
    icon: "Zap",
    color: "#e76624",
    services: [
      ["Automação comercial", "Funil automatizado: captação, qualificação e follow-up."],
      ["Automação de atendimento", "Fluxos de WhatsApp e e-mail com respostas e agendamentos."],
      ["Integração entre plataformas", "Conexão entre ferramentas para eliminar retrabalho manual."],
      ["Fluxo operacional", "Automação de rotinas internas, relatórios e aprovações."],
    ],
  },
  {
    slug: "estrategia",
    name: "Estratégia",
    icon: "Compass",
    color: "#9887ef",
    services: [
      ["Consultoria digital", "Diagnóstico e plano de digitalização do negócio."],
      ["Estruturação comercial", "Processo de vendas, funil, scripts e indicadores."],
      ["Estratégia de aquisição", "Canais e campanhas para atrair clientes de forma previsível."],
      ["Otimização de processos", "Mapeamento e redesenho de processos com tecnologia."],
    ],
  },
];

export const SEGMENTS: {
  slug: string;
  name: string;
  icon: string;
  tagline: string;
  marketSize: string;
  overview: string;
  sections: Sections;
}[] = [
  {
    slug: "restaurantes",
    name: "Restaurantes e Alimentação",
    icon: "UtensilsCrossed",
    tagline: "Pedidos, cardápio digital e atendimento sem gargalo.",
    marketSize: "Mais de 1 milhão de estabelecimentos de alimentação no Brasil",
    overview:
      "Restaurantes, lanchonetes, pizzarias, cafeterias e dark kitchens operam com margens apertadas e alta dependência de aplicativos de entrega que cobram comissões elevadas. O dono costuma estar na operação o dia todo, responde pedidos pelo WhatsApp manualmente e não tem dados sobre recorrência de clientes. A digitalização aqui é vendida como redução de custo por pedido, mais pedidos diretos e menos erros no atendimento.",
    sections: {
      dificuldades: [
        ["Dependência de aplicativos de entrega", "Comissões de 12% a 27% por pedido corroem a margem, e o cliente pertence à plataforma, não ao restaurante."],
        ["WhatsApp sobrecarregado no horário de pico", "Pedidos se perdem, o tempo de resposta cresce e clientes desistem antes de concluir a compra."],
        ["Cardápio desatualizado", "PDFs e fotos antigas geram dúvidas, pedidos de itens indisponíveis e retrabalho."],
        ["Nenhum dado sobre clientes", "Sem histórico de pedidos, não há como fazer campanhas de recompra ou fidelidade."],
      ],
      oportunidades: [
        ["Canal de pedidos próprio", "Site com cardápio digital e pedido direto, sem comissão por venda."],
        ["Atendimento automatizado no WhatsApp", "Bot que envia cardápio, recebe pedido estruturado e confirma endereço e pagamento."],
        ["Base de clientes e recompra", "Cadastro automático a cada pedido para campanhas de cupom e dias de baixo movimento."],
        ["Presença no Google", "Site otimizado para buscas locais como 'pizzaria perto de mim'."],
      ],
      servicos: [
        ["Site profissional com cardápio digital", "Vitrine própria, rápida no celular, com link direto para pedido."],
        ["Atendimento automatizado", "Recebe pedidos no WhatsApp 24h e libera a equipe da cozinha."],
        ["Automação comercial", "Campanhas automáticas de recompra para clientes inativos há 15 ou 30 dias."],
        ["Chatbot inteligente", "Responde dúvidas sobre horários, taxas, ingredientes e alergênicos."],
      ],
      abordagem: [
        ["Comece pela comissão", "Pergunte quanto o restaurante paga por mês aos aplicativos. O número costuma assustar e abre espaço para a conversa."],
        ["Faça um pedido antes de abordar", "Peça pelo WhatsApp e cronometre o atendimento. Use a experiência real como ponto de partida."],
        ["Aborde fora do horário de pico", "Entre 15h e 17h o dono tem tempo para conversar. Nunca durante almoço ou jantar."],
      ],
      primeiro_contato: [
        ["Roteiro presencial", "\"Oi, tudo bem? Sou da Nexora, a gente ajuda restaurantes daqui da região a receber pedidos direto, sem pagar comissão de aplicativo. Fiz um pedido com vocês semana passada e adorei — posso te mostrar em 3 minutos como funcionaria aqui?\""],
        ["Roteiro WhatsApp", "\"Olá, {{nome}}! Aqui é {{colaborador}}, da Nexora. Vi que o {{empresa}} recebe muitos pedidos pelo WhatsApp e pelos apps. Ajudamos restaurantes a ter um canal de pedidos próprio, sem comissão, com atendimento automático. Posso te mandar um exemplo de como ficaria?\""],
      ],
      reuniao: [
        ["Estrutura de reunião (20 min)", "1) Abertura: agradeça e confirme o tempo disponível. 2) Diagnóstico: volume de pedidos, % via apps, ticket médio, como funciona o pico. 3) Cálculo: mostre a comissão mensal paga hoje. 4) Demonstração: cardápio digital + fluxo de pedido no WhatsApp. 5) Proposta: implantação em etapas, começando pelo canal próprio. 6) Próximo passo: data para enviar a proposta formal."],
      ],
      argumentos: [
        ["O pedido direto é mais lucrativo", "Cada pedido que migra do app para o canal próprio devolve a comissão inteira para o caixa do restaurante."],
        ["O cliente passa a ser seu", "Com o canal próprio, o restaurante sabe quem compra, com que frequência e pode chamar de volta."],
        ["Menos erro, mais velocidade", "Pedido estruturado chega pronto para a cozinha: sem áudio confuso, sem endereço errado."],
        ["Investimento que se paga em semanas", "Mostre o ponto de equilíbrio: quantos pedidos diretos por mês pagam a solução."],
      ],
      perguntas: [
        ["Volume", "Quantos pedidos vocês fazem por dia? Quanto disso vem de aplicativos?"],
        ["Comissão", "Quanto vocês pagam por mês em comissões e taxas de plataforma?"],
        ["Pico", "O que acontece com o WhatsApp no horário de pico?"],
        ["Recompra", "Vocês conseguem falar com quem já comprou para oferecer uma promoção?"],
        ["Equipe", "Quem responde as mensagens hoje? Essa pessoa também atende no balcão?"],
        ["Meta", "Se pudesse mudar uma coisa no delivery amanhã, o que seria?"],
      ],
      objecoes: [
        ["\"Meus clientes já estão acostumados com o app\"", "Ótimo — o app continua. A ideia é criar um segundo canal e incentivar a migração com um cupom no pedido direto. Mesmo 20% de migração já muda o resultado."],
        ["\"Não tenho tempo para cuidar disso\"", "Justamente por isso a solução é automatizada. A Nexora implanta e o atendimento roda sozinho; vocês só recebem o pedido pronto."],
        ["\"Está caro\"", "Vamos comparar com o que vocês pagam de comissão em um mês. Na maioria dos casos o investimento equivale a poucas semanas de taxa de aplicativo."],
        ["\"Já tenho um cardápio em PDF\"", "O PDF não recebe pedido, não atualiza preço sozinho e não gera dados. O cardápio digital faz as três coisas."],
      ],
      fechamento: [
        ["Fechamento por etapas", "Proponha começar pelo cardápio digital com pedido via WhatsApp e expandir para automação depois dos primeiros resultados."],
        ["Prazo com data concreta", "\"Se aprovarmos hoje, o canal fica pronto antes do próximo fim de semana de movimento.\""],
        ["Prova social local", "Cite resultados de outros estabelecimentos do mesmo bairro ou cidade (com autorização)."],
      ],
      followup: [
        ["24 horas depois", "Envie um resumo da conversa com o cálculo de comissão mensal e o link do exemplo."],
        ["3 dias depois", "Mande um vídeo curto mostrando o fluxo de pedido funcionando com a identidade do restaurante."],
        ["7 dias depois", "Pergunte se surgiu alguma dúvida e ofereça uma condição para começar no início do mês."],
      ],
    },
  },
  {
    slug: "clinicas",
    name: "Clínicas e Consultórios",
    icon: "Stethoscope",
    tagline: "Agenda cheia, menos faltas e atendimento ágil.",
    marketSize: "Clínicas médicas, odontológicas e de estética em todo o país",
    overview:
      "Clínicas médicas, odontológicas e de estética dependem da agenda cheia. Os maiores vilões são as faltas sem aviso, a recepção sobrecarregada com ligações e mensagens, e a dificuldade de captar novos pacientes fora do boca a boca. Em estética, o Instagram é a vitrine; em odontologia e medicina, a confiança e a facilidade de agendar decidem a escolha. Respeite as regras dos conselhos profissionais (CFM, CFO) na comunicação.",
    sections: {
      dificuldades: [
        ["Faltas e cancelamentos de última hora", "Taxas de não comparecimento de 15% a 30% geram horários ociosos e perda direta de faturamento."],
        ["Recepção sobrecarregada", "A mesma pessoa atende presencialmente, telefone e WhatsApp, e mensagens ficam sem resposta."],
        ["Agendamento só em horário comercial", "Pacientes que procuram à noite ou no fim de semana acabam marcando com a concorrência."],
        ["Captação dependente de indicação", "Sem site e presença digital estruturada, a clínica não aparece para quem pesquisa no Google."],
      ],
      oportunidades: [
        ["Agendamento online 24h", "Paciente escolhe o horário sozinho pelo site ou WhatsApp, integrado à agenda da clínica."],
        ["Confirmação e lembrete automáticos", "Mensagens 48h e 24h antes reduzem faltas e liberam horários para encaixe."],
        ["Site com especialidades e profissionais", "Página para cada tratamento, otimizada para buscas locais."],
        ["Reativação de pacientes", "Lembretes de retorno, revisões e manutenções periódicas."],
      ],
      servicos: [
        ["Site profissional", "Apresenta especialidades, equipe e estrutura, transmitindo confiança."],
        ["Atendimento automatizado", "Triagem, dúvidas frequentes e agendamento pelo WhatsApp."],
        ["Automação de atendimento", "Confirmações, lembretes e pesquisa de satisfação automáticos."],
        ["Sistema web", "Agenda, prontuário simplificado e controle de retornos sob medida."],
      ],
      abordagem: [
        ["Fale a língua da agenda", "Pergunte quantos horários ficam vazios por semana. Cada horário vazio tem um valor em reais."],
        ["Teste o atendimento", "Envie uma mensagem perguntando sobre um procedimento e meça o tempo de resposta."],
        ["Aborde o gestor, não a recepção", "A recepção sente a dor, mas quem decide é o sócio ou o gestor administrativo."],
      ],
      primeiro_contato: [
        ["Roteiro WhatsApp", "\"Olá, {{nome}}! Sou {{colaborador}}, da Nexora. Trabalhamos com clínicas para reduzir faltas e liberar a recepção, com agendamento e confirmação automáticos pelo WhatsApp. Posso te mostrar em 10 minutos como funcionaria na {{empresa}}?\""],
        ["Roteiro telefone", "\"Bom dia! Falo com o responsável pela gestão da clínica? Meu nome é {{colaborador}}, da Nexora. Ajudamos clínicas a diminuir faltas com lembretes automáticos. Hoje vocês confirmam as consultas manualmente?\""],
      ],
      reuniao: [
        ["Estrutura de reunião (25 min)", "1) Entenda a operação: número de profissionais, consultas/dia, canais de agendamento. 2) Quantifique faltas e horários vagos. 3) Mapeie o caminho do paciente do primeiro contato à consulta. 4) Demonstre agendamento + lembrete automático. 5) Mostre o ganho estimado com redução de faltas. 6) Defina implantação piloto com um profissional."],
      ],
      argumentos: [
        ["Cada falta evitada é faturamento recuperado", "Reduzir faltas pela metade costuma pagar a automação no primeiro mês."],
        ["Recepção focada no paciente presente", "Com o WhatsApp automatizado, a equipe dá atenção a quem está na clínica."],
        ["A clínica aberta 24h para agendamento", "Pacientes marcam quando lembram, mesmo à noite."],
        ["Imagem profissional", "Site moderno e atendimento ágil reforçam a percepção de qualidade."],
      ],
      perguntas: [
        ["Agenda", "Quantas consultas vocês realizam por semana? Quantas faltas acontecem?"],
        ["Confirmação", "Como vocês confirmam as consultas hoje? Quem faz isso?"],
        ["Canais", "Por onde chegam os novos pacientes: indicação, Google, Instagram, convênio?"],
        ["Horário", "Vocês recebem mensagens fora do horário de atendimento?"],
        ["Retorno", "Existe controle de retornos e revisões periódicas?"],
        ["Sistema", "Usam algum software de agenda? Ele tem integração?"],
      ],
      objecoes: [
        ["\"Meus pacientes preferem falar com uma pessoa\"", "A automação cuida do repetitivo — confirmar, lembrar, informar horário. Sempre que o paciente quiser, a conversa passa para a recepção."],
        ["\"Já uso um sistema de agenda\"", "Ótimo, a Nexora integra ao sistema atual quando possível. O ganho está no WhatsApp automatizado, que a maioria dos sistemas não resolve."],
        ["\"Tenho receio com dados dos pacientes\"", "Trabalhamos com coleta mínima de dados, acesso restrito e boas práticas da LGPD. Informações clínicas não trafegam pelo bot."],
        ["\"Agora não é o momento\"", "Entendo. Quantas faltas vocês terão até o momento ideal? Podemos começar com um piloto de um profissional, sem impacto na rotina."],
      ],
      fechamento: [
        ["Piloto com um profissional", "Implante para um profissional por 30 dias, meça a redução de faltas e expanda."],
        ["Calcule o retorno junto", "Preencha com o gestor: consultas/semana × faltas × valor médio. O número fecha a venda."],
        ["Início no começo do mês", "Facilita a medição comparativa com o mês anterior."],
      ],
      followup: [
        ["Mesmo dia", "Envie o cálculo de faltas e o valor recuperável discutido na reunião."],
        ["2 dias depois", "Compartilhe um exemplo de mensagem de confirmação com o nome da clínica."],
        ["1 semana depois", "Pergunte como foi a semana de faltas e ofereça iniciar o piloto."],
      ],
    },
  },
  {
    slug: "saloes-barbearias",
    name: "Salões e Barbearias",
    icon: "Scissors",
    tagline: "Agenda automática, fidelização e portfólio que vende.",
    marketSize: "Um dos segmentos de serviços que mais cresce no Brasil",
    overview:
      "Salões de beleza, barbearias, esmalterias e estúdios vivem de agenda e recorrência. O profissional geralmente agenda pelo próprio celular entre um atendimento e outro, perde mensagens e esquece de chamar clientes que sumiram. O Instagram é a vitrine principal, mas raramente converte em agendamento direto. A venda aqui é sobre tempo livre para o profissional e clientes voltando com mais frequência.",
    sections: {
      dificuldades: [
        ["Agendamento interrompe o atendimento", "O profissional para o corte ou a escova para responder mensagens."],
        ["Clientes que somem", "Sem lembrete de retorno, o cliente que cortava a cada 20 dias passa a ir a cada 40 — ou vai para outro lugar."],
        ["Horários vagos sem divulgação", "Encaixes e cancelamentos não são oferecidos a ninguém."],
        ["Instagram que não converte", "Muitas curtidas, poucos agendamentos: falta um caminho simples do post até a agenda."],
      ],
      oportunidades: [
        ["Agenda online integrada ao Instagram", "Link na bio e botão de agendar que funciona 24h."],
        ["Lembretes de retorno automáticos", "Mensagem no tempo ideal para cada serviço (corte, coloração, manutenção)."],
        ["Programa de fidelidade digital", "Pontos ou cashback que incentivam a recorrência."],
        ["Portfólio profissional", "Site com trabalhos, equipe, preços e avaliações."],
      ],
      servicos: [
        ["Site profissional com portfólio", "Vitrine dos trabalhos com botão de agendamento."],
        ["Automação de atendimento", "Agendamento, confirmação e lembrete pelo WhatsApp."],
        ["Automação comercial", "Campanhas de retorno e preenchimento de horários vagos."],
        ["Aplicativo", "App de fidelidade com agenda e pontos para redes com várias unidades."],
      ],
      abordagem: [
        ["Agende um serviço", "A melhor pesquisa é ser cliente. Observe como o agendamento funciona."],
        ["Fale de recorrência", "Pergunte quantos clientes fixos o salão tem e quantos sumiram nos últimos meses."],
        ["Use o Instagram do salão", "Elogie trabalhos específicos do perfil antes de apresentar a solução."],
      ],
      primeiro_contato: [
        ["Roteiro Instagram (DM)", "\"Oi! Que trabalho incrível nesse último post 👏 Sou {{colaborador}}, da Nexora. Ajudamos salões a transformar seguidores em agendamentos com agenda online e lembretes automáticos. Posso te mostrar como ficaria para o {{empresa}}?\""],
        ["Roteiro presencial", "\"Oi, tudo bem? Sou da Nexora. Vi que vocês agendam tudo pelo WhatsApp — quantas vezes por dia vocês param um atendimento para responder? A gente automatiza isso. Posso deixar um exemplo com você?\""],
      ],
      reuniao: [
        ["Estrutura de reunião (15 min)", "1) Quantos profissionais e atendimentos por dia. 2) Como é feito o agendamento hoje. 3) Quantos clientes fixos e frequência ideal de retorno. 4) Demonstração da agenda online + lembrete. 5) Simulação: clientes reativados × ticket médio. 6) Proposta com início imediato."],
      ],
      argumentos: [
        ["Mais tempo com a tesoura, menos no celular", "A agenda funciona sozinha enquanto o profissional atende."],
        ["Cliente que volta antes gasta mais no ano", "Reduzir o intervalo de retorno em uma semana aumenta o faturamento sem novos clientes."],
        ["Horário vago vira receita", "Encaixes divulgados automaticamente para a lista de clientes."],
        ["Profissionalismo que justifica o preço", "Portfólio e agendamento online elevam a percepção de valor."],
      ],
      perguntas: [
        ["Equipe", "Quantos profissionais atendem e como dividem a agenda?"],
        ["Agendamento", "Quem responde as mensagens? Durante o atendimento?"],
        ["Recorrência", "Com que frequência um cliente fixo volta? Vocês lembram ele de voltar?"],
        ["Faltas", "Acontecem faltas? Como vocês lidam com elas?"],
        ["Instagram", "Quantos agendamentos por semana vêm do Instagram?"],
        ["Ticket", "Qual o ticket médio por atendimento?"],
      ],
      objecoes: [
        ["\"Já uso um app de agenda gratuito\"", "Ótimo começo. O que diferencia é a automação de retorno e a integração com WhatsApp e Instagram, que trazem o cliente de volta sem você lembrar."],
        ["\"Meus clientes são antigos, não usam isso\"", "Eles continuam podendo marcar pelo WhatsApp — a diferença é que o atendimento automático responde e organiza tudo."],
        ["\"É muito pequeno para isso\"", "Justamente: quem trabalha sozinho é quem mais perde tempo respondendo mensagens. A solução é dimensionada para o tamanho do negócio."],
        ["\"Vou pensar\"", "Claro. Posso deixar a agenda configurada em teste por uma semana para você sentir na prática?"],
      ],
      fechamento: [
        ["Teste guiado", "Configure uma prévia com os serviços reais do salão e mostre no celular do dono."],
        ["Pacote de lançamento", "Inclua uma campanha de reativação para clientes inativos já no primeiro mês."],
        ["Fechamento pela dor", "\"Quantos clientes você acha que deixaram de voltar este mês porque ninguém lembrou eles?\""],
      ],
      followup: [
        ["No dia seguinte", "Mande o link da prévia com a identidade do salão."],
        ["4 dias depois", "Envie um exemplo de mensagem de retorno personalizada."],
        ["10 dias depois", "Ofereça montar a lista de clientes inativos como bônus de início."],
      ],
    },
  },
  {
    slug: "academias",
    name: "Academias e Personal Trainers",
    icon: "Dumbbell",
    tagline: "Captação de alunos, retenção e treinos digitais.",
    marketSize: "O Brasil é o 2º maior mercado de academias do mundo",
    overview:
      "Academias, estúdios funcionais, boxes e personal trainers enfrentam alta rotatividade: muitos alunos cancelam nos primeiros três meses. A captação é sazonal (janeiro, pré-verão) e a matrícula ainda é presencial e burocrática em muitos lugares. Personal trainers querem escalar atendimento com treinos online. A venda aqui é retenção e captação previsível.",
    sections: {
      dificuldades: [
        ["Alta evasão nos primeiros meses", "Alunos desistem sem que a academia perceba a queda de frequência a tempo."],
        ["Captação sazonal", "Picos em janeiro e no pré-verão, e meses fracos no restante do ano."],
        ["Matrícula burocrática", "Visita obrigatória, papelada e pagamento presencial atrasam a conversão."],
        ["Personal limitado pela agenda", "O personal só ganha quando está presente; não escala."],
      ],
      oportunidades: [
        ["Matrícula online", "Plano, contrato e pagamento recorrente direto pelo site."],
        ["Alertas de evasão", "Automação que detecta queda de frequência e aciona contato."],
        ["App ou plataforma de treinos", "Treinos, evolução e comunidade para personal e estúdios."],
        ["Funil de aula experimental", "Captação contínua com agendamento de aula grátis."],
      ],
      servicos: [
        ["Landing page", "Página de captação para aula experimental e campanhas sazonais."],
        ["Aplicativo", "App de treinos e acompanhamento para alunos."],
        ["Automação comercial", "Matrícula, cobrança recorrente e régua de retenção."],
        ["Micro-SaaS", "Plataforma de treinos por assinatura para personal trainers."],
      ],
      abordagem: [
        ["Fale de retenção primeiro", "Pergunte quantos alunos entraram e quantos saíram nos últimos 3 meses."],
        ["Personal: fale de escala", "Mostre como atender mais alunos com treinos online sem aumentar horas."],
        ["Aproveite a sazonalidade", "Aborde 45 dias antes de janeiro e do pré-verão com campanha pronta."],
      ],
      primeiro_contato: [
        ["Roteiro WhatsApp (academia)", "\"Olá, {{nome}}! Sou {{colaborador}}, da Nexora. Ajudamos academias a reduzir cancelamentos com alertas automáticos e a captar alunos o ano todo com matrícula online. Posso te mostrar um exemplo para a {{empresa}}?\""],
        ["Roteiro Instagram (personal)", "\"Oi, {{nome}}! Acompanho seus conteúdos e são muito bons. Sou da Nexora e criamos plataformas de treino online para personal trainers venderem consultoria por assinatura. Topa ver como ficaria com a sua marca?\""],
      ],
      reuniao: [
        ["Estrutura de reunião (20 min)", "1) Número de alunos ativos, entradas e saídas mensais. 2) Como funciona matrícula e cobrança. 3) Ações atuais de retenção. 4) Demonstração: matrícula online + alerta de evasão. 5) Simulação de alunos retidos × mensalidade. 6) Proposta e cronograma alinhado à próxima temporada."],
      ],
      argumentos: [
        ["Reter é mais barato que captar", "Cada aluno retido por mais 3 meses vale mais do que uma campanha de captação."],
        ["Venda enquanto dorme", "Matrícula online converte quem pesquisa à noite, sem depender da recepção."],
        ["Receita previsível", "Cobrança recorrente reduz inadimplência e esquecimento de pagamento."],
        ["Escala para o personal", "Um treino bem estruturado atende dezenas de alunos online ao mesmo tempo."],
      ],
      perguntas: [
        ["Base", "Quantos alunos ativos vocês têm hoje?"],
        ["Evasão", "Quantos cancelam por mês? Vocês sabem o motivo?"],
        ["Frequência", "Vocês acompanham a frequência de cada aluno?"],
        ["Matrícula", "É possível se matricular sem ir até a academia?"],
        ["Cobrança", "Como é feita a cobrança? Qual a inadimplência?"],
        ["Captação", "Quais meses são mais fracos em novas matrículas?"],
      ],
      objecoes: [
        ["\"Já tenho sistema de catraca/gestão\"", "Perfeito, ele gera os dados de frequência. A Nexora usa esses dados para automatizar o contato com alunos em risco."],
        ["\"Aluno prefere conhecer antes\"", "A landing page agenda a aula experimental; a matrícula online fica disponível para quem já decidiu."],
        ["\"Meus alunos não usariam app\"", "Começamos pelo que eles já usam: WhatsApp. O app é uma etapa posterior, se fizer sentido."],
        ["\"Já tentei marketing e não funcionou\"", "Aqui o foco é processo: captação + matrícula + retenção conectados, com métricas acompanhadas."],
      ],
      fechamento: [
        ["Campanha sazonal pronta", "Feche com a data da próxima temporada como prazo natural."],
        ["Comece pela retenção", "Implante primeiro o alerta de evasão: resultado rápido e mensurável."],
        ["Meta compartilhada", "Defina com o cliente a meta de alunos retidos nos primeiros 90 dias."],
      ],
      followup: [
        ["Dia seguinte", "Envie a simulação de retenção com os números da academia."],
        ["5 dias depois", "Mostre o calendário de campanha para a próxima temporada."],
        ["2 semanas depois", "Pergunte quantos alunos saíram no período e retome a proposta."],
      ],
    },
  },
  {
    slug: "imobiliarias",
    name: "Imobiliárias e Corretores",
    icon: "Building2",
    tagline: "Leads qualificados e atendimento imediato.",
    marketSize: "Milhares de imobiliárias e corretores autônomos ativos",
    overview:
      "Imobiliárias e corretores competem pela velocidade de resposta: o lead que pergunta sobre um imóvel costuma contatar várias imobiliárias ao mesmo tempo, e quem responde primeiro leva vantagem. Portais cobram caro, o catálogo próprio é desatualizado e os corretores perdem tempo com curiosos. A venda aqui é sobre responder em segundos, qualificar e organizar o funil.",
    sections: {
      dificuldades: [
        ["Demora na resposta ao lead", "Leads esfriam em minutos; à noite e no fim de semana ficam sem resposta."],
        ["Curiosos consomem o tempo dos corretores", "Visitas e conversas com quem não tem perfil ou crédito."],
        ["Catálogo espalhado", "Imóveis em portais, planilhas e grupos, sem site próprio atualizado."],
        ["Funil desorganizado", "Sem CRM, follow-ups se perdem e oportunidades somem."],
      ],
      oportunidades: [
        ["Site imobiliário com busca", "Catálogo próprio com filtros, fotos e captura de leads."],
        ["Atendimento automático com qualificação", "Bot que responde na hora e qualifica orçamento, região e prazo."],
        ["Distribuição automática de leads", "Leads encaminhados ao corretor certo, com histórico."],
        ["Follow-up automatizado", "Novos imóveis compatíveis enviados automaticamente ao lead."],
      ],
      servicos: [
        ["Site profissional imobiliário", "Catálogo com busca e páginas de imóveis otimizadas."],
        ["Agente de IA", "Responde sobre imóveis, qualifica e agenda visitas."],
        ["Automação comercial", "Distribuição de leads, régua de follow-up e alertas."],
        ["Sistema web", "CRM imobiliário enxuto sob medida."],
      ],
      abordagem: [
        ["Teste a velocidade", "Peça informação sobre um imóvel anunciado e cronometre a resposta."],
        ["Fale de custo por lead", "Pergunte quanto investem em portais e quantos leads viram visita."],
        ["Corretor autônomo", "Foque em marca pessoal e atendimento automático, não em sistema complexo."],
      ],
      primeiro_contato: [
        ["Roteiro WhatsApp", "\"Olá, {{nome}}! Sou {{colaborador}}, da Nexora. Ajudamos imobiliárias a responder leads em segundos, 24h, já qualificando orçamento e região antes de passar ao corretor. Posso te mostrar como funcionaria na {{empresa}}?\""],
        ["Roteiro telefone", "\"Bom dia! Aqui é {{colaborador}}, da Nexora. Uma pergunta rápida: quanto tempo vocês levam hoje para responder um lead que chega à noite? Temos uma solução que responde na hora e qualifica o cliente.\""],
      ],
      reuniao: [
        ["Estrutura de reunião (30 min)", "1) Tamanho da equipe e volume de leads/mês por canal. 2) Tempo médio de resposta e taxa de visita. 3) Como os leads são distribuídos. 4) Demonstração: lead entra, bot qualifica, corretor recebe resumo. 5) Projeção de conversão com resposta imediata. 6) Proposta em fases: atendimento → site → CRM."],
      ],
      argumentos: [
        ["Quem responde primeiro, vende", "Responder em segundos aumenta drasticamente a chance de agendar visita."],
        ["Corretor focado em quem compra", "Qualificação automática filtra curiosos antes de chegar à equipe."],
        ["Independência dos portais", "Site próprio gera leads sem custo por contato."],
        ["Nenhum lead esquecido", "Follow-up automático mantém o cliente aquecido até o imóvel certo aparecer."],
      ],
      perguntas: [
        ["Volume", "Quantos leads vocês recebem por mês? De quais canais?"],
        ["Resposta", "Qual o tempo médio de resposta? E fora do horário?"],
        ["Conversão", "De cada 10 leads, quantos viram visita? E proposta?"],
        ["Distribuição", "Como vocês decidem qual corretor atende cada lead?"],
        ["Catálogo", "Quantos imóveis ativos? Onde eles estão cadastrados?"],
        ["Investimento", "Quanto investem por mês em portais e anúncios?"],
      ],
      objecoes: [
        ["\"O cliente quer falar com corretor\"", "E vai falar — com um corretor que já recebe o resumo do perfil. O bot só garante que ninguém fica esperando."],
        ["\"Os portais já trazem leads\"", "Os portais continuam. O que muda é a velocidade de resposta e a qualificação, que aumentam a conversão desses mesmos leads."],
        ["\"Já usamos um CRM\"", "Perfeito, podemos integrar a automação ao CRM atual quando houver API, em vez de substituí-lo."],
        ["\"Mercado está parado\"", "Em mercado lento, cada lead vale mais. Perder um por demora custa caro."],
      ],
      fechamento: [
        ["Projeto piloto em um canal", "Comece automatizando os leads de um portal ou campanha e compare a conversão."],
        ["Mostre o lead perdido", "Use o teste de velocidade feito antes da reunião como argumento final."],
        ["Escalonamento por fases", "Defina fase 1 com prazo curto e fases seguintes condicionadas a resultado."],
      ],
      followup: [
        ["Mesmo dia", "Envie o resumo com o tempo de resposta medido no teste."],
        ["3 dias depois", "Compartilhe um exemplo de conversa de qualificação com imóveis da imobiliária."],
        ["1 semana depois", "Pergunte quantos leads chegaram fora do horário e retome a proposta."],
      ],
    },
  },
  {
    slug: "varejo",
    name: "Comércio e Varejo",
    icon: "ShoppingBag",
    tagline: "Vender online, organizar estoque e atender melhor.",
    marketSize: "O varejo é o maior empregador do setor privado brasileiro",
    overview:
      "Lojas físicas de roupas, calçados, materiais, cosméticos, papelarias e mercados de bairro querem vender além do balcão, mas esbarram em catálogo desatualizado, estoque controlado no papel e atendimento manual no WhatsApp e Instagram. A venda aqui é sobre abrir um novo canal de receita com organização, sem aumentar a equipe.",
    sections: {
      dificuldades: [
        ["Vendas limitadas ao horário da loja", "Clientes procuram à noite e no fim de semana e não encontram como comprar."],
        ["Catálogo enviado foto a foto", "Atendimento lento, perguntas repetidas sobre preço e tamanho."],
        ["Estoque sem controle confiável", "Vende o que não tem, ou deixa de vender o que tem guardado."],
        ["Sem relacionamento pós-venda", "Clientes compram uma vez e não recebem novidades."],
      ],
      oportunidades: [
        ["Loja virtual integrada", "E-commerce com pagamento, frete e retirada na loja."],
        ["Catálogo digital no WhatsApp", "Link com produtos, preços e pedido estruturado."],
        ["Controle de estoque automatizado", "Estoque único para loja física e online."],
        ["Atendimento inteligente", "Respostas automáticas sobre preço, disponibilidade e prazos."],
      ],
      servicos: [
        ["E-commerce", "Loja virtual completa com a identidade da marca."],
        ["Sistema web", "Gestão de estoque e vendas integrada."],
        ["Chatbot inteligente", "Atendimento sobre produtos e pedidos no WhatsApp e Instagram."],
        ["Integração entre plataformas", "Conecta loja, estoque, pagamentos e marketplaces."],
      ],
      abordagem: [
        ["Mostre a venda perdida", "Pergunte quantas mensagens chegam fora do horário e o que acontece com elas."],
        ["Comece pelo catálogo", "Catálogo digital é a porta de entrada de menor risco para o lojista."],
        ["Visite a loja", "Observe estoque, movimento e como o atendimento acontece."],
      ],
      primeiro_contato: [
        ["Roteiro presencial", "\"Oi, tudo bem? Sou {{colaborador}}, da Nexora. A gente ajuda lojas como a sua a vender também pela internet, com catálogo digital e pedidos organizados pelo WhatsApp. Vocês já vendem online hoje?\""],
        ["Roteiro Instagram (DM)", "\"Olá! Adorei os produtos da {{empresa}}. Sou da Nexora e criamos lojas virtuais e catálogos digitais que transformam seguidores em compradores, 24h por dia. Posso te mostrar um exemplo?\""],
      ],
      reuniao: [
        ["Estrutura de reunião (20 min)", "1) Mix de produtos e volume de SKUs. 2) Canais atuais de venda e participação de cada um. 3) Como funciona estoque e atendimento online. 4) Demonstração: catálogo/loja + pedido + estoque. 5) Projeção de vendas no novo canal. 6) Proposta em etapas: catálogo → e-commerce → integrações."],
      ],
      argumentos: [
        ["A loja aberta 24 horas", "O site vende enquanto a loja física está fechada."],
        ["Menos tempo respondendo, mais tempo vendendo", "Catálogo e respostas automáticas eliminam perguntas repetitivas."],
        ["Estoque único, zero venda furada", "Integração evita vender o que não existe."],
        ["Cliente que volta", "Base de clientes para campanhas de lançamento e datas sazonais."],
      ],
      perguntas: [
        ["Produtos", "Quantos produtos diferentes vocês trabalham?"],
        ["Canais", "Que parte das vendas vem do WhatsApp e Instagram?"],
        ["Estoque", "Como vocês controlam o estoque hoje?"],
        ["Atendimento", "Quem responde as mensagens e quanto tempo isso toma?"],
        ["Entrega", "Vocês entregam? Como é calculado o frete?"],
        ["Datas", "Quais datas sazonais mais vendem?"],
      ],
      objecoes: [
        ["\"Já vendo no marketplace\"", "Marketplace é ótimo para alcance, mas cobra comissão e não deixa você ter relacionamento com o cliente. A loja própria complementa."],
        ["\"Não tenho tempo para cadastrar produtos\"", "A Nexora faz o cadastro inicial e deixa o processo de atualização simples."],
        ["\"Meu público compra na loja\"", "Muitos pesquisam online antes de ir à loja. O catálogo digital também traz gente para o balcão, com retirada na loja."],
        ["\"E-commerce é caro\"", "Começamos pelo catálogo digital, de investimento menor, e evoluímos conforme as vendas crescem."],
      ],
      fechamento: [
        ["Prazo sazonal", "Feche com a próxima data comemorativa como meta de lançamento."],
        ["Catálogo como primeira etapa", "Proposta de entrada rápida com evolução planejada."],
        ["Demonstração com produtos reais", "Monte uma prévia com 5 produtos da loja antes da reunião final."],
      ],
      followup: [
        ["Dia seguinte", "Envie a prévia do catálogo com produtos reais."],
        ["4 dias depois", "Compartilhe o calendário de datas sazonais e o prazo de implantação."],
        ["10 dias depois", "Pergunte como foram as vendas por mensagem e retome a proposta."],
      ],
    },
  },
  {
    slug: "oficinas",
    name: "Oficinas e Serviços Automotivos",
    icon: "Wrench",
    tagline: "Orçamentos rápidos, agenda organizada e confiança.",
    marketSize: "Oficinas mecânicas, funilarias, lava-rápidos e autocenters",
    overview:
      "Oficinas mecânicas, autoelétricas, funilarias, lava-rápidos e centros automotivos dependem de confiança e indicação. O dono está na oficina com as mãos ocupadas, orçamentos são passados por áudio ou papel, e o cliente não sabe em que etapa está o serviço do carro. A venda aqui é sobre organização, transparência e trazer o cliente de volta nas revisões.",
    sections: {
      dificuldades: [
        ["Orçamentos demorados e informais", "Orçamento em papel ou áudio gera dúvida, retrabalho e desconfiança."],
        ["Cliente ligando para saber do carro", "Interrupções constantes para informar o andamento do serviço."],
        ["Sem lembrete de revisão", "Clientes esquecem trocas de óleo e revisões periódicas e vão a outro lugar."],
        ["Pouca presença online", "Quem procura 'oficina perto de mim' não encontra a oficina."],
      ],
      oportunidades: [
        ["Orçamento digital padronizado", "Orçamento com itens, fotos e aprovação pelo WhatsApp."],
        ["Status do serviço automático", "Cliente recebe atualização a cada etapa."],
        ["Lembretes de manutenção", "Revisão, óleo e alinhamento lembrados no tempo certo."],
        ["Site e Google bem posicionados", "Captação local de novos clientes."],
      ],
      servicos: [
        ["Site profissional", "Serviços, localização e avaliações com botão de WhatsApp."],
        ["Automação de atendimento", "Orçamento, aprovação e status pelo WhatsApp."],
        ["Sistema web", "Ordens de serviço, histórico por veículo e agenda."],
        ["Automação comercial", "Régua de lembrete de manutenção e pós-venda."],
      ],
      abordagem: [
        ["Fale de confiança", "Orçamento transparente com fotos reduz a desconfiança do cliente e aumenta a aprovação."],
        ["Pergunte sobre revisões", "Quantos clientes voltam para a próxima revisão?"],
        ["Aborde no fim do expediente", "Evite horários de entrega e retirada de veículos."],
      ],
      primeiro_contato: [
        ["Roteiro presencial", "\"Boa tarde! Sou {{colaborador}}, da Nexora. Ajudamos oficinas a mandar orçamento com foto pelo WhatsApp e avisar o cliente automaticamente quando o carro está pronto. Quantas vezes por dia ligam aqui perguntando do carro?\""],
        ["Roteiro WhatsApp", "\"Olá, {{nome}}! Sou {{colaborador}}, da Nexora. Criamos sistemas simples para oficinas: orçamento digital, aviso automático de status e lembrete de revisão. Posso te mostrar um exemplo para a {{empresa}}?\""],
      ],
      reuniao: [
        ["Estrutura de reunião (20 min)", "1) Volume de carros por semana e tipos de serviço. 2) Como são feitos orçamento, aprovação e comunicação. 3) Taxa de retorno para revisões. 4) Demonstração: ordem de serviço + orçamento com foto + aviso de status. 5) Projeção de retornos com lembrete automático. 6) Proposta com implantação rápida."],
      ],
      argumentos: [
        ["Orçamento com foto é aprovado mais rápido", "Transparência elimina a desconfiança e acelera a decisão."],
        ["Menos ligações, mais produtividade", "Cliente informado automaticamente não interrompe o mecânico."],
        ["Revisão lembrada é revisão feita aqui", "Lembretes trazem o cliente de volta no momento certo."],
        ["Histórico por veículo", "Profissionalismo que diferencia a oficina da concorrência informal."],
      ],
      perguntas: [
        ["Volume", "Quantos carros vocês atendem por semana?"],
        ["Orçamento", "Como o orçamento chega ao cliente? Quanto tempo leva para aprovar?"],
        ["Comunicação", "Quantas ligações por dia são para saber do andamento?"],
        ["Retorno", "Vocês sabem quando cada cliente deve voltar para revisão?"],
        ["Captação", "Como os novos clientes encontram a oficina?"],
        ["Controle", "Vocês usam ordem de serviço? Em papel ou sistema?"],
      ],
      objecoes: [
        ["\"Meus clientes são de confiança, não precisa\"", "Justamente por isso: manter essa confiança com orçamento transparente e lembretes fortalece o relacionamento e traz indicações."],
        ["\"Não tenho tempo de mexer em sistema\"", "A ferramenta é feita para ser usada pelo celular em poucos toques; o resto é automático."],
        ["\"Mando áudio e resolve\"", "Áudio não deixa registro, não tem histórico e gera discussão. Orçamento digital protege a oficina."],
        ["\"Não sei se vale o investimento\"", "Calcule: quantas revisões a mais por mês pagam a solução? Normalmente poucas."],
      ],
      fechamento: [
        ["Comece pelo orçamento digital", "Ganho visível na primeira semana de uso."],
        ["Mostre o número de ligações", "Combine o argumento de produtividade com as respostas da reunião."],
        ["Implantação no fim de semana", "Evita impacto na rotina da oficina."],
      ],
      followup: [
        ["Dia seguinte", "Envie um exemplo de orçamento digital com o logo da oficina."],
        ["3 dias depois", "Compartilhe a mensagem automática de 'carro pronto' personalizada."],
        ["1 semana depois", "Pergunte quantas ligações de status receberam na semana e retome."],
      ],
    },
  },
];

export const TEMPLATES: { channel: string; title: string; content: string }[] = [
  {
    channel: "whatsapp",
    title: "Primeiro contato — direto ao ponto",
    content:
      "Olá, {{nome}}! Tudo bem? Aqui é {{colaborador}}, da Nexora.\n\nAjudamos empresas como a {{empresa}} a vender mais e atender melhor com sites, automações e inteligência artificial.\n\nPosso te mostrar em 10 minutos uma ideia que preparei para vocês?",
  },
  {
    channel: "whatsapp",
    title: "Primeiro contato — com observação personalizada",
    content:
      "Oi, {{nome}}! Sou {{colaborador}}, da Nexora.\n\nEstava conhecendo a {{empresa}} e percebi que [observação específica: ex. os pedidos são feitos só por mensagem]. Trabalhamos exatamente com isso e acredito que dá para ganhar bastante tempo aí.\n\nFaz sentido conversarmos rapidinho esta semana?",
  },
  {
    channel: "instagram",
    title: "DM — elogio + proposta de valor",
    content:
      "Oi! Adorei o trabalho de vocês no perfil 👏\n\nSou {{colaborador}}, da Nexora. A gente ajuda negócios como a {{empresa}} a transformar seguidores em clientes com site, agendamento e atendimento automático.\n\nPosso te mandar um exemplo de como ficaria para vocês?",
  },
  {
    channel: "presencial",
    title: "Abordagem presencial — abertura",
    content:
      "\"Oi, tudo bem? Meu nome é {{colaborador}}, sou da Nexora, uma empresa de tecnologia aqui da região. Não vou tomar seu tempo agora — só queria entender uma coisa: hoje, como os clientes de vocês fazem pedidos/agendamentos?\"\n\n[Escute com atenção, anote a dor principal]\n\n\"Entendi. A gente resolve exatamente isso. Posso voltar em um horário mais tranquilo para te mostrar em 10 minutos?\"",
  },
  {
    channel: "telefone",
    title: "Ligação — abertura com permissão",
    content:
      "\"Bom dia, {{nome}}? Aqui é {{colaborador}}, da Nexora. Te liguei porque trabalhamos com empresas do seu segmento ajudando a [benefício principal]. Você tem dois minutos agora ou prefere que eu ligue em outro horário?\"\n\n[Se sim]\n\"Uma pergunta rápida: hoje, qual a parte do atendimento que mais toma tempo da equipe?\"",
  },
  {
    channel: "proposta",
    title: "Envio de proposta",
    content:
      "Olá, {{nome}}! Conforme conversamos, segue a proposta da Nexora para a {{empresa}}.\n\nResumo:\n• Objetivo: [objetivo combinado]\n• Solução: [serviços]\n• Prazo de implantação: [prazo]\n• Investimento: [valor e condições]\n\nPreparei tudo para começarmos já na próxima semana. Posso te ligar amanhã para tirar qualquer dúvida?",
  },
  {
    channel: "followup",
    title: "Follow-up — 2 dias após a reunião",
    content:
      "Oi, {{nome}}! Passando para saber se conseguiu olhar a proposta que enviei.\n\nSeparei um exemplo de um projeto parecido que entregamos recentemente — posso te mandar?",
  },
  {
    channel: "followup",
    title: "Follow-up — com conteúdo de valor",
    content:
      "{{nome}}, lembrei de você! Vi este dado sobre [segmento]: [dado ou tendência relevante].\n\nTem tudo a ver com o que conversamos sobre a {{empresa}}. Quer retomar a conversa esta semana?",
  },
  {
    channel: "recuperacao",
    title: "Recuperação — cliente que não respondeu",
    content:
      "Oi, {{nome}}! Imagino que a rotina esteja corrida por aí.\n\nPara não ficar te enviando mensagens, me diga só uma opção:\n1️⃣ Ainda tenho interesse, me chama na semana que vem\n2️⃣ Agora não é o momento\n3️⃣ Prefiro falar com outra pessoa da equipe\n\nSem problema nenhum com qualquer resposta 🙂",
  },
  {
    channel: "recuperacao",
    title: "Recuperação — última tentativa",
    content:
      "{{nome}}, esta é minha última mensagem para não incomodar.\n\nSe em algum momento a {{empresa}} quiser [benefício principal], é só me chamar aqui. Fico à disposição!\n\n{{colaborador}} · Nexora",
  },
  {
    channel: "fechamento",
    title: "Fechamento — confirmação e próximos passos",
    content:
      "Perfeito, {{nome}}! Que bom ter a {{empresa}} com a Nexora 🚀\n\nPróximos passos:\n1. Envio do contrato hoje\n2. Reunião de kickoff em [data]\n3. Primeira entrega prevista para [data]\n\nQualquer dúvida, estou por aqui.",
  },
  {
    channel: "fechamento",
    title: "Fechamento — condição com prazo",
    content:
      "{{nome}}, consegui reservar a condição que conversamos até [data], com início da implantação em [data].\n\nPosso confirmar para garantir a agenda da equipe?",
  },
];
