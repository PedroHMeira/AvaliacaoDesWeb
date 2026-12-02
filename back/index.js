import express from "express";
import cors from "cors";
import bancoDeDados from "./repository/index.js";


const app = express();


app.use(express.json());


app.use(cors());


function calcularSaldos(lista) {
   const saldos = {}
   lista.forEach(mov => {
       if (!saldos[mov.produto]) {
           saldos[mov.produto] = 0
       }
       if (mov.tipo == "E") {
           saldos[mov.produto] += Number(mov.quantidade)
       } else {
           saldos[mov.produto] -= Number(mov.quantidade)
       }
   })
   return saldos
}


function estoqueValido(lista) {
   const saldos = calcularSaldos(lista)
   for (const produto in saldos) {
       if (saldos[produto] < 0) {
           return false
       }
   }
   return true
}


app.get("/api/saldo", (req, res) => {
   const saldos = calcularSaldos(bancoDeDados)
   const lista = []
   for (const produto in saldos) {
       lista.push({ produto, saldo: saldos[produto] })
   }
   res.status(200).send({ message: "Saldos calculados com sucesso", saldos: lista })
})


app.post("/api/movimentacao", (req, res) => {
   const { id, produto, tipo, quantidade, responsavel } = req.body
   if (!id || !produto || !tipo || !quantidade || !responsavel) {
       res.status(400).send({ message: "Favor informar id, produto, tipo, quantidade e responsavel" })
       return
   }
   if (tipo != "E" && tipo != "S") {
       res.status(400).send({ message: "Tipo deve ser E (entrada) ou S (saída)" })
       return
   }
   const existe = bancoDeDados.find(it => it.id == id)
   if (existe) {
       res.status(400).send({ message: "Já existe uma movimentação com esse id" })
       return
   }
   const nova = { id, produto, tipo, quantidade: Number(quantidade), responsavel }


   if (!estoqueValido(bancoDeDados.concat(nova))) {
       res.status(400).send({ message: "Quantidade insuficiente em estoque para essa saída" })
       return
   }
   bancoDeDados.push(nova)
   res.status(201).send({ message: "Movimentação criada com sucesso" })
})


app.get("/api/movimentacao", (req, res) => {
   res.status(200).send({ message: "Movimentações encontradas com sucesso", movimentacoes: bancoDeDados })
})


app.get("/api/movimentacao/:id", (req, res) => {
   const id = req.params.id
   const movimentacao = bancoDeDados.find(it => it.id == id)
   if (!movimentacao) {
       res.status(404).send({ message: "Movimentação não encontrada!" })
       return
   }
   res.status(200).send({ message: "Movimentação encontrada com sucesso!", movimentacao })
})


app.put("/api/movimentacao/:id", (req, res) => {
   const id = req.params.id
   const { produto, tipo, quantidade, responsavel } = req.body
   const movimentacao = bancoDeDados.find(it => it.id == id)
   if (!movimentacao) {
       res.status(404).send({ message: "Movimentação não encontrada" })
       return
   }
   if (!produto || !tipo || !quantidade || !responsavel) {
       res.status(400).send({ message: "Favor informar produto, tipo, quantidade e responsavel" })
       return
   }
   if (tipo != "E" && tipo != "S") {
       res.status(400).send({ message: "Tipo deve ser E (entrada) ou S (saída)" })
       return
   }


   const alterada = { id: movimentacao.id, produto, tipo, quantidade: Number(quantidade), responsavel }
   const simulacao = bancoDeDados.map(it => it.id == id ? alterada : it)
   if (!estoqueValido(simulacao)) {
       res.status(400).send({ message: "Essa alteração deixaria o estoque negativo" })
       return
   }
   movimentacao.produto = produto
   movimentacao.tipo = tipo
   movimentacao.quantidade = Number(quantidade)
   movimentacao.responsavel = responsavel
   res.status(200).send({ message: "Movimentação alterada com sucesso", movimentacao })
})


app.delete("/api/movimentacao/:id", (req, res) => {
   const id = req.params.id
   const index = bancoDeDados.findIndex(it => it.id == id)
   if (index === -1) {
       return res.status(404).send({
           message: "Movimentação não encontrada"
       })
   }


   const simulacao = bancoDeDados.filter(it => it.id != id)
   if (!estoqueValido(simulacao)) {
       return res.status(400).send({
           message: "Não é possível excluir: o estoque ficaria negativo"
       })
   }
   bancoDeDados.splice(index, 1)
   res.status(200).send({
       message: "Movimentação deletada com sucesso"
   })
})


app.listen(3000, () => {
   console.log("Servidor rodando na porta 3000");
});