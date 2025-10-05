const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const Rol = require("./rol.model");

const Usuario = sequelize.define("Usuario", {
  // no definir la clave primaria
  // y la gestiona sequelize
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  rolId:{
    type: DataTypes.INTEGER,
    allowNull: false,
    references:{
        model: Rol,
        key: "id"
    }
  }
});

Usuario.belongsTo(Rol, { foreignKey: 'rolId' });
Rol.hasMany(Usuario, { foreignKey: 'rolId' });

module.exports = Usuario;
