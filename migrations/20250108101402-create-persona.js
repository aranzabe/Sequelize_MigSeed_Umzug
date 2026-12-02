import { Sequelize } from 'sequelize';

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('personas', {
    // id: {
    //   allowNull: false,
    //   autoIncrement: true,
    //   primaryKey: true,
    //   type: Sequelize.INTEGER
    // },
    dni: {
      allowNull: false,
      primaryKey: true,
      type: Sequelize.STRING,
    },
    nombre: {
      type: Sequelize.STRING,
    },
    clave: {
      type: Sequelize.STRING,
    },
    tfno: {
      type: Sequelize.STRING,
    },
    edad: {
      type: Sequelize.INTEGER,
    },
    // createdAt: {
    //   allowNull: false,
    //   type: Sequelize.DATE
    // },
    // updatedAt: {
    //   allowNull: false,
    //   type: Sequelize.DATE
    // }
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('personas');
}
