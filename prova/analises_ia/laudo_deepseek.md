import \* as readline from "readline";

// ===== ENUMS E CONSTANTES =====
enum StatusAluno {
APROVADO = "Aprovado ✅",
REPROVADO_NOTA = "Reprovado por Nota ❌",
REPROVADO_FALTAS = "Reprovado por Faltas ❌",
RECUPERACAO = "Em Recuperação ⚠️"
}

enum TipoNota {
P1 = "Prova 1",
P2 = "Prova 2",
TRABALHO = "Trabalho",
PARTICIPACAO = "Participação"
}

const MEDIA_APROVACAO = 6;
const MEDIA_RECUPERACAO = 4;
const MAXIMO_FALTAS = 10;
const MAXIMO_FALTAS_TOLERANCIA = 2;

// ===== EXCEÇÕES PERSONALIZADAS =====
class ErroValidacao extends Error {
constructor(mensagem: string) {
super(mensagem);
this.name = "ErroValidacao";
}
}

class ErroNotaInvalida extends ErroValidacao {
constructor(nota: number) {
super(`Nota ${nota} é inválida! Deve estar entre 0 e 10.`);
this.name = "ErroNotaInvalida";
}
}

class ErroFaltasInvalidas extends ErroValidacao {
constructor(faltas: number) {
super(`Quantidade de faltas ${faltas} é inválida! Não pode ser negativa.`);
this.name = "ErroFaltasInvalidas";
}
}

// ===== ENTIDADES =====
interface INota {
valor: number;
tipo: TipoNota;
peso: number;
}

class Nota implements INota {
constructor(
public valor: number,
public tipo: TipoNota,
public peso: number = 1
) {
this.validar();
}

private validar(): void {
if (this.valor < 0 || this.valor > 10) {
throw new ErroNotaInvalida(this.valor);
}
if (this.peso <= 0) {
throw new ErroValidacao("Peso da nota deve ser maior que zero");
}
}
}

class Frequencia {
constructor(
public totalAulas: number,
public faltas: number
) {
this.validar();
}

private validar(): void {
if (this.faltas < 0) {
throw new ErroFaltasInvalidas(this.faltas);
}
if (this.faltas > this.totalAulas) {
throw new ErroValidacao("Faltas não podem ser maior que o total de aulas");
}
}

calcularPercentualFrequencia(): number {
if (this.totalAulas === 0) return 100;
return ((this.totalAulas - this.faltas) / this.totalAulas) \* 100;
}

calcularFaltasRestantes(): number {
return Math.max(0, MAXIMO_FALTAS - this.faltas);
}

estaComFrequenciaSuficiente(): boolean {
return this.faltas <= MAXIMO_FALTAS + MAXIMO_FALTAS_TOLERANCIA;
}
}

class Disciplina {
constructor(
public nome: string,
public notas: Nota[] = [],
public frequencia: Frequencia
) {}

calcularMediaPonderada(): number {
if (this.notas.length === 0) return 0;

    const { somaPonderada, totalPesos } = this.notas.reduce(
      (acc, nota) => ({
        somaPonderada: acc.somaPonderada + nota.valor * nota.peso,
        totalPesos: acc.totalPesos + nota.peso
      }),
      { somaPonderada: 0, totalPesos: 0 }
    );

    return totalPesos > 0 ? somaPonderada / totalPesos : 0;

}

obterSituacao(): { status: StatusAluno; motivo?: string } {
const media = this.calcularMediaPonderada();
const percentualFrequencia = this.frequencia.calcularPercentualFrequencia();

    if (!this.frequencia.estaComFrequenciaSuficiente()) {
      return {
        status: StatusAluno.REPROVADO_FALTAS,
        motivo: `Faltas: ${this.frequencia.faltas}/${MAXIMO_FALTAS} (${percentualFrequencia.toFixed(1)}% freq.)`
      };
    }

    if (media >= MEDIA_APROVACAO) {
      return { status: StatusAluno.APROVADO };
    } else if (media >= MEDIA_RECUPERACAO) {
      return {
        status: StatusAluno.RECUPERACAO,
        motivo: `Média: ${media.toFixed(1)} (necessário ${MEDIA_APROVACAO})`
      };
    } else {
      return {
        status: StatusAluno.REPROVADO_NOTA,
        motivo: `Média: ${media.toFixed(1)} (mínimo ${MEDIA_APROVACAO})`
      };
    }

}
}

