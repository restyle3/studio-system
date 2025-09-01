Studio System - Backend
<p align="center"> <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a> </p>

Backend desenvolvido em NestJS
 com PostgreSQL e MinIO/S3 para gestão de clientes e documentos do estúdio.

🚀 Tecnologias

NestJS
 (framework Node.js)

PostgreSQL
 (base de dados)

TypeORM
 (ORM)

MinIO
 / S3 (armazenamento de documentos)

Docker
 (desenvolvimento local)

📦 Instalação
# instalar dependências
pnpm install

⚙️ Configuração

Copiar o ficheiro de exemplo de variáveis de ambiente:

cp .env.example .env


Editar o .env com as credenciais da tua máquina (base de dados, S3, etc).
Exemplo para gerar a chave DOCS_AES_KEY (necessária para encriptação de documentos):

openssl rand -base64 32

🛠️ Scripts disponíveis
# desenvolvimento
pnpm run start:dev

# produção
pnpm run start:prod

# testes unitários
pnpm run test

# testes end-to-end
pnpm run test:e2e

# cobertura de testes
pnpm run test:cov

🗄️ Base de Dados

Por defeito, o projeto usa PostgreSQL.
As credenciais são definidas no .env:

DB_HOST=localhost
DB_PORT=5432
DB_USER=studio
DB_PASS=studio
DB_NAME=studio


Podes também usar DATABASE_URL como alternativa.

📂 Estrutura básica
src/
 ├── modules/        # Módulos organizados por domínio
 ├── entities/       # Entidades TypeORM
 ├── controllers/    # Controladores HTTP
 ├── services/       # Serviços de negócio
 └── main.ts         # ponto de entrada

🚢 Deploy

Usar pnpm run build para gerar a versão de produção.

Variáveis de ambiente devem ser configuradas no servidor (não commits no Git).

O serviço pode ser containerizado com Docker.

📚 Recursos úteis

Documentação NestJS

TypeORM

MinIO Quickstart

📜 Licença

Projeto privado — todos os direitos reservados.