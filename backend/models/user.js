"use strict";

const { Model, DataTypes } = require("sequelize");
const bcrypt = require("bcrypt");

const SALT_ROUNDS = 12;

module.exports = (sequelize) => {
  class User extends Model {
    /** Check if a plain-text password matches this user's stored hash */
    async validatePassword(plainPassword) {
      return bcrypt.compare(plainPassword, this.password);
    }

    static associate(models) {
      // define associations here, e.g.:
      // User.hasMany(models.Photo, { foreignKey: "userId" });
    }
  }

  User.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: { msg: "Name cannot be empty" },
          len: { args: [2, 100], msg: "Name must be 2–100 characters" },
        },
      },
      email: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: { msg: "Email address already in use" },
        validate: {
          isEmail: { msg: "Must be a valid email address" },
          notEmpty: { msg: "Email cannot be empty" },
        },
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          notEmpty: { msg: "Password cannot be empty" },
          len: { args: [8, 255], msg: "Password must be at least 8 characters" },
        },
      },
      reset_token: {
        type: DataTypes.STRING(255),
        allowNull: true,
        defaultValue: null,
      },
      reset_token_expiry: {
        type: DataTypes.BIGINT,
        allowNull: true,
        defaultValue: null,
      },
      avatar_key: {
        type: DataTypes.STRING(500),
        allowNull: true,
        defaultValue: null,
      },
    },
    {
      sequelize,
      modelName: "User",
      tableName: "users",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false,
      hooks: {
        beforeCreate: async (user) => {
          user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
        },
        beforeUpdate: async (user) => {
          if (user.changed("password")) {
            user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
          }
        },
      },
    }
  );

  return User;
};