class Aluno {
constructor(
public nome: string,
public matricula: string,
public disciplinas: Disciplina[]
) {}

calcularMediaGeral(): number {
if (this.disciplinas.length === 0) return 0;

    const somaMedias = this.disciplinas.reduce(
      (soma, disc) => soma + disc.calcularMediaPonderada(),
      0
    );

    return somaMedias / this.disciplinas.length;

}

gerarRelatorioDesempenho(): string {
let relatorio = `\n📊 RELATÓRIO DE DESEMPENHO - ${this.nome.toUpperCase()}\n`;
relatorio += `Matrícula: ${this.matricula}\n`;
relatorio += "=".repeat(50) + "\n";

    this.disciplinas.forEach((disciplina, index) => {
      const situacao = disciplina.obterSituacao();
      const media = disciplina.calcularMediaPonderada();
      const frequencia = disciplina.frequencia.calcularPercentualFrequencia();

      relatorio += `\n${index + 1}. ${disciplina.nome}:\n`;
      relatorio += `   Média: ${media.toFixed(2)} | Frequência: ${frequencia.toFixed(1)}%\n`;
      relatorio += `   Status: ${situacao.status}\n`;
      if (situacao.motivo) {
        relatorio += `   Motivo: ${situacao.motivo}\n`;
      }
    });

    const mediaGeral = this.calcularMediaGeral();
    relatorio += "\n" + "=".repeat(50) + "\n";
    relatorio += `MÉDIA GERAL: ${mediaGeral.toFixed(2)}\n`;

    return relatorio;

}
}

class SistemaAcademico {
private alunos: Aluno[] = [];

adicionarAluno(aluno: Aluno): void {
this.alunos.push(aluno);
}

gerarRelatorioGeral(): string {
if (this.alunos.length === 0) {
return "Nenhum aluno cadastrado no sistema.";
}

    let relatorio = "🎓 RELATÓRIO GERAL DO SISTEMA ACADÊMICO\n";
    relatorio += "=".repeat(60) + "\n";

    this.alunos.forEach((aluno, index) => {
      relatorio += `\n${index + 1}. ${aluno.nome} (${aluno.matricula})`;

      const disciplinasAprovadas = aluno.disciplinas.filter(
        disc => disc.obterSituacao().status === StatusAluno.APROVADO
      ).length;

      relatorio += ` - ${disciplinasAprovadas}/${aluno.disciplinas.length} disciplinas aprovadas\n`;
    });

    return relatorio;

}
}

// ===== UTILITÁRIOS =====
class ValidadorEntrada {
static validarNota(nota: number): number {
const notaNum = Number(nota);
if (isNaN(notaNum) || notaNum < 0 || notaNum > 10) {
throw new ErroNotaInvalida(notaNum);
}
return notaNum;
}

static validarFaltas(faltas: number, totalAulas: number): number {
const faltasNum = Number(faltas);
if (isNaN(faltasNum) || faltasNum < 0) {
throw new ErroFaltasInvalidas(faltasNum);
}
if (faltasNum > totalAulas) {
throw new ErroValidacao(`Faltas não podem exceder o total de aulas (${totalAulas})`);
}
return faltasNum;
}

static validarTexto(texto: string, campo: string): string {
const textoLimpo = texto.trim();
if (textoLimpo.length === 0) {
throw new ErroValidacao(`${campo} não pode estar vazio`);
}
return textoLimpo;
}
}

// ===== INTERFACE DE USUÁRIO =====
class InterfaceUsuario {
private rl: readline.Interface;

constructor() {
this.rl = readline.createInterface({
input: process.stdin,
output: process.stdout
});
}

async perguntar(pergunta: string): Promise<string> {
return new Promise((resolve) => this.rl.question(pergunta, resolve));
}

async obterEntradaNumerica(mensagem: string, validador: (valor: number) => number): Promise<number> {
while (true) {
try {
const entrada = await this.perguntar(mensagem);
return validador(Number(entrada));
} catch (erro) {
if (erro instanceof ErroValidacao) {
console.log(`❌ Erro: ${erro.message}`);
} else {
console.log("❌ Erro inesperado. Tente novamente.");
}
}
}
}

async obterEntradaTexto(mensagem: string, campo: string): Promise<string> {
while (true) {
try {
const entrada = await this.perguntar(mensagem);
return ValidadorEntrada.validarTexto(entrada, campo);
} catch (erro) {
console.log(`❌ Erro: ${erro.message}`);
}
}
}

fechar(): void {
this.rl.close();
}
}

// ===== APLICAÇÃO PRINCIPAL =====
async function main() {
const ui = new InterfaceUsuario();
const sistema = new SistemaAcademico();

try {
console.log("🎓 SISTEMA ACADÊMICO - CÁLCULO DE MÉDIAS\n");

    const quantidadeAlunos = await ui.obterEntradaNumerica(
      "Quantos alunos deseja cadastrar? ",
      (valor) => {
        if (valor <= 0) throw new ErroValidacao("Deve ser pelo menos 1 aluno");
        return Math.floor(valor);
      }
    );

    for (let i = 0; i < quantidadeAlunos; i++) {
      console.log(`\n--- Cadastro do ${i + 1}º Aluno ---`);

      const nomeAluno = await ui.obterEntradaTexto("Nome do aluno: ", "Nome");
      const matricula = await ui.obterEntradaTexto("Matrícula: ", "Matrícula");

      const disciplinas: Disciplina[] = [];
      const nomesDisciplinas = ["TypeScript", "Java", "Engenharia de Software", "PHP"];

      for (const nomeDisciplina of nomesDisciplinas) {
        console.log(`\n📚 Disciplina: ${nomeDisciplina}`);

        const totalAulas = await ui.obterEntradaNumerica(
          "Total de aulas na disciplina: ",
          (valor) => {
            if (valor <= 0) throw new ErroValidacao("Total de aulas deve ser positivo");
            return Math.floor(valor);
          }
        );

        const faltas = await ui.obterEntradaNumerica(
          "Quantidade de faltas: ",
          (valor) => ValidadorEntrada.validarFaltas(valor, totalAulas)
        );

        const frequencia = new Frequencia(totalAulas, faltas);
        const notas: Nota[] = [];

        console.log("\n💯 Cadastro de Notas:");
        const tiposNotas = [
          { tipo: TipoNota.P1, peso: 4 },
          { tipo: TipoNota.P2, peso: 4 },
          { tipo: TipoNota.TRABALHO, peso: 1.5 },
          { tipo: TipoNota.PARTICIPACAO, peso: 0.5 }
        ];

        for (const { tipo, peso } of tiposNotas) {
          const notaValor = await ui.obterEntradaNumerica(
            `${tipo} (peso ${peso}): `,
            ValidadorEntrada.validarNota
          );
          notas.push(new Nota(notaValor, tipo, peso));
        }

        disciplinas.push(new Disciplina(nomeDisciplina, notas, frequencia));
      }

      const aluno = new Aluno(nomeAluno, matricula, disciplinas);
      sistema.adicionarAluno(aluno);

      console.log(aluno.gerarRelatorioDesempenho());
    }

    console.log(sistema.gerarRelatorioGeral());

} catch (erro) {
console.error("💥 Erro crítico no sistema:", erro);
} finally {
ui.fechar();
}
}

// Execução da aplicação
if (require.main === module) {
main().catch(console.error);
}

export {
Nota,
Disciplina,
Aluno,
SistemaAcademico,
StatusAluno,
TipoNota,
Frequencia,
ErroValidacao,
ErroNotaInvalida,
ErroFaltasInvalidas
};

## Principais Melhorias Implementadas:

1. Inovações:
   Sistema de frequência integrado com controle de faltas

Notas ponderadas com diferentes pesos

Múltiplos status (Aprovado, Recuperação, Reprovado por nota/faltas)

Relatórios detalhados com emojis e formatação profissional

Sistema acadêmico completo para gerenciar múltiplos alunos

2. Qualidade e Profissionalismo:
   Arquitetura SOLID com responsabilidades bem definidas

Interfaces para definir contratos

Enums para valores fixos

Tratamento de erros robusto com exceções personalizadas

Validações em todas as entradas

3. Controle de Faltas:
   Limite de 10 faltas para aprovação

Tolerância de 2 faltas extra

Cálculo de frequência percentual

Faltas restantes até o limite

4. Tratamento de Erros:
   Validação de notas (0-10)

Validação de faltas (não negativas, não excedem total de aulas)

Validação de textos (não vazios)

Recuperação graciosa de erros

5. Funcionalidades Adicionais:
   Múltiplos alunos no sistema

Matrícula do aluno

Diferentes tipos de notas com pesos

Relatórios individuais e gerais

Interface de usuário amigável

6. Sugestões Implementadas:
   ✅ Sistema de faltas integrado

✅ Múltiplos critérios de aprovação/reprovação

✅ Cálculo de média ponderada

✅ Relatórios detalhados

✅ Validações completas

✅ Código modular e extensível

O sistema agora é profissional, robusto e pronto para uso em ambiente acadêmico real!
