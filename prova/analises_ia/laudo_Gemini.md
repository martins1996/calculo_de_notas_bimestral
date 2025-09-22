import _ as readline from "readline";
import _ as fs from "fs/promises";
import { v4 as uuidv4 } from "uuid";

// --- Tipos e Classes (Qualidade e Encapsulamento) ---
type NotaValor = number;

class Nota {
private readonly \_id: string;
private \_valor: NotaValor;

    constructor(valor: NotaValor) {
        if (valor < 0 || valor > 10) {
            throw new Error("A nota deve ser entre 0 e 10.");
        }
        this._id = uuidv4();
        this._valor = valor;
    }

    get id(): string { return this._id; }
    get valor(): NotaValor { return this._valor; }

}

class Disciplina {
private readonly \_id: string;
private \_nome: string;
private \_notas: Nota[];
private \_mediaCalculada: number | null = null;

    constructor(nome: string, notas: Nota[] = []) {
        this._id = uuidv4();
        this._nome = nome;
        this._notas = notas;
    }

    get id(): string { return this._id; }
    get nome(): string { return this._nome; }
    get notas(): Nota[] { return this._notas; }

    adicionarNota(nota: Nota): void {
        this._notas.push(nota);
        this._mediaCalculada = null; // Invalida o cache
    }

    calcularMedia(): number {
        if (this._mediaCalculada !== null) {
            return this._mediaCalculada;
        }
        const soma = this._notas.reduce((soma, nota) => soma + nota.valor, 0);
        this._mediaCalculada = this._notas.length > 0 ? soma / this._notas.length : 0;
        return this._mediaCalculada;
    }

}

class Aluno {
private readonly \_id: string;
private \_nome: string;
private \_disciplinas: Disciplina[];

    constructor(nome: string, disciplinas: Disciplina[] = []) {
        this._id = uuidv4();
        this._nome = nome;
        this._disciplinas = disciplinas;
    }

    get id(): string { return this._id; }
    get nome(): string { return this._nome; }
    get disciplinas(): Disciplina[] { return this._disciplinas; }

    calcularMediaGeral(): number {
        const soma = this._disciplinas.reduce((soma, disc) => soma + disc.calcularMedia(), 0);
        return this._disciplinas.length > 0 ? soma / this._disciplinas.length : 0;
    }

    situacao(): string {
        return this.calcularMediaGeral() >= 6 ? "Aprovado ✅" : "Reprovado ❌";
    }

}

class Faculdade {
private \_nome: string;
private \_alunos: Aluno[];

    constructor(nome: string, alunos: Aluno[] = []) {
        this._nome = nome;
        this._alunos = alunos;
    }

    get nome(): string { return this._nome; }
    get alunos(): Aluno[] { return this._alunos; }

    adicionarAluno(aluno: Aluno): void {
        this._alunos.push(aluno);
    }

}

// --- Lógica Principal (Persistência e Menus Interativos) ---
const DATA_FILE = "faculdade-dados.json";
let faculdade: Faculdade;

async function loadData(): Promise<void> {
try {
const data = await fs.readFile(DATA_FILE, "utf-8");
const parsedData = JSON.parse(data);
faculdade = new Faculdade(parsedData.nome);
parsedData.alunos.forEach((alunoData: any) => {
const disciplinas = alunoData.disciplinas.map((discData: any) => {
const notas = discData.notas.map((notaData: any) => new Nota(notaData.valor));
return new Disciplina(discData.nome, notas);
});
faculdade.adicionarAluno(new Aluno(alunoData.nome, disciplinas));
});
console.log("Dados carregados com sucesso!");
} catch (error) {
console.log("Nenhum dado encontrado. Criando nova faculdade.");
faculdade = new Faculdade("Nova Faculdade");
}
}

async function saveData(): Promise<void> {
const data = {
nome: faculdade.nome,
alunos: faculdade.alunos.map(aluno => ({
nome: aluno.nome,
disciplinas: aluno.disciplinas.map(disc => ({
nome: disc.nome,
notas: disc.notas.map(nota => ({ valor: nota.valor }))
}))
}))
};
await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
console.log("Dados salvos com sucesso!");
}

const rl = readline.createInterface({
input: process.stdin,
output: process.stdout,
});

async function perguntar(pergunta: string): Promise<string> {
return new Promise(resolve => rl.question(pergunta, resolve));
}

async function menuAdicionarAluno(): Promise<void> {
const nomeAluno = await perguntar("Digite o nome do aluno: ");
const novoAluno = new Aluno(nomeAluno);

    const disciplinasFixas = ["TypeScript", "Java", "Engenharia de Software", "PHP"];
    for (const nomeDisc of disciplinasFixas) {
        const novaDisciplina = new Disciplina(nomeDisc);
        let notasInput: string;
        do {
            notasInput = await perguntar(`Digite as notas para ${nomeDisc} (separadas por vírgula): `);
        } while (notasInput.trim() === "");

        const notasValores = notasInput.split(",").map(s => Number(s.trim()));
        for (const valor of notasValores) {
            try {
                novaDisciplina.adicionarNota(new Nota(valor));
            } catch (e: any) {
                console.log(`Erro: ${e.message}. Nota inválida, ignorando.`);
            }
        }
        novoAluno.disciplinas.push(novaDisciplina);
    }
    faculdade.adicionarAluno(novoAluno);
    console.log(`Aluno ${nomeAluno} adicionado com sucesso!`);

}

