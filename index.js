// Importa o ApolloServer e a função gql do pacote apollo-server
// ApolloServer: servidor GraphQL que gerencia requisições
// gql: função para definir o schema GraphQL usando template literals
const { ApolloServer, gql } = require('apollo-server');

// ============================================================================
// EXEMPLOS DE QUERIES E MUTATIONS PARA USAR NO APOLLO EXPLORER
// ============================================================================
// Copie e cole estas queries no Apollo Explorer para testar a API
// 
// Query 1 - Buscar todos os usuários:
// query {
//   usuarios {
//     id
//     nome
//     idade
//     ativo
//     compras {
//       id
//       descricao
//       valor
//     }
//   }
// }
//
// Query 2 - Buscar um usuário específico:
// query {
//   usuario(id: "1") {
//     id
//     nome
//     idade
//     ativo
//     compras {
//       id
//       descricao
//       valor
//     }
//   }
// }
//
// Query 3 - Buscar todas as compras:
// query {
//   compras {
//     id
//     descricao
//     valor
//     usuarioId
//   }
// }
//
// Mutation - Criar um novo usuário:
// mutation {
//   criarUsuario(nome: "Novo Usuario", idade: 25) {
//     id
//     nome
//     idade
//     ativo
//   }
// }

// ============================================================================
// SCHEMA GRAPHQL (TYPEDEFS)
// ============================================================================
// Define a estrutura de dados e operações disponíveis na API GraphQL
// O gql é uma template tag que valida a sintaxe GraphQL
const typeDefs = gql`
    # Tipo Usuario: representa um usuário no sistema
    # ! significa que o campo é obrigatório (não pode ser null)
    type Usuario {
        id: ID!                    # ID único do usuário (tipo especial GraphQL para identificadores)
        nome: String!              # Nome do usuário (string obrigatória)
        idade: Int!                # Idade do usuário (número inteiro obrigatório)
        ativo: Boolean!            # Status do usuário (true/false obrigatório)
        compras: [Compra!]!        # Lista de compras do usuário
                                   # [Compra!]! significa: array obrigatório, não pode ser null,
                                   # e cada item do array também não pode ser null
    }

    # Tipo Compra: representa uma compra realizada por um usuário
    type Compra {
        id: ID!                    # ID único da compra
        descricao: String!         # Descrição do produto comprado
        valor: Float!              # Valor da compra (número decimal)
        usuarioId: ID!             # ID do usuário que fez a compra (chave estrangeira)
    }

    # Tipo Query: define as operações de LEITURA (consultas) disponíveis
    # Queries são usadas para buscar dados, não modificam o estado
    type Query {
        usuarios: [Usuario!]!      # Retorna uma lista de todos os usuários
                                   # [Usuario!]! = array obrigatório de usuários obrigatórios
        usuario(id: ID!): Usuario  # Retorna um usuário específico pelo ID
                                   # Retorna Usuario (pode ser null se não encontrar)
        compras: [Compra!]!       # Retorna uma lista de todas as compras
    }

    # Tipo Mutation: define as operações de ESCRITA (modificações) disponíveis
    # Mutations são usadas para criar, atualizar ou deletar dados
    type Mutation {
        # Cria um novo usuário
        # Parâmetros: nome (obrigatório) e idade (obrigatória)
        # Retorna: o usuário criado (obrigatório, sempre retorna um Usuario)
        criarUsuario(nome: String!, idade: Int!): Usuario!
    } 
`;

// ============================================================================
// DADOS EM MEMÓRIA (SIMULANDO UM BANCO DE DADOS)
// ============================================================================
// Em uma aplicação real, esses dados viriam de um banco de dados
// Aqui estamos usando arrays em memória apenas para demonstração

// Array de usuários pré-cadastrados
// Cada objeto representa um usuário com seus dados
const usuarios = [
    { id: "1", nome: 'Logan', idade: 7, ativo: true },
    { id: "2", nome: 'Eevee', idade: 5, ativo: true },
    { id: "3", nome: 'Potter', idade: 2, ativo: false },
    { id: "4", nome: 'Murphy', idade: 1, ativo: true },
];

// Array de compras pré-cadastradas
// usuarioId faz referência ao id do usuário que fez a compra
const compras = [
    { id: "1", descricao: 'Relogio', valor: 100, usuarioId: "1" },
    { id: "2", descricao: 'Celular', valor: 1000, usuarioId: "2" },
    { id: "3", descricao: 'Notebook', valor: 3000, usuarioId: "3" },
    { id: "4", descricao: 'Tablet', valor: 2000, usuarioId: "4" },
];

// ============================================================================
// RESOLVERS (LÓGICA DE NEGÓCIO)
// ============================================================================
// Resolvers são funções que definem COMO os dados são buscados/processados
// Cada campo no schema precisa de um resolver correspondente
// Os resolvers conectam as queries/mutations do schema aos dados reais
const resolvers = {
    // Resolvers para Queries (operações de leitura)
    Query: {
        // Resolver para buscar todos os usuários
        // Retorna o array completo de usuários
        usuarios: () => usuarios,
        
        // Resolver para buscar um usuário específico pelo ID
        // Parâmetros:
        //   _ : objeto parent (não usado em queries raiz)
        //   { id } : argumentos da query (desestruturado para pegar o id)
        usuario: (_, { id }) => {
            // Busca o usuário no array usando find()
            const usuario = usuarios.find((u) => u.id === id);
            // Retorna o usuário encontrado ou null se não existir
            return usuario || null;
        },
        
        // Resolver para buscar todas as compras
        compras: () => compras,
    },
    // Resolvers para Mutations (operações de escrita)
    Mutation: {
        // Resolver para criar um novo usuário
        // Parâmetros:
        //   _ : objeto parent (não usado)
        //   { nome, idade } : argumentos da mutation (desestruturado)
        criarUsuario: (_, { nome, idade }) => {
            // Cria um novo objeto usuário com todos os campos necessários
            const novoUsuario = {
                id: String(usuarios.length + 1),  // Gera um ID único baseado no tamanho do array
                nome,                              // Nome passado como argumento
                idade,                             // Idade passada como argumento
                ativo: true                        // Por padrão, novos usuários são ativos
            };
            // Adiciona o novo usuário ao array
            usuarios.push(novoUsuario);
            // Retorna o usuário criado (conforme especificado no schema)
            return novoUsuario;
        },
    },
    // Resolvers para campos de tipos específicos (Field Resolvers)
    // Esses resolvers são chamados quando um campo específico de um tipo é solicitado
    Usuario: {
        // Resolver para o campo 'compras' do tipo Usuario
        // Este resolver é chamado quando uma query solicita as compras de um usuário
        // Parâmetro: usuario - o objeto usuário atual (parent object)
        compras: (usuario) => {
            // Filtra o array de compras para retornar apenas as compras deste usuário
            // Compara o usuarioId da compra com o id do usuário
            return compras.filter((compra) => compra.usuarioId === usuario.id);
        }
    },
};

// ============================================================================
// CONFIGURAÇÃO E INICIALIZAÇÃO DO SERVIDOR
// ============================================================================
// Cria uma instância do ApolloServer passando o schema (typeDefs) e os resolvers
// O servidor usa essas informações para processar as requisições GraphQL
const servidor = new ApolloServer({ typeDefs, resolvers });

// Inicia o servidor na porta padrão (4000) ou na porta especificada
// listen() retorna uma Promise que resolve quando o servidor está pronto
servidor.listen().then(({ url }) => {
    // Exibe a URL onde o servidor está rodando
    // Geralmente será: http://localhost:4000/
    console.log(`Servidor rodando em ${url}`);
});