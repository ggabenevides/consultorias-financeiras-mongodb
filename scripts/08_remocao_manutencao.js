// 08_remocao_manutencao.js - responsável: arthur
// itens da checklist: 26 RENAMECOLLECTION + deleteOne/deleteMany (enunciado)
// remoção e manutenção
// SEMPRE o último arquivo: depois dele, as coleções mudam

db = db.getSiblingDB("consultoria_financeira");

// Consulta 6.4 — Itens: DELETEONE
// Pergunta: como remover o investimento de código INV0001?
printjson(
  db.investimentos.deleteOne(
    { _id: "INV0001" }
  )
);

printjson(
  db.investimentos.findOne(
    { _id: "INV0001" }
  )
);

// Consulta 6.5 — Itens: DELETEMANY
// Pergunta: como remover todos os investimentos do cliente CLI030?
printjson(
  db.investimentos.deleteMany(
    { cliente_id: "CLI030" }
  )
);

printjson(
  db.investimentos.find(
    { cliente_id: "CLI030" }
  ).toArray()
);

// Consulta 6.6 — Itens: 26 RENAMECOLLECTION
// Pergunta: como renomear a coleção investimentos para carteira_investimentos?
printjson(
  db.investimentos.renameCollection("carteira_investimentos")
);

printjson(
  db.getCollectionNames()
);