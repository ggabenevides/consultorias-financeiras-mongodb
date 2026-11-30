// 05_juncoes_expressoes.js - responsável: miguel
// itens da checklist: 16 EXPR, 17 FUNCTION, 23 FILTER, 27 COND, 28 LOOKUP
// junções e expressões no pipeline

db = db.getSiblingDB("consultoria_financeira");

// Consulta 5.5.1 - Itens: 28 LOOKUP
// Pergunta: quanto cada consultoria tem sob gestão, quantos clientes distintos atende e qual o retorno percentual da carteira?
printjson(
    db.investimentos.aggregate([
        { $lookup: { from: "clientes", localField: "cliente_id", foreignField: "_id", as: "cliente" } },
        { $lookup: { from: "consultores", localField: "cliente.consultor_id", foreignField: "_id", as: "consultor" } },
        { $lookup: { from: "consultorias", localField: "consultor.consultoria_id", foreignField: "_id", as: "consultoria" } },
        { $group: {
            _id: { $ifNull: [{ $first: "$consultoria.nome" }, "Sem consultoria"] },
            clientes: { $addToSet: "$cliente_id" },
            qtd_investimentos: { $sum: 1 },
            total_aplicado: { $sum: "$valor_aplicado" },
            total_atual: { $sum: "$valor_atual" }
        } },
        { $project: {
            _id: 0,
            consultoria: "$_id",
            qtd_clientes: { $size: "$clientes" },
            qtd_investimentos: 1,
            total_aplicado: 1,
            total_atual: 1,
            retorno_pct: { $round: [
                { $multiply: [
                    { $divide: [{ $subtract: ["$total_atual", "$total_aplicado"] }, "$total_aplicado"] },
                    100
                ] },
                2
            ] }
        } },
        { $sort: { total_atual: -1 } }
    ]).toArray()
);

// Consulta 5.5.2 - Itens: 23 FILTER, 28 LOOKUP
// Pergunta: quais os 5 clientes que mais aportaram em valores altos (R$ 10.000 ou mais) desde 2024, quantos aportes foram e quanto somam?
printjson(
    db.investimentos.aggregate([
        { $project: {
            cliente_id: 1,
            aportes_altos: {
                $filter: {
                    input: "$aportes",
                    as: "a",
                    cond: { $and: [
                        { $gte: ["$$a.valor", 10000] },
                        { $gte: ["$$a.data", ISODate("2024-01-01")] }
                    ] }
                }
            }
        } },
        { $match: { aportes_altos: { $ne: [] } } },
        { $group: {
            _id: "$cliente_id",
            qtd_aportes: { $sum: { $size: "$aportes_altos" } },
            total_aportado: { $sum: { $sum: "$aportes_altos.valor" } }
        } },
        { $lookup: { from: "clientes", localField: "_id", foreignField: "_id", as: "cliente" } },
        { $project: {
            _id: 0,
            cliente: { $first: "$cliente.nome" },
            perfil_risco: { $first: "$cliente.perfil_risco" },
            qtd_aportes: 1,
            total_aportado: 1
        } },
        { $sort: { total_aportado: -1, cliente: 1 } },
        { $limit: 5 }
    ]).toArray()
);

// Consulta 5.5.3 - Itens: 27 COND
// Pergunta: em cada tipo de investimento, quantos estão em prejuízo, com ganho moderado (até 10%) ou ganho alto (10% ou mais), e qual a perda acumulada nos que estão em prejuízo?
printjson(
    db.investimentos.aggregate([
        { $addFields: {
            variacao_pct: { $multiply: [
                { $divide: [{ $subtract: ["$valor_atual", "$valor_aplicado"] }, "$valor_aplicado"] },
                100
            ] }
        } },
        { $group: {
            _id: "$tipo",
            total: { $sum: 1 },
            em_prejuizo: { $sum: { $cond: [{ $lt: ["$variacao_pct", 0] }, 1, 0] } },
            ganho_moderado: { $sum: { $cond: [
                { $and: [{ $gte: ["$variacao_pct", 0] }, { $lt: ["$variacao_pct", 10] }] },
                1, 0
            ] } },
            ganho_alto: { $sum: { $cond: [{ $gte: ["$variacao_pct", 10] }, 1, 0] } },
            perda_acumulada: { $sum: { $cond: [
                { $lt: ["$valor_atual", "$valor_aplicado"] },
                { $subtract: ["$valor_aplicado", "$valor_atual"] },
                0
            ] } }
        } },
        { $project: {
            _id: 0,
            tipo: "$_id",
            total: 1,
            em_prejuizo: 1,
            ganho_moderado: 1,
            ganho_alto: 1,
            perda_acumulada: 1
        } },
        { $sort: { perda_acumulada: -1, tipo: 1 } }
    ]).toArray()
);

// Consulta 5.5.4 - Itens: 16 EXPR, 28 LOOKUP
// Pergunta: quais clientes têm investimentos em prejuízo, em quais tipos, qual a perda total em reais e quanto isso representa sobre o aplicado nesses ativos?
printjson(
    db.investimentos.aggregate([
        { $match: { $expr: { $lt: ["$valor_atual", "$valor_aplicado"] } } },
        { $group: {
            _id: "$cliente_id",
            tipos: { $push: "$tipo" },
            qtd_no_prejuizo: { $sum: 1 },
            total_aplicado: { $sum: "$valor_aplicado" },
            perda_total: { $sum: { $subtract: ["$valor_aplicado", "$valor_atual"] } }
        } },
        { $lookup: { from: "clientes", localField: "_id", foreignField: "_id", as: "cliente" } },
        { $project: {
            _id: 0,
            cliente: { $first: "$cliente.nome" },
            perfil_risco: { $first: "$cliente.perfil_risco" },
            tipos: 1,
            qtd_no_prejuizo: 1,
            perda_total: 1,
            perda_pct: { $round: [
                { $multiply: [{ $divide: ["$perda_total", "$total_aplicado"] }, 100] },
                2
            ] }
        } },
        { $sort: { perda_total: -1 } }
    ]).toArray()
);

// Consulta 5.5.5 - Itens: 17 FUNCTION, 28 LOOKUP
// Pergunta: para cada perfil de risco, quantos investimentos e quanto dinheiro estão acima do perfil do cliente, compatíveis com ele ou mais conservadores do que ele?
printjson(
    db.investimentos.aggregate([
        { $lookup: { from: "clientes", localField: "cliente_id", foreignField: "_id", as: "cliente" } },
        { $unwind: "$cliente" },
        { $addFields: {
            adequacao: { $function: {
                body: function (perfil, risco) {
                    const nivel = { baixo: 1, "médio": 2, alto: 3, conservador: 1, moderado: 2, arrojado: 3 };
                    const diff = nivel[risco] - nivel[perfil];
                    return diff > 0 ? "acima_do_perfil" : diff < 0 ? "abaixo_do_perfil" : "compativel";
                },
                args: ["$cliente.perfil_risco", "$risco"],
                lang: "js"
            } }
        } },
        { $group: {
            _id: { perfil_risco: "$cliente.perfil_risco", adequacao: "$adequacao" },
            qtd_investimentos: { $sum: 1 },
            total_aplicado: { $sum: "$valor_aplicado" },
            total_atual: { $sum: "$valor_atual" }
        } },
        { $project: {
            _id: 0,
            perfil_risco: "$_id.perfil_risco",
            adequacao: "$_id.adequacao",
            qtd_investimentos: 1,
            total_aplicado: 1,
            total_atual: 1
        } },
        { $sort: { perfil_risco: 1, adequacao: 1 } }
    ]).toArray()
);