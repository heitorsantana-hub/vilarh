const express = require("express");
const path = require("path");
const { engine } = require("express-handlebars");
const SessionLogin = require("./src/controllers/SessionLogin.js");
const port = 3000;
const app = express();

// Configurando as views
app.set("views", path.join(__dirname, "src", "views"));
app.engine(
  "handlebars",
  engine({
    partialsDir: [path.join(__dirname, "src", "views", "partials")],
    layoutsDir: path.join(__dirname, "src", "views", "layouts"),
    defaultLayout: "main",
  }),
);
app.set("view engine", "handlebars");

// Configuração de dados do html
app.use(
  express.urlencoded({
    extended: true,
  }),
);
app.use(express.json());

// Configuração de arquivos estáticos
app.use(express.static(path.join(__dirname, "src", "public", "css")));

// Rotas
app.get("/", (req, res) => {
  res.render("login", {
    layout: "llogin",
  });
});

app.get("/login", (req, res) => {
  res.render("admin", {
    layout: "dashboard",
  });
});

app.post("/login/post", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: false,
        message: "Erro ao acessar o Login",
      });
    }
    const result = await SessionLogin.fazerLogin(email, password);

    if (result.sucesso) {
      if (result.role === "ADMIN") {
        return res.status(200).render("admin", {
          layout: "dashboard",
        });
      } else {
        return res.status(200).render("users", {
          layout: "dashboard",
        });
      }
    } else {
      // Falha: Retorna 401 (Não Autorizado) e a mensagem de erro
      return res.status(401).json(result);
    }
  } catch (err) {
    console.error("Erro Crítico na Rota:", erro);
    return res.status(500).json({
      sucesso: false,
      mensagem: "Erro interno no servidor.",
    });
  }
});

app.listen(port, (err) => {
  console.log("Porta rodando");
  if (err) {
    console.log(err);
  }
});
