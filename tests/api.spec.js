// @ts-check
// @ts-nocheck

import { test, expect } from '@playwright/test';
const urlBase='https://serverest.dev'



test('CT-001 Validar o cadastro de um usuário, pelo método POST, sendo admin', async ({ request }) => {
  const endPoint='/usuarios'
  const emailUserGerado=`gabi${Date.now()}@qa.com.br`;

  const response = await request.post(urlBase+endPoint, {
    data:{
      "nome": "Ikaro da Silva",
      "email": emailUserGerado,
      "password": "teste111",
      "administrador": "true"
    }
  });


  // Obter o corpo da resposta
  const responseBody = await response.json();
  console.log('Response Body:', responseBody);


  // validações
  // 1️⃣ Validar status = 201
  expect(response.status()).toBe(201);

  // 2️⃣ Validar Status Text = "Created"
  expect(response.statusText()).toBe("Created");

  // 3️⃣ Validar campo message
  expect(responseBody.message).toBe("Cadastro realizado com sucesso");

  // 4️⃣ Validar que _id possui 16 caracteres e formato usando REGEX
  expect(responseBody._id).toMatch(/^[A-Za-z0-9]{16}$/);
});

test('CT-002 Validar o cadastro de um usuário, pelo método POST, NÃO sendo admin', async ({ request }) => {
  const endPoint='/usuarios'
  const emailUserGeradoCena002=`gabi${Date.now()}@qa.com.br`;

  const response = await request.post(urlBase+endPoint, {
    data:{
      "nome": "Gabiro da Silva",
      "email": emailUserGeradoCena002,
      "password": "teste111",
      "administrador": "false"
    }
  });
  // Obter o corpo da resposta
  const responseBody = await response.json();
  console.log('Response Body:', responseBody);
  // validações
  // 1️⃣ Validar status = 201
  expect(response.status()).toBe(201);

  // 2️⃣ Validar Status Text = "Created"
  expect(response.statusText()).toBe("Created");

  // 3️⃣ Validar campo message
  expect(responseBody.message).toBe("Cadastro realizado com sucesso");

  // 4️⃣ Validar que _id possui 16 caracteres e formato usando REGEX
  expect(responseBody._id).toMatch(/^[A-Za-z0-9]{16}$/);
});

test('CT-003 Validar que NÃO será permitido cadastrar email já existente', async ({ request }) => {
  const emailDuplicado = `gabi${Date.now()}@qa.com.br`;

  // 1️⃣ Primeiro cadastro (deve funcionar)
  const response1 = await request.post(`${urlBase}/usuarios`, {
    data: {
      nome: "Raquel Chain",
      email: emailDuplicado,
      password: "teste111",
      administrador: "false"
    }
  });

  expect(response1.status()).toBe(201);

  // 2️⃣ Segunda tentativa com mesmo email
  const response2 = await request.post(`${urlBase}/usuarios`, {
    data: {
      nome: "Paulinho Faria",
      email: emailDuplicado,
      password: "teste111",
      administrador: "false"
    }
  });

  const body2 = await response2.json();

  // 3️⃣ Validações
  console.log('Response Body:', body2);
  expect(response2.status()).toBe(400);
  expect(body2.message).toBe("Este email já está sendo usado");
});

test('CT-004 Validar que NÃO será possível cadastrar usuário se NÃO informar um nome', async ({ request }) => {
  const endPoint='/usuarios'

  const response = await request.post(urlBase+endPoint, {
    data:{
      "nome": null,
      "email": "gabi3453@qa.com.br",
      "password": "teste111",
      "administrador": "false"
    }
  });
  // Obter o corpo da resposta
  const responseBody = await response.json();
  console.log('Response Body:', responseBody);
  // validações
  // 1️⃣ Validar o Error: response status is 400
  expect(response.status()).toBe(400);

  // 2️⃣ Validar campo message
  expect(responseBody.nome).toBe("nome deve ser uma string");
});

