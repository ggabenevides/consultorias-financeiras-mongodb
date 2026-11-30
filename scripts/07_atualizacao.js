// 07_atualizacao.js - responsável: arthur
// itens da checklist: 20 SET, 24 UPDATEONE/UPDATEMANY, 30 ADDTOSET
// atualização de dados
// mostrar o antes e o depois de pelo menos um update

db = db.getSiblingDB("consultoria_financeira");

// Consulta 6.1 — Itens: 20 SET, 24 UPDATEONE
// Pergunta: como alterar o perfil de risco da cliente Marina Albuquerque de moderado para arrojado?

// Antes da atualização
printjson(
  db.clientes.findOne(
    { _id: "CLI001" }
  )
);

// Atualização
printjson(
  db.clientes.updateOne(
    { _id: "CLI001" },
    { $set: { perfil_risco: "arrojado" } }
  )
);

// Depois da atualização
printjson(
  db.clientes.findOne(
    { _id: "CLI001" }
  )
);

// Consulta 6.2 — Itens: 20 SET, 24 UPDATEMANY
// Pergunta: como atualizar a taxa por hora dos consultores da consultoria CTR001 para R$ 500?
printjson(
  db.consultores.updateMany(
    { consultoria_id: "CTR001" },
    { $set: { taxa_hora: 500 } }
  )
);

printjson(
  db.consultores.find(
    { consultoria_id: "CTR001" },
    { nome: 1, taxa_hora: 1 }
  ).toArray()
);

// Consulta 6.3 — Itens: 30 ADDTOSET, 24 UPDATEONE
// Pergunta: como adicionar a certificação CFP ao consultor Rafael Menezes sem permitir duplicatas?
printjson(
  db.consultores.updateOne(
    { _id: "CON001" },
    { $addToSet: { certificacoes: "CFP" } }
  )
);

printjson(
  db.consultores.findOne(
    { _id: "CON001" },
    { nome: 1, certificacoes: 1 }
  )
);