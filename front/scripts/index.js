const url = "http://localhost:3000/api/movimentacao"
const urlSaldo = "http://localhost:3000/api/saldo"


let idEditando = null


async function listarSaldo() {
   const resposta = await fetch(urlSaldo)
   const dados = await resposta.json()
   const tabela = document.getElementById("tabelaSaldo")
   tabela.innerHTML = ""
   if (dados.saldos.length == 0) {
       tabela.innerHTML = `<tr><td colspan="2" class="vazio">Nenhum produto em estoque</td></tr>`
       return
   }
   dados.saldos.forEach(item => {
       tabela.innerHTML += `
<tr>
<td>${item.produto}</td>
<td><strong>${item.saldo}</strong></td>
</tr>
       `
   })
}


async function listar() {
   listarSaldo()
   const resposta = await fetch(url)
   const dados = await resposta.json()
   const tabela = document.getElementById("tabela")
   tabela.innerHTML = ""
   if (dados.movimentacoes.length == 0) {
       tabela.innerHTML = `<tr><td colspan="6" class="vazio">Nenhuma movimentação cadastrada</td></tr>`
       return
   }
   dados.movimentacoes.forEach(mov => {
       const tipoTexto = mov.tipo == "E" ? "Entrada" : "Saída"
       const classeTipo = mov.tipo == "E" ? "entrada" : "saida"
       tabela.innerHTML += `
<tr>
<td>${mov.id}</td>
<td>${mov.produto}</td>
<td><span class="tag ${classeTipo}">${tipoTexto}</span></td>
<td>${mov.quantidade}</td>
<td>${mov.responsavel}</td>
<td>
<button class="editar" onclick="editar(${mov.id})">Editar</button>
<button class="deletar" onclick="deletar(${mov.id})">Excluir</button>
</td>
</tr>
       `
   })
}


document.getElementById("formulario").addEventListener("submit", async (evento) => {
   evento.preventDefault()
   const movimentacao = {
       id: Number(document.getElementById("id").value),
       produto: document.getElementById("produto").value,
       tipo: document.getElementById("tipo").value,
       quantidade: Number(document.getElementById("quantidade").value),
       responsavel: document.getElementById("responsavel").value
   }
   let resposta
   if (idEditando == null) {
       resposta = await fetch(url, {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify(movimentacao)
       })
   } else {
       resposta = await fetch(`${url}/${idEditando}`, {
           method: "PUT",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify(movimentacao)
       })
   }
   const dados = await resposta.json()
   mostrarMensagem(dados.message, resposta.ok)
   if (resposta.ok) {
       limparFormulario()
       listar()
   }
})


async function editar(id) {
   const resposta = await fetch(`${url}/${id}`)
   const dados = await resposta.json()
   if (!resposta.ok) {
       mostrarMensagem(dados.message, false)
       return
   }
   const mov = dados.movimentacao
   document.getElementById("id").value = mov.id
   document.getElementById("id").disabled = true
   document.getElementById("produto").value = mov.produto
   document.getElementById("tipo").value = mov.tipo
   document.getElementById("quantidade").value = mov.quantidade
   document.getElementById("responsavel").value = mov.responsavel
   idEditando = id
   document.getElementById("tituloForm").innerText = "Editar movimentação"
   document.getElementById("botaoSalvar").innerText = "Salvar alterações"
}


async function deletar(id) {
   const resposta = await fetch(`${url}/${id}`, { method: "DELETE" })
   const dados = await resposta.json()
   mostrarMensagem(dados.message, resposta.ok)
   listar()
}
function limparFormulario() {
   document.getElementById("formulario").reset()
   document.getElementById("id").disabled = false
   idEditando = null
   document.getElementById("tituloForm").innerText = "Nova movimentação"
   document.getElementById("botaoSalvar").innerText = "Cadastrar"
}
function mostrarMensagem(texto, sucesso) {
   const mensagem = document.getElementById("mensagem")
   mensagem.innerText = texto
   mensagem.className = sucesso ? "sucesso" : "erro"
}
listar()