const { Room, Message, User } = require("../models");

exports.createRoom = async (req, res) => {
  const { name } = req.body;
  const room = await Room.create({ name });
  const user = await User.findByPk(req.session.user.id);
  await room.addMember(user);
  res.redirect(`/chat/${room.id}`);
};

exports.getRoom = async (req, res) => {
  const room = await Room.findByPk(req.params.id, {
    include: [
      {
        model: Message,
        as: "messages",
        include: [{ model: User, as: "sender", attributes: ["username"] }],
        order: [["createdAt", "ASC"]],
      },
      {
        model: User,
        as: "members",
        attributes: ["id", "username"],
      },
    ],
  });

  if (!room) return res.redirect("/chat");

  res.render("chat/room", {
    title: room.name,
    room,
    currentUser: req.session.user,
  });
};
