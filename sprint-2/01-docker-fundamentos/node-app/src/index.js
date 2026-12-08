const express = require("express");
const mongoose = require("mongoose");
const app = express();
const port = 3000;
const connectDatabase = require("./data/database");

connectDatabase()
  .then(() => {
    console.log("Conexão com o banco de dados estabelecida com sucesso!");
  })
  .catch((error) => {
    console.error("Erro ao conectar ao banco de dados:", error);
  });

app.get("/", async (req, res) => {
  const mongo = await mongoose.connect("mongodb://127.0.0.1:27018/test");

  res.send(
    `Rota principal do app. MongoDB conectado: ${mongo.connection.readyState}`,
  );
});

app.listen(port, () => {
  console.log(`Express rodando na porta http://localhost:${port}`);
});
