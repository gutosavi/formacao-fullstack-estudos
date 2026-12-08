const { MongoClient } = require("mongodb");

const client = new MongoClient("mongodb://localhost:27018");

async function connectDatabase() {
  try {
    await client.connect();

    console.log("MongoDB conectado!");

    return client.db("test_db");
  } catch (error) {
    console.error("Erro ao conectar ao MongoDB:", error);
    throw error;
  }
}

module.exports = connectDatabase;