test('CT-005 Validar busca de usuário por nome existente', async ({ request }) => {

  // 1️⃣ Arrange – Criar usuário com nome único
  const nomeBase = `Abigail ${Date.now()}`;
  const email = `abigail_${Date.now()}@qa.com.br`;
  const endPoint='/usuarios'

  const createResponse = await request.post(`${urlBase}/${endPoint}`, {
    data: {
      nome: nomeBase,
      email: email,
      password: "teste111",
      administrador: "true"
    }
  });

  expect(createResponse.status()).toBe(201);
  console.log(nomeBase)

  // 2️⃣ Act – Fazer GET filtrando por nome
  const searchResponse = await request.get(`${urlBase}/usuarios`, {
    params: {
      nome: nomeBase
    }
  });

  const searchBody = await searchResponse.json();

  // 3️⃣ Assert

  // ✔️ Status 200
  expect(searchResponse.status()).toBe(200);

  // ✔️ Quantidade >= 1
  expect(searchBody.quantidade).toBeGreaterThan(0);

  // ✔️ Validar que algum nome contém o nomeBase
  const contemNome = searchBody.usuarios.some(function (u) {
    return u.nome.includes(nomeBase);
  });

  expect(contemNome).toBeTruthy();
});

test('CT-006 Validar busca por nome inexistente', async ({ request }) => {

  // 1️⃣ Arrange – Nome que certamente não existe
  const nomeInexistente = `UsuarioNaoExiste_${Date.now()}`;

  // 2️⃣ Act – Fazer busca
  const response = await request.get(`${urlBase}/usuarios`, {
    params: {
      nome: nomeInexistente
    }
  });

  const body = await response.json();

  // 3️⃣ Assert

  // ✔️ Status 200
  expect(response.status()).toBe(200);

  // ✔️ Quantidade exatamente 0
  expect(body.quantidade).toBe(0);

  // ✔️ usuarios deve ser array vazio
  expect(body.usuarios).toEqual([]);

});

test('CT-007 Validar busca por _id existente', async ({ request }) => {

  // 1️⃣ Criar usuário
  const nome = `Usuario ${Date.now()}`;
  const email = `user${Date.now()}@qa.com.br`;

  const createResponse = await request.post(`${urlBase}/usuarios`, {
    data: {
      nome: nome,
      email: email,
      password: "teste111",
      administrador: "false"
    }
  });

  expect(createResponse.status()).toBe(201);

  const createBody = await createResponse.json();
  const userId = createBody._id;

  // 2️⃣ Buscar pelo _id
  const searchResponse = await request.get(`${urlBase}/usuarios/${userId}`);
  const searchBody = await searchResponse.json();
  
  console.log(`${nome} | ${userId}`)

  // 3️⃣ Validações

  // ✔️ Status 200
  expect(searchResponse.status()).toBe(200);

  // ✔️ Validar que o _id retornado é o mesmo
  expect(searchBody._id).toBe(userId);

  // ✔️ Validar que o nome corresponde
  expect(searchBody.nome).toBe(nome);
});

test('CT-008 Validar busca por _id inexistente', async ({ request }) => {

  // 1️⃣ Criar um id inválido (16 caracteres)
  const idInexistente = 'AAAAAAAAAAAAAAAA';

  // 2️⃣ Fazer busca
  const response = await request.get(`${urlBase}/usuarios/${idInexistente}`);
  const body = await response.json();

  // 3️⃣ Validações

  // ✔️ Status 400
  expect(response.status()).toBe(400);

  // ✔️ Mensagem correta
  expect(body.message).toBe("Usuário não encontrado");
});

test('CT-009 Validar busca de usuários administradores', async ({ request }) => {

  // 1️⃣ Arrange – Criar usuário admin
  const nome = `Admin ${Date.now()}`;
  const email = `admin${Date.now()}@qa.com.br`;

  const createResponse = await request.post(`${urlBase}/usuarios`, {
    data: {
      nome: nome,
      email: email,
      password: "teste111",
      administrador: "true"
    }
  });

  expect(createResponse.status()).toBe(201);

  // 2️⃣ Act – Buscar por administrador=true
  const searchResponse = await request.get(`${urlBase}/usuarios`, {
    params: {
      administrador: "true"
    }
  });

  const searchBody = await searchResponse.json();

  // 3️⃣ Assert

  // ✔️ Status 200
  expect(searchResponse.status()).toBe(200);

  // ✔️ Quantidade maior que zero
  expect(searchBody.quantidade).toBeGreaterThan(0);

  // ✔️ Garantir que pelo menos um usuário retornado é admin
  const existeAdmin = searchBody.usuarios.some(function (u) {
    return u.administrador === "true";
  });

  expect(existeAdmin).toBeTruthy();
});

test('CT-010 Validar busca de usuários NÃO administradores', async ({ request }) => {

  // 1️⃣ Arrange – Criar usuário não admin
  const nome = `User ${Date.now()}`;
  const email = `user${Date.now()}@qa.com.br`;

  const createResponse = await request.post(`${urlBase}/usuarios`, {
    data: {
      nome: nome,
      email: email,
      password: "teste111",
      administrador: "false"
    }
  });

  expect(createResponse.status()).toBe(201);

  // 2️⃣ Act – Buscar por administrador=false
  const searchResponse = await request.get(`${urlBase}/usuarios`, {
    params: {
      administrador: "false"
    }
  });

  const searchBody = await searchResponse.json();

  // 3️⃣ Assert

  // ✔️ Status 200
  expect(searchResponse.status()).toBe(200);

  // ✔️ Quantidade maior que zero
  expect(searchBody.quantidade).toBeGreaterThan(0);

  // ✔️ Garantir que pelo menos um usuário retornado é não admin
  const existeNaoAdmin = searchBody.usuarios.some(function (u) {
    return u.administrador === "false";
  });

  expect(existeNaoAdmin).toBeTruthy();
});

test('CT-011 Validar login com usuário ADMIN e validar o token - JWT profissionalmente', async ({ request }) => {

  // ========================
  // Arrange — Criar usuário admin
  // ========================

  const email = `admin${Date.now()}@qa.com.br`;
  const password = "teste123";

  const createResponse = await request.post(`${urlBase}/usuarios`, {
    data: {
      nome: "Admin Test JWT",
      email: email,
      password: password,
      administrador: "true"
    }
  });

  expect(createResponse.status()).toBe(201);

  // ========================
  // Act — Fazer login
  // ========================

  const loginResponse = await request.post(`${urlBase}/login`, {
    data: {
      email: email,
      password: password
    }
  });

  const loginBody = await loginResponse.json();

  // ========================
  // Assert — validações básicas
  // ========================

  expect(loginResponse.status()).toBe(200);

  expect(loginBody.message).toBe("Login realizado com sucesso");

  expect(loginBody.authorization).toBeDefined();

  expect(loginBody.authorization.startsWith("Bearer ")).toBeTruthy();

  // ========================
  // Assert — validação profissional do JWT
  // ========================

  const token = loginBody.authorization.replace("Bearer ", "");

  // ✔️ Estrutura
  const parts = token.split('.');

  expect(parts.length).toBe(3);

  const header = JSON.parse(
    Buffer.from(parts[0], 'base64').toString('utf8')
  );

  const payload = JSON.parse(
    Buffer.from(parts[1], 'base64').toString('utf8')
  );

  // ========================
  // Validar HEADER
  // ========================

  expect(header.alg).toBe("HS256");
  expect(header.typ).toBe("JWT");

  // ========================
  // Validar PAYLOAD
  // ========================

  expect(payload.email).toBe(email);

  expect(payload.iat).toBeDefined();
  expect(payload.exp).toBeDefined();

  expect(typeof payload.iat).toBe("number");
  expect(typeof payload.exp).toBe("number");

  // exp deve ser maior que iat
  expect(payload.exp).toBeGreaterThan(payload.iat);

  // token não expirado
  const now = Math.floor(Date.now() / 1000);

  expect(payload.exp).toBeGreaterThan(now);

  console.log("JWT Header:", header);
  console.log("JWT Payload:", payload);
});

test('CT-012 Validar login com usuário NÃO ADMIN e validar o token - JWT profissionalmente', async ({ request }) => {

  // ========================
  // Arrange — Criar usuário NÃO admin
  // ========================

  const email = `user${Date.now()}@qa.com.br`;
  const password = "teste123";

  const createResponse = await request.post(`${urlBase}/usuarios`, {
    data: {
      nome: "User Test Non Admin",
      email: email,
      password: password,
      administrador: "false"
    }
  });

  expect(createResponse.status()).toBe(201);

  // ========================
  // Act — Fazer login
  // ========================

  const loginResponse = await request.post(`${urlBase}/login`, {
    data: {
      email: email,
      password: password
    }
  });

  const loginBody = await loginResponse.json();

  // ========================
  // Assert — validações básicas
  // ========================

  expect(loginResponse.status()).toBe(200);

  expect(loginBody.message).toBe("Login realizado com sucesso");

  expect(loginBody.authorization).toBeDefined();

  expect(loginBody.authorization.startsWith("Bearer ")).toBeTruthy();

  // ========================
  // Assert — validação profissional do JWT
  // ========================

  const token = loginBody.authorization.replace("Bearer ", "");

  // ✔️ validar estrutura
  const parts = token.split('.');

  expect(parts.length).toBe(3);

  // ✔️ decodificar header
  const header = JSON.parse(
    Buffer.from(parts[0], 'base64').toString('utf8')
  );

  // ✔️ decodificar payload
  const payload = JSON.parse(
    Buffer.from(parts[1], 'base64').toString('utf8')
  );

  // ========================
  // Validar HEADER
  // ========================

  expect(header.alg).toBe("HS256");
  expect(header.typ).toBe("JWT");

  // ========================
  // Validar PAYLOAD
  // ========================

  expect(payload.email).toBe(email);

  expect(payload.iat).toBeDefined();
  expect(payload.exp).toBeDefined();

  expect(typeof payload.iat).toBe("number");
  expect(typeof payload.exp).toBe("number");

  // ✔️ exp maior que iat
  expect(payload.exp).toBeGreaterThan(payload.iat);

  // ✔️ token não expirado
  const now = Math.floor(Date.now() / 1000);

  expect(payload.exp).toBeGreaterThan(now);

  // ========================
  // Logs úteis (opcional)
  // ========================

  console.log("JWT Header:", header);
  console.log("JWT Payload:", payload);
});

test('CT-013 Validar que NÃO será possível fazer login com email não cadastrado', async ({ request }) => {

  // ========================
  // Arrange
  // Criar email que NÃO existe
  // ========================

  const emailNaoCadastrado = `naoexiste${Date.now()}@qa.com.br`;
  const password = "teste123";

  // ========================
  // Act
  // Tentar fazer login
  // ========================

  const loginResponse = await request.post(`${urlBase}/login`, {
    data: {
      email: emailNaoCadastrado,
      password: password
    }
  });

  const loginBody = await loginResponse.json();

  console.log("Response Body:", loginBody);

  // ========================
  // Assert
  // ========================

  // ✔️ Validar status HTTP
  expect(loginResponse.status()).toBe(401);

  // ✔️ Validar mensagem de erro
  expect(loginBody.message).toBe("Email e/ou senha inválidos");

  // ✔️ Validar que NÃO existe token
  expect(loginBody.authorization).toBeUndefined();

});

test('CT-014 Validar que NÃO será possível fazer login com senha incorreta', async ({ request }) => {

  // Arrange
  const email = `user${Date.now()}@qa.com.br`;

  await request.post(`${urlBase}/usuarios`, {
    data: {
      nome: "User Test",
      email: email,
      password: "senhaCorreta",
      administrador: "false"
    }
  });

  // Act
  const loginResponse = await request.post(`${urlBase}/login`, {
    data: {
      email: email,
      password: "senhaErrada"
    }
  });

  const body = await loginResponse.json();

  // Assert
  expect(loginResponse.status()).toBe(401);
  expect(body.message).toBe("Email e/ou senha inválidos");
  expect(body.authorization).toBeUndefined();

});

test('CT-014 Validar cadastro de produto com sucesso', async ({ request }) => {

  // ========================
  // Arrange
  // Criar usuário admin
  // ========================

  const email = `admin${Date.now()}@qa.com.br`;
  const password = "teste123";

  const createUserResponse = await request.post(`${urlBase}/usuarios`, {
    data: {
      nome: "Admin Produto",
      email: email,
      password: password,
      administrador: "true"
    }
  });

  expect(createUserResponse.status()).toBe(201);

  // ========================
  // Arrange
  // Fazer login e obter token
  // ========================

  const loginResponse = await request.post(`${urlBase}/login`, {
    data: {
      email: email,
      password: password
    }
  });

  const loginBody = await loginResponse.json();

  expect(loginResponse.status()).toBe(200);

  const token = loginBody.authorization;

  expect(token).toBeDefined();
  expect(token.startsWith("Bearer ")).toBeTruthy();

  // ========================
  // Act
  // Cadastrar produto
  // ========================

  const produtoNome = `Logitech MX Vertical ${Date.now()}`;
  console.log(produtoNome)
  const createProductResponse = await request.post(`${urlBase}/produtos`, {

    headers: {
      Authorization: token
    },

    data: {
      nome: produtoNome,
      preco: 470,
      descricao: "Mouse",
      quantidade: 381
    }

  });

  const productBody = await createProductResponse.json();

  console.log("Product Response:", productBody);

  // ========================
  // Assert
  // ========================

  // ✔️ Status
  expect(createProductResponse.status()).toBe(201);

  // ✔️ Status Text
  expect(createProductResponse.statusText()).toBe("Created");

  // ✔️ Message
  expect(productBody.message).toBe("Cadastro realizado com sucesso");

  // ✔️ _id existe
  expect(productBody._id).toBeDefined();

  // ✔️ _id tem 16 caracteres
  expect(productBody._id).toHaveLength(16);

  // ✔️ _id é string
  expect(typeof productBody._id).toBe("string");

});

test('CT-015 Validar exclusão de produto com sucesso', async ({ request }) => {
  /*

  
  */

  // ========================
  // Arrange
  // Criar usuário admin
  // ========================

  const email = `admin${Date.now()}@qa.com.br`;
  const password = "teste123";

  const createUserResponse = await request.post(`${urlBase}/usuarios`, {
    data: {
      nome: "Admin Delete Produto",
      email,
      password,
      administrador: "true"
    }
  });

  expect(createUserResponse.status()).toBe(201);

  // ========================
  // Arrange
  // Login para obter token
  // ========================

  const loginResponse = await request.post(`${urlBase}/login`, {
    data: {
      email,
      password
    }
  });

  const loginBody = await loginResponse.json();

  expect(loginResponse.status()).toBe(200);

  const token = loginBody.authorization;

  expect(token).toBeDefined();

  // ========================
  // Arrange
  // Criar produto
  // ========================

  const produtoNome = `Produto Delete ${Date.now()}`;

  const createProductResponse = await request.post(`${urlBase}/produtos`, {

    headers: {
      Authorization: token
    },

    data: {
      nome: produtoNome,
      preco: 100,
      descricao: "Produto para exclusão",
      quantidade: 10
    }

  });

  const productBody = await createProductResponse.json();

  expect(createProductResponse.status()).toBe(201);

  const productId = productBody._id;

  expect(productId).toBeDefined();

  console.log("Produto criado ID:", productId);

  // ========================
  // Act
  // Excluir produto
  // ========================

  const deleteResponse = await request.delete(`${urlBase}/produtos/${productId}`, {

    headers: {
      Authorization: token
    }

  });

  const deleteBody = await deleteResponse.json();

  console.log("Delete Response:", deleteBody);

  // ========================
  // Assert
  // ========================

  // ✔️ Status
  expect(deleteResponse.status()).toBe(200);

  // ✔️ Status Text
  expect(deleteResponse.statusText()).toBe("OK");

  // ✔️ Message esperada
  expect(deleteBody.message).toMatch(
    /Registro excluído com sucesso|Nenhum registro excluído/
  );

});