<h1 align="center">FitWeek</h1>
<p align="center"><i>Seu treino da semana, calculado para você</i></p>

<p align="center">
  <img src="img/web.png" alt="Telas da versão web do FitWeek: login, menu do usuário, dados do usuário e painel do administrador" width="100%">
</p>

<p align="center">
  <a href="https://luccas03x.github.io/FitWeek/"><b>🔗 Abrir o FitWeek no navegador</b></a>
</p>

---

## 📌 Sobre o projeto

O **FitWeek** é um aplicativo para acompanhar a rotina de exercícios. Ele foi criado como projeto da **avaliação A3** no meu segundo semestre na **Universidade São Judas Tadeu** (2023), por uma equipe de alunos da turma.

O usuário se cadastra com altura, peso, idade e gênero e escolhe um exercício e quantas vezes por semana vai treinar. A partir disso, o FitWeek mostra:

- **IMC** e a faixa correspondente (abaixo do peso, peso normal, sobrepeso ou obesidade)
- **Gasto calórico basal**, pela fórmula de Harris-Benedict
- **Tempo de atividade recomendado** por semana, de acordo com a idade
- **Tempo de exercício por dia**, dividindo a meta semanal pela frequência escolhida

São 19 exercícios cadastrados, de caminhada e yoga a HIIT e crossfit, cada um com nível de intensidade e valor de MET.

O sistema tem dois tipos de acesso:

- **Usuário:** vê os próprios dados, escolhe um exercício e a frequência semanal, altera o cadastro ou apaga a conta
- **Administrador:** lista todos os usuários e exercícios, cadastra novos usuários e administradores, altera ou apaga usuários e cadastra ou altera exercícios

> ⚠️ **Projeto de 2023, mantido como registro.** Foi o meu primeiro projeto da faculdade e o primeiro feito em Java. O código em Java foi preservado como estava na entrega para mostrar o ponto de partida da minha evolução.

## 🛠️ Tecnologias

**Programa original**

- Java 8
- Java Swing (interface gráfica)
- MySQL com JDBC (`mysql-connector-java`)
- Maven (dependências)

**Versão web**

- HTML5, CSS3 e JavaScript puro, sem frameworks
- `localStorage` para guardar os dados
- GitHub Pages para publicar

## 🌐 Versão web

O FitWeek foi entregue como um **programa de desktop em Java**, com a interface em Swing e os dados num banco MySQL. Esse tipo de programa não roda no navegador, então não dava para publicá-lo no GitHub Pages.

Por isso, anos depois, eu fiz uma **versão web** (pasta `docs/`) que reproduz as mesmas telas e regras em HTML, CSS e JavaScript. Ela funciona direto no navegador, sem instalar nada:

- Os dados ficam salvos no próprio navegador (`localStorage`), no lugar do MySQL
- Já vem com os mesmos exercícios e usuários de teste do `BancoDados.sql`
- Os cálculos seguem os do Java, mas com dois bugs corrigidos: o gasto calórico agora usa a altura em centímetros, como pede a fórmula, e o tempo de exercício não dá mais erro quando a frequência é 0

É só abrir o [link do site](https://luccas03x.github.io/FitWeek/). Para rodar localmente, abra o arquivo `docs/index.html` no navegador.

Para testar, use `carlos@email.com` / `senhacarlos` (usuário) ou `admin` / `admin` (administrador).

<p align="center">
  <img src="img/original.png" alt="Telas do programa original em Java Swing: login, menu do usuário, dados do usuário e painel do administrador" width="100%">
  <br>
  <sub>As telas do programa original, em Java Swing</sub>
</p>

## ▶️ Como executar

O programa original precisa de um MySQL rodando na máquina.

1. Instale o **JDK 8 ou superior**, o **Maven** e o **MySQL**.
2. Crie o banco rodando o script `fitweek/BancoDados.sql` ou a classe `dbcreate.dbCreate`.
3. Confira o usuário e a senha do MySQL em `Main.java`, `Usuario.java` e `dbCreate.java`. O projeto espera o usuário `root` com a senha `RootAdmin123`.
4. Abra a pasta `fitweek` na sua IDE e execute a classe `a3.Main`.

## 👤 Minha participação

O projeto foi feito em equipe, e a maior parte do código Java entrou pelo repositório do Emanuel, que juntava as contribuições de todos. Minha parte:

- Reescrita do `dbCreate.java`, a classe que monta o ambiente do zero: cria o banco e as tabelas de usuários e exercícios e já cadastra os exercícios e os usuários de teste
- Uso de `CREATE ... IF NOT EXISTS`, para o programa poder ser executado mais de uma vez sem erro

Depois da entrega, eu criei sozinho a **versão web**, para o projeto poder ser aberto pelo GitHub Pages:

- Interface nova em HTML, CSS e JavaScript, seguindo as telas e as cores do programa original
- Todas as funções do usuário e do administrador, com os dados guardados no navegador
- Validação dos formulários (altura, peso, idade, senhas iguais e email repetido)
- Correção dos cálculos de gasto calórico e de tempo de exercício
- Layout que também funciona no celular

## 👥 Equipe

| Integrante | GitHub |
|---|---|
| Emanuel Sobral | [@emanuelsobral](https://github.com/emanuelsobral) |
| Amanda Rodrigues | [@Amandiques](https://github.com/Amandiques) |
| Julia Araujo | [@arauujojulia](https://github.com/arauujojulia) |
| Luccas Alberto | [@luccas03x](https://github.com/luccas03x) |
| Felipe Carvalho | [@Carvalho-F5](https://github.com/Carvalho-F5) |
| Vinicius Viscardi | [@ViniViscas](https://github.com/ViniViscas) |
