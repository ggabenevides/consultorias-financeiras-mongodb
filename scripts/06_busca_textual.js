// 06_busca_textual.js - responsável: arthur
// itens da checklist: 21 TEXT, 22 SEARCH
// busca textual com $text / $search (depende do índice do 02)

db = db.getSiblingDB("consultoria_financeira");

// Consulta 5.4.1 — Itens: 21 TEXT, 22 SEARCH
// Pergunta: quais consultorias mencionam "planejamento" ou "previdência" na descrição, ordenadas por relevância?
printjson(
  db.consultorias.find(
    { $text: { $search: "planejamento previdência" } },
    { nome: 1, descricao: 1, score: { $meta: "textScore" } }
  ).sort({ score: { $meta: "textScore" } }).toArray()
);

// Consulta 5.4.2 — Itens: 21 TEXT, 22 SEARCH
// Pergunta: qual consultoria menciona exatamente a expressão "previdência privada" em sua descrição?
printjson(
  db.consultorias.find(
    { $text: { $search: "\"previdência privada\"" } },
    { nome: 1, cidade: 1, uf: 1, descricao: 1 }
  ).toArray()
);

// Consulta 5.4.3 — Itens: 21 TEXT, 22 SEARCH
// Pergunta: quais consultorias mencionam "planejamento" na descrição, mas sem mencionar "previdência"?
printjson(
  db.consultorias.find(
    { $text: { $search: "planejamento -previdência" } },
    { nome: 1, especialidades: 1, descricao: 1 }
  ).toArray()
);

// Consulta 5.4.4 — Itens: 21 TEXT, 22 SEARCH
// Pergunta: qual consultoria sediada em Olinda menciona "previdência" em sua descrição?
printjson(
  db.consultorias.find(
    { $text: { $search: "previdência" }, cidade: "Olinda" },
    { nome: 1, cidade: 1, uf: 1, descricao: 1 }
  ).toArray()
);