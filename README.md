# Migrations y seeders en Sequelize con Umzug (ESM)

## 1️⃣ INSTALACIÓN Y CONFIGURACIÓN

### Instala dependencias

```bash
npm install sequelize mysql2 dotenv
npm install --save-dev umzug
```

- `sequelize` → ORM principal
- `mysql2` → driver de MySQL (cambia según tu BD: `pg` para PostgreSQL, `sqlite3` para SQLite)
- `umzug` → ejecutor de migraciones/seeders agnóstico al framework, compatible con ESM
- `dotenv` → para manejar variables de entorno

### Proyecto ESM

El proyecto usa `"type": "module"`, por lo que las migraciones, seeders y factories están en `.js` con sintaxis ESM (`import`/`export`).

---

## 2️⃣ CONFIGURACIÓN DE LA BD

Crea archivo `config/config.js`:

```jsx
import dotenv from 'dotenv';

dotenv.config();

export default {
  development: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DEV,
    host: process.env.HOST,
    dialect: process.env.DB_DIALECT,
  },
  test: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_TEST,
    host: process.env.HOST,
    dialect: process.env.DB_DIALECT,
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_PROD,
    host: process.env.HOST,
    dialect: process.env.DB_DIALECT,
  },
};
```

Y `.env`:

```jsx
PORT="9090"

DB_USER="fernando"
DB_PASSWORD="Chubaca2024"
DB_URL="localhost"
DB_PORT=3306

DB_DEV="Sequelize_dev"
DB_PROD="Sequelize_prod"
DB_TEST="Sequelize_test"

DB_DIALECT="mysql"
DB_HOST="localhost"
DB_PORT=3306
DB_MAXCONNECTIONS=5

# NODE_ENV=production
# NODE_ENV=test
NODE_ENV=development
```

---

## 3️⃣ CONFIGURAR UMZUG

Crea `database/umzug.js` para configurar migraciones y seeders:

```js
import { Umzug, SequelizeStorage } from 'umzug';
import db from './connection.js';

export const migrator = new Umzug({
  migrations: { glob: 'migrations/*.js' },
  context: db.getQueryInterface(),
  storage: new SequelizeStorage({
    sequelize: db,
    modelName: 'SequelizeMeta',
    tableName: 'SequelizeMeta',
  }),
  logger: console,
});

export const seeder = new Umzug({
  migrations: { glob: 'seeders/*.js' },
  context: db.getQueryInterface(),
  storage: new SequelizeStorage({
    sequelize: db,
    modelName: 'SequelizeData',
    tableName: 'SequelizeData',
  }),
  logger: console,
});
```

Y los runners CLI `database/migrate.js` y `database/seed.js`:

```js
import { migrator } from './umzug.js';

migrator.runAsCLI().then(() => process.exit(0)).catch((err) => {
  console.error(err);
  process.exit(1);
});
```

```js
import { seeder } from './umzug.js';

seeder.runAsCLI().then(() => process.exit(0)).catch((err) => {
  console.error(err);
  process.exit(1);
});
```

## 4️⃣ CREAR MIGRACIONES

Crea archivos en `migrations/` con nombre ordenable, por ejemplo `20250108101402-create-persona.js`.

### Ejemplo migración tabla `personas`

```js
import { Sequelize } from 'sequelize';

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('personas', {
    dni: {
      allowNull: false,
      primaryKey: true,
      type: Sequelize.STRING,
    },
    nombre: { type: Sequelize.STRING },
    clave: { type: Sequelize.STRING },
    tfno: { type: Sequelize.STRING },
    edad: { type: Sequelize.INTEGER },
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('personas');
}
```

Roles:

```js
import { Sequelize } from 'sequelize';

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('roles', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER,
    },
    descripcion: { type: Sequelize.STRING },
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('roles');
}
```

Roles asignados:

```js
import { Sequelize } from 'sequelize';

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('rolesasignados', {
    idra: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER,
    },
    dni_persona: {
      type: Sequelize.STRING,
      references: { model: { tableName: 'personas' }, key: 'dni' },
      allowNull: false,
    },
    id_rol: {
      type: Sequelize.INTEGER,
      references: { model: { tableName: 'roles' }, key: 'id' },
      allowNull: false,
    },
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('rolesasignados');
}
```

**Ejecutar migraciones:**

```bash
npm run migrate
```

## 5️⃣ CREAR SEEDERS

Crea archivos en `seeders/` con nombre ordenable, por ejemplo `20250113211750-user_seeder.js`.

### Ejemplo seeder con generación de datos

```js
import { genUsers } from '../factories/userFactory.js';

export async function up({ context: queryInterface }) {
  const usuariosGenerados = await genUsers(4);
  await queryInterface.bulkInsert('personas', usuariosGenerados, {});
}

export async function down({ context: queryInterface }) {
  await queryInterface.bulkDelete('personas', null, {});
}
```

- `bulkInsert` → inserta muchos registros a la vez
- `bulkDelete` → elimina registros (para revertir el seeder)

---

## 6️⃣ FACTORY PARA GENERAR DATOS (opcional)

`factories/userFactory.js`:

```js
import bcrypt from 'bcrypt';
import { faker, fakerES } from '@faker-js/faker';

export const genUsers = async (ctos = 1) => {
  const usersGen = [];
  for (let i = 1; i <= ctos; i++) {
    usersGen.push({
      dni: fakerES.string.uuid(),
      nombre: fakerES.person.fullName(),
      clave: await bcrypt.hash('1234', 10),
      tfno: faker.phone.number(),
      edad: faker.number.int({ min: 18, max: 80 }),
    });
  }
  return usersGen;
};
```

Quedando el seeder:

```js
import { genUsers } from '../factories/userFactory.js';

export async function up({ context: queryInterface }) {
  const users = await genUsers(10); // genera 10 personas
  await queryInterface.bulkInsert('personas', users, {});
}

export async function down({ context: queryInterface }) {
  await queryInterface.bulkDelete('personas', null, {});
}
```

## 7️⃣ COMANDOS ÚTILES

| Comando | Descripción |
| --- | --- |
| `npm run migrate` | Ejecuta todas las migraciones pendientes |
| `npm run migrate:down` | Deshace la última migración |
| `npm run migrate:pending` | Lista migraciones pendientes |
| `npm run migrate:executed` | Lista migraciones ejecutadas |
| `npm run seed` | Ejecuta todos los seeders pendientes |
| `npm run seed:down` | Deshace el último seeder |
| `npm run seed:pending` | Lista seeders pendientes |
| `npm run seed:executed` | Lista seeders ejecutados |
| `node database/migrate.js down --to 0` | Revierte todas las migraciones |
| `node database/seed.js down --to 0` | Revierte todos los seeders |