import \* as readline from "readline";

// ---------- CLASSES ----------

class Nota {
constructor(public valor: number) {}
}

class Disciplina {
notas: Nota[] = [];

constructor(public nome: string, notas: Nota[] = []) {
this.notas = notas;
}

calcularMedia(): number {
if (this.notas.length === 0) return 0;
const soma = this.notas.reduce((acc, nota) => acc + nota.valor, 0);
return soma / this.notas.length;
}
}

class Aluno {
constructor(
public nome: string,
public faculdade: string,
public disciplinas: Disciplina[] = []
) {}

calcularMediaGeral(): number {
if (this.disciplinas.length === 0) return 0;
const soma = this.disciplinas.reduce((acc, disc) => acc + disc.calcularMedia(), 0);
return soma / this.disciplinas.length;
}

situacao(): string {
return this.calcularMediaGeral() >= 7 ? "Aprovado ✅" : "Reprovado ❌";
}
}

class Faculdade {
constructor(public nome: string, public alunos: Aluno[] = []) {}

listarResultados(): void {
console.log(`\nFaculdade: ${this.nome}`);
this.alunos.forEach((aluno) => {
console.log(`\nAluno: ${aluno.nome}`);
aluno.disciplinas.forEach((disc) => {
console.log(`${disc.nome} → Média: ${disc.calcularMedia().toFixed(2)}`);
});
console.log(
`Média Geral: ${aluno.calcularMediaGeral().toFixed(2)} → ${aluno.situacao()}`
);
});
}
}

// ---------- FUNÇÕES DE INPUT ----------

const rl = readline.createInterface({
input: process.stdin,
output: process.stdout,
});

const perguntar = (pergunta: string): Promise<string> =>
new Promise((resolve) => rl.question(pergunta, resolve));

// ---------- FUNÇÃO PRINCIPAL ----------

async function main() {
const nomeFaculdade = await perguntar("Digite o nome da faculdade: ");
const nomeAluno = await perguntar("Digite o nome do aluno: ");

const nomesDisciplinas = ["TypeScript", "Java", "Engenharia de Software", "PHP"];
const disciplinas: Disciplina[] = [];

for (const nomeDisciplina of nomesDisciplinas) {
console.log(`\nNotas de ${nomeDisciplina}:`);
const notas: Nota[] = [];
let continuar = true;

    while (continuar) {
      const input = await perguntar("Digite uma nota (ou ENTER para terminar): ");
      if (!input) break; // se ENTER, para
      const valor = Number(input);
      if (!isNaN(valor) && valor >= 0 && valor <= 10) {
        notas.push(new Nota(valor));
      } else {
        console.log("Nota inválida! Digite um número entre 0 e 10.");
      }
    }

    disciplinas.push(new Disciplina(nomeDisciplina, notas));

}

const aluno = new Aluno(nomeAluno, nomeFaculdade, disciplinas);
const faculdade = new Faculdade(nomeFaculdade, [aluno]);

faculdade.listarResultados();

rl.close();
}

main();

## Melhorias feitas:

Construtores simplificados: Usei public direto nos parâmetros do construtor para reduzir linhas.

Flexibilidade nas notas: Agora você pode adicionar quantas notas quiser por disciplina, sem precisar alterar o for.

Validação de notas: Impede que valores negativos ou acima de 10 sejam adicionados.

Redução de duplicação: Algumas lógicas repetitivas foram centralizadas.

Código mais limpo e legível: Comentários e separação de seções ajudam na manutenção.
