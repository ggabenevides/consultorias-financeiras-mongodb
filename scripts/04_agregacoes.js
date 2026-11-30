// 04_agregacoes.js - responsável: clara
// itens da checklist: 4 AGGREGATE, 5 MATCH, 6 PROJECT, 8 GROUP, 9 SUM, 11 MAX, 12 AVG
// funções de agregação

db = db.getSiblingDB("consultoria_financeira");

// consulta 5.3.1 — itens: 4 AGGREGATE, 8 GROUP, 9 SUM, 6 PROJECT, 14 SORT
// pergunta: quanto foi aplicado em cada tipo de investimento, quanto ele vale hoje e qual o lucro, do maior para o menor valor atual?
printjson(
    db.investimentos.aggregate([
        { $group: {
            _id: "$tipo",
            qtd_investimentos: { $sum: 1 },
            total_aplicado: { $sum: "$valor_aplicado" },
            total_atual: { $sum: "$valor_atual" }
        } },
        { $project: {
            _id: 0,
            tipo: "$_id",
            qtd_investimentos: 1,
            total_aplicado: 1,
            total_atual: 1,
            lucro: { $subtract: ["$total_atual", "$total_aplicado"] }
        } },
        { $sort: { total_atual: -1 } }
    ]).toArray()
);

// consulta 5.3.2 — itens: 4 AGGREGATE, 5 MATCH, 8 GROUP, 12 AVG, 11 MAX, 6 PROJECT, 14 SORT
// pergunta: entre os investimentos de risco médio e alto, qual a rentabilidade anual média, a maior e a menor de cada tipo?
printjson(
    db.investimentos.aggregate([
        { $match: { risco: { $in: ["médio", "alto"] } } },
        { $group: {
            _id: "$tipo",
            rentabilidade_media: { $avg: "$rentabilidade_anual" },
            maior_rentabilidade: { $max: "$rentabilidade_anual" },
            menor_rentabilidade: { $min: "$rentabilidade_anual" }
        } },
        { $project: {
            _id: 0,
            tipo: "$_id",
            rentabilidade_media: { $round: ["$rentabilidade_media", 2] },
            maior_rentabilidade: 1,
            menor_rentabilidade: 1
        } },
        { $sort: { rentabilidade_media: -1 } }
    ]).toArray()
);

// consulta 5.3.3 — itens: 4 AGGREGATE, 8 GROUP, 9 SUM, 12 AVG, 11 MAX, 6 PROJECT, 14 SORT
// pergunta: em cada perfil de risco, quantos clientes existem, qual a renda mensal média, a maior renda e a idade média?
printjson(
    db.clientes.aggregate([
        { $group: {
            _id: "$perfil_risco",
            qtd_clientes: { $sum: 1 },
            renda_media: { $avg: "$renda_mensal" },
            maior_renda: { $max: "$renda_mensal" },
            idade_media: { $avg: "$idade" }
        } },
        { $project: {
            _id: 0,
            perfil_risco: "$_id",
            qtd_clientes: 1,
            renda_media: { $round: ["$renda_media", 2] },
            maior_renda: 1,
            idade_media: { $round: ["$idade_media", 1] }
        } },
        { $sort: { qtd_clientes: -1 } }
    ]).toArray()
);

// consulta 5.3.4 — itens: 4 AGGREGATE, 5 MATCH, 8 GROUP, 9 SUM, 12 AVG, 11 MAX, 6 PROJECT, 14 SORT
// pergunta: quantos clientes cada consultor atende, qual a renda mensal somada e média da sua carteira e a maior renda entre eles?
// obs. clientes sem consultor ficam de fora
printjson(
    db.clientes.aggregate([
        { $match: { consultor_id: { $ne: null } } },
        { $group: {
            _id: "$consultor_id",
            qtd_clientes: { $sum: 1 },
            renda_total: { $sum: "$renda_mensal" },
            renda_media: { $avg: "$renda_mensal" },
            maior_renda: { $max: "$renda_mensal" }
        } },
        { $project: {
            _id: 0,
            consultor_id: "$_id",
            qtd_clientes: 1,
            renda_total: 1,
            renda_media: { $round: ["$renda_media", 2] },
            maior_renda: 1
        } },
        { $sort: { renda_total: -1 } }
    ]).toArray()
);

// consulta 5.3.5 — itens: 4 AGGREGATE, 8 GROUP, 9 SUM, 12 AVG, 11 MAX, 6 PROJECT, 14 SORT
// pergunta: em cada ano, quantos aportes foram feitos, quanto foi aportado no total, qual o aporte médio e qual o maior aporte?
printjson(
    db.investimentos.aggregate([
        { $unwind: "$aportes" },
        { $group: {
            _id: { $year: "$aportes.data" },
            qtd_aportes: { $sum: 1 },
            total_aportado: { $sum: "$aportes.valor" },
            aporte_medio: { $avg: "$aportes.valor" },
            maior_aporte: { $max: "$aportes.valor" }
        } },
        { $project: {
            _id: 0,
            ano: "$_id",
            qtd_aportes: 1,
            total_aportado: 1,
            aporte_medio: { $round: ["$aporte_medio", 2] },
            maior_aporte: 1
        } },
        { $sort: { ano: 1 } }
    ]).toArray()
);
