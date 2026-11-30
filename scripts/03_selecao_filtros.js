// 03_selecao_filtros.js - responsável: marcela
// itens da checklist: 2 FIND, 3 SIZE, 7 GTE, 10 COUNTDOCUMENTS, 13 EXISTS, 14 SORT, 15 LIMIT, 18 PRETTY, 19 ALL, 29 FINDONE
// seleção, projeção e filtros com find

db = db.getSiblingDB("consultoria_financeira");

// Consulta 5.1.1 - Item: 2 FIND
// Pergunta: quais clientes têm perfil de risco moderado?
printjson(
    db.clientes.find({perfil_risco: "moderado"}, {_id: 0, nome: 1, idade: 1, renda_mensal: 1}).toArray()
);

// Consulta 5.1.2 - Itens: 2 FIND, 14 SORT, 15 LIMIT, 18 PRETTY
// Pergunta: como é a carteira completa do cliente com maior renda, considerando-se aportes, em ordem de aplicação mais recente a mais antiga?
const clienteMaiorRenda = db.clientes.find({}, {_id: 1, nome: 1}).sort({renda_mensal: -1}).limit(1).toArray()[0];
print("Cliente com maior renda: " + clienteMaiorRenda.nome);
printjson(
    db.investimentos.find({cliente_id: clienteMaiorRenda._id}).sort({data_aplicacao: -1}).pretty()
);

// Consulta 5.1.3 - Itens: 2 FIND, 7 GTE, 10 COUNTDOCUMENTS, 14 SORT
// Pergunta: quantos clientes com ao menos 50 anos de idade investem em ações, e qual seu perfil de risco?
const clientes50Mais = db.clientes.find({idade: {$gte: 50}}, {_id: 1}).toArray().map((c) => c._id);
const clientesAcionistas = db.investimentos.find(
    {cliente_id: {$in: clientes50Mais}, tipo: "Ações"},
    {_id: 0, cliente_id: 1}).toArray().map((i) => i.cliente_id);
print("Total de clientes investidores em ações com 50 anos ou mais: " + db.clientes.countDocuments({_id: {$in: clientesAcionistas}}));
printjson(
    db.clientes.find({_id: {$in: clientesAcionistas}}, {_id: 0, nome: 1, idade: 1, perfil_risco: 1}).sort({nome: 1}).toArray()
);

// Consulta 5.1.4 - Itens: 2 FIND, 13 EXISTS, 14 SORT, 15 LIMIT, 29 FINDONE
// Pergunta: qual o consultor menos experiente a ter um cliente dentre os 5 com maior investimento em PE?
const clientesPE = db.clientes.find({"endereco.uf": "PE"}, {_id: 1}).toArray().map((c) => c._id);
const maioresInvestimentosPE = db.investimentos.find(
    {cliente_id: {$in: clientesPE}},
    {_id: 1, cliente_id: 1, valor_aplicado: 1}).sort({valor_aplicado: -1}).limit(5).toArray();
const consultoresMaioresInvestimentos = db.clientes.find({_id: {$in: maioresInvestimentosPE.map((id) => id.cliente_id)}, consultor_id: {$exists: true}},
{_id: 0, consultor_id: 1}).toArray().map((c) => c.consultor_id);
printjson(
    db.consultores.findOne({_id: {$in: consultoresMaioresInvestimentos}}, {_id: 1, nome: 1, anos_experiencia: 1}, {sort: {anos_experiencia: 1, nome: 1}})    
);

// Consulta 5.1.5 - Itens: 2 FIND, 7 GTE, 14 SORT
// Pergunta: qual o nome, a idade, a renda mensal e o perfil de risco dos clientes cadastrados em 2025?
printjson(
    db.clientes.find({data_cadastro: {$gte: ISODate("2025-01-01"), $lt: ISODate("2026-01-01")}}, {_id: 0, nome: 1, idade: 1, renda_mensal: 1, perfil_risco: 1}).sort({nome: 1}).toArray()
);

// Consulta 5.2.1 - Itens: 2 FIND, 7 GTE
// Pergunta: qual o nome, a idade, o perfil de risco e os objetivos de cada cliente com renda mensal a partir de R$ 20.000?
printjson(
    db.clientes.find({renda_mensal: {$gte: 20000}}, {_id: 0, nome: 1, idade: 1, perfil_risco: 1, renda_mensal: 1, objetivos: 1}).toArray()
);

// Consulta 5.2.2 - Itens: 2 FIND, 14 SORT, 15 LIMIT, 19 ALL
// Pergunta: quais investidores dentre os 10 com maior renda em Pernambuco e perfil de risco arrojado têm consultor com dupla certificação CEA e CFP?
const clientesMaiorRendaPE = db.clientes.find({"endereco.uf": "PE", perfil_risco: "arrojado"}, {_id: 1, nome: 1}).sort({renda_mensal: -1}).limit(10).toArray().map((c) => c._id);
const consultoresCeaCfp = db.consultores.find({certificacoes: {$all: ["CEA", "CFP"]}}, {_id: 1}).toArray().map((c) => c._id);
printjson(
    db.clientes.find({_id: {$in: clientesMaiorRendaPE}, consultor_id: {$in: consultoresCeaCfp}}, {_id: 0, nome: 1, consultor_id: 1}).sort({renda_mensal: -1, nome: 1}).toArray()
);

// Consulta 5.2.3 - Itens: 2 FIND, 13 EXISTS, 14 SORT
// Pergunta: qual a renda mensal e o valor aplicado dos clientes ainda sem consultor, em ordem decrescente de renda?
const clientesSemConsultor = db.clientes.find({consultor_id: {$exists: false}}, {_id: 1}).toArray().map((c) => c._id);
printjson(
    db.clientes.find({_id: {$in: clientesSemConsultor}}, {_id: 1, nome: 1, renda_mensal: 1}).sort({renda_mensal: -1, nome: 1}).toArray()
);
printjson(
    db.investimentos.find({cliente_id: {$in: clientesSemConsultor}}, {_id: 0, cliente_id: 1, tipo: 1, valor_aplicado: 1}).sort({cliente_id: 1, valor_aplicado: -1}).toArray()
);

// Consulta 5.2.4 - Itens: 2 FIND, 3 SIZE, 14 SORT, 19 ALL
// Pergunta: quais consultorias em Recife têm exatamente três especialidades, uma das quais sendo previdência?
printjson(
    db.consultorias.find({"cidade": "Recife", especialidades: {$all: ["previdência"], $size: 3}}, {_id: 0, nome: 1}).sort({nome: 1}).toArray()
);

// Consulta 5.2.5 - Itens: 2 FIND, 3 SIZE, 14 SORT, 29 FINDONE
// Pergunta: qual o nome, a consultoria e a taxa por hora dos consultores com exatamente três certificações?
printjson(
    db.consultores.find({certificacoes: {$size: 3}}, {nome: 1, consultoria_id: 1, taxa_hora: 1}).sort({nome: 1}).toArray().map((c) => ({
        nome: c.nome, consultoria: db.consultorias.findOne({_id: c.consultoria_id},
            {_id: 0, nome: 1}).nome, taxa_hora: c.taxa_hora}))
);
