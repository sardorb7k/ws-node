require("dotenv").config();
const express = require("express");
const path = require("path");
const session = require("express-session");
const SequelizeStore = require("connect-session-sequelize")(session.Store);
const expressLayouts = require("express-ejs-layouts");
const { sequelize, User, Message, Room } = require("./models");
const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const chatRouter = require("./routes/chat");
const http = require("http");
const { ensureAuth } = require("./middlewares/auth");
const WebSocket = require("ws");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts);
app.set("layout", "layout");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const sessionStore = new SequelizeStore({ db: sequelize });
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 },
  })
);

(async () => {
  await sequelize.authenticate();
  await sessionStore.sync();
  await sequelize.sync({ alter: true });
})();

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

app.use(async (req, res, next) => {
  if (["/login", "/register"].includes(req.path)) return next();
  if (req.session && req.session.user) {
    try {
      const rooms = await Room.findAll();
      res.locals.rooms = rooms;
    } catch (err) {
      console.error(err);
      res.locals.rooms = [];
    }
  }
  next();
});

app.get("/", ensureAuth, (req, res) => {
  res.render("index", { title: "Socketly", showSidebar: true });
});
app.use("/", authRouter);
app.use("/profile", profileRouter);
app.use("/chat", chatRouter);

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

wss.on("connection", (ws) => {
  ws.on("message", async (data) => {
    const msg = JSON.parse(data);
    if (!msg.roomId || !msg.userId) return;

    await Message.create({
      content: msg.text,
      roomId: msg.roomId,
      senderId: msg.userId,
    });

    const user = await User.findByPk(msg.userId);

    const payload = {
      user: user.username,
      text: msg.text,
      image: user.image || "",
      senderId: msg.userId,
    };

    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(payload));
      }
    });
  });
});

server.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