async function menuVerResultados(): Promise<void> {
if (faculdade.alunos.length === 0) {
console.log("Nenhum aluno cadastrado.");
return;
}
console.log(`\n--- Resultados da Faculdade: ${faculdade.nome} ---`);
faculdade.alunos.forEach(aluno => {
console.log(`\nAluno: ${aluno.nome}`);
aluno.disciplinas.forEach(disc => {
console.log(`  ${disc.nome} -> Média: ${disc.calcularMedia().toFixed(2)}`);
});
console.log(`  Média Geral: ${aluno.calcularMediaGeral().toFixed(2)} -> ${aluno.situacao()}`);
});
}

async function menuPrincipal(): Promise<void> {
await loadData();
while (true) {
console.log("\n--- Menu Principal ---");
console.log("1. Adicionar novo aluno");
console.log("2. Ver resultados dos alunos");
console.log("3. Sair e salvar");

        const opcao = await perguntar("Escolha uma opção: ");

        switch (opcao) {
            case "1":
                await menuAdicionarAluno();
                break;
            case "2":
                await menuVerResultados();
                break;
            case "3":
                await saveData();
                rl.close();
                return;
            default:
                console.log("Opção inválida. Tente novamente.");
        }
    }

}

menuPrincipal();

## Seu projeto já tem uma base sólida. Para ir além, vamos focar em qualidade, inovação e desempenho. Isso significa ir além da simples entrada de dados e criação de classes, transformando-o em uma aplicação mais robusta e realista.

## Qualidade

A qualidade de um projeto se reflete na sua arquitetura e na forma como lida com dados.

Validação de Dados e Tipagem Avançada: A classe Nota deve garantir que o valor seja sempre entre 0 e 10. Você pode usar um getter/setter para isso. Além disso, a tipagem pode ser mais específica.

Antes: class Nota { valor: number; }

Depois: class Nota { private \_valor: number; constructor(valor: number) { if (valor < 0 || valor > 10) throw new Error("A nota deve ser entre 0 e 10."); this.\_valor = valor; } get valor(): number { return this.\_valor; } }

Encapsulamento: Mantenha as propriedades internas (\_valor, \_disciplinas, etc.) como privadas. O acesso a elas deve ser feito através de métodos (getters e setters), o que protege o estado do objeto e evita modificações indesejadas.

Gerenciamento de Erros: O programa deve lidar com entradas de usuário inválidas de forma mais inteligente. Se o usuário digitar um texto em vez de um número, o programa não deve falhar.

Inovação
A inovação transforma o projeto de um simples script em uma ferramenta poderosa e útil.

Persistência de Dados (JSON): Atualmente, todos os dados são perdidos quando o programa é fechado. Para resolver isso, você pode salvar os dados (alunos, disciplinas, notas) em um arquivo JSON. No início, o programa carregaria os dados do arquivo; ao final, salvaria as alterações. Isso simula um banco de dados simples e permite que a aplicação seja utilizada várias vezes.

Sistema de Menus Interativo: Em vez de executar uma sequência fixa de perguntas, crie um menu interativo com opções como "Adicionar Aluno", "Ver Relatório", "Salvar Dados" e "Sair". Isso torna a experiência do usuário mais flexível e completa, permitindo gerenciar múltiplos alunos e turmas.

Identificadores Únicos (UUID): Para garantir que cada aluno, disciplina ou nota seja único, utilize um UUID (Identificador Universalmente Único). Isso é crucial em sistemas maiores para evitar conflitos de dados.

Relatórios Avançados: Além da média, adicione funcionalidades para gerar relatórios mais úteis. Por exemplo:

Média geral da faculdade.

Aprovados e reprovados.

Disciplina com a maior média.

Aluno com a maior média geral.

Desempenho
Para um projeto pequeno como esse, o desempenho não é um gargalo, mas é uma boa prática pensar em escalabilidade.

## Evite Recalculos Desnecessários: Atualmente, a média é recalculada toda vez que é solicitada.

Para sistemas maiores, onde há milhares de notas, isso pode ser custoso. Uma abordagem mais eficiente é cachear o resultado. A média pode ser recalculada apenas quando uma nova nota é adicionada ou removida.

Exemplo de Cache: A classe Disciplina pode ter uma propriedade \_mediaCalculada que armazena a última média calculada. Ao adicionar uma nota, essa propriedade é setada para null, forçando o recálculo na próxima vez que for acessada.

Exemplo de Código Aprimorado
Veja como seria a estrutura de um projeto melhorado, incorporando essas sugestões. As classes agora são mais robustas, e a lógica principal é orientada por um menu interativo.

## Exemplo de Código Aprimorado

Veja como seria a estrutura de um projeto melhorado, incorporando essas sugestões. As classes agora são mais robustas, e a lógica principal é orientada por um menu interativo.
Essa nova versão é mais robusta e profissional. A aplicação tem um ciclo de vida: carrega os dados, permite interações por meio de um menu e salva os dados ao sair. Isso cria uma experiência de uso muito mais completa.
