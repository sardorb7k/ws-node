const sequelize = require("../config/db");
const UserModel = require("./user");
const RoomModel = require("./room");
const MessageModel = require("./message");

const User = UserModel(sequelize);
const Room = RoomModel(sequelize);
const Message = MessageModel(sequelize);

// User ↔ Room (many-to-many)
Room.belongsToMany(User, { through: "RoomMembers", as: "members" });
User.belongsToMany(Room, { through: "RoomMembers", as: "rooms" });

// Room ↔ Message (one-to-many)
Room.hasMany(Message, {
  as: "messages",
  foreignKey: "roomId",
  onDelete: "CASCADE",
});
Message.belongsTo(Room, { foreignKey: "roomId", as: "room" });

// User ↔ Message (one-to-many)
User.hasMany(Message, { as: "sentMessages", foreignKey: "senderId" });
Message.belongsTo(User, { foreignKey: "senderId", as: "sender" });

module.exports = {
  sequelize,
  User,
  Room,
  Message,
};
