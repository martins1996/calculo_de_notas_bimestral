import * as readline from "readline";

class Nota {
  valor: number;
  constructor(valor: number) {
    this.valor = valor;
  }
}

class Disciplina {
  nome: string;
  notas: Nota[];

  constructor(nome: string, notas: Nota[] = []) {
    this.nome = nome;
    this.notas = notas;
  }

  calcularMedia(): number {
    const soma = this.notas.reduce((soma, nota) => soma + nota.valor, 0);
    return this.notas.length > 0 ? soma / this.notas.length : 0;
  }
}

class Aluno {
  nome: string;
  faculdade: string;
  disciplinas: Disciplina[];

  constructor(nome: string, faculdade: string, disciplinas: Disciplina[]) {
    this.nome = nome;
    this.faculdade = faculdade;
    this.disciplinas = disciplinas;
  }

  calcularMediaGeral(): number {
    const soma = this.disciplinas.reduce(
      (soma, disc) => soma + disc.calcularMedia(),
      0
    );
    return this.disciplinas.length > 0 ? soma / this.disciplinas.length : 0;
  }

  situacao(): string {
    return this.calcularMediaGeral() >= 6 ? "Aprovado ✅" : "Reprovado ❌";
  }
}

class Faculdade {
  nome: string;
  alunos: Aluno[];

  constructor(nome: string, alunos: Aluno[] = []) {
    this.nome = nome;
    this.alunos = alunos;
  }

  listarResultados(): void {
    console.log(`\n Faculdade: ${this.nome}`);
    this.alunos.forEach((aluno) => {
      console.log(`\n Aluno: ${aluno.nome}`);
      aluno.disciplinas.forEach((disc) => {
        console.log(
          `${disc.nome} → Média: ${disc.calcularMedia().toFixed(2)}`
        );
      });
      console.log(
        `Média Geral: ${aluno.calcularMediaGeral().toFixed(2)} → ${aluno.situacao()}`
      );
    });
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function perguntar(pergunta: string): Promise<string> {
  return new Promise((resolve) => rl.question(pergunta, resolve));
}

async function main() {
  const nomeFaculdade = await perguntar("Digite o nome da faculdade: ");
  const nomeAluno = await perguntar("Digite o nome do aluno: ");

  const nomesDisciplinas = ["TypeScript", "Java", "Engenharia de Software", "PHP"];
  const disciplinas: Disciplina[] = [];

  for (const nomeDisciplina of nomesDisciplinas) {
    console.log(`\n Notas de ${nomeDisciplina}:`);
    const notas: Nota[] = [];
    for (let j = 0; j < 1; j++) {
      const notaValor = Number(await perguntar(`Nota ${j + 1}: `));
      notas.push(new Nota(notaValor));
    }
    disciplinas.push(new Disciplina(nomeDisciplina, notas));
  }

  const aluno = new Aluno(nomeAluno, nomeFaculdade, disciplinas);
  const faculdade = new Faculdade(nomeFaculdade, [aluno]);

  faculdade.listarResultados();

  rl.close();
}

main();
