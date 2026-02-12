const supabase = require("../services/supabase.js"); // Seu arquivo de configuração

class SessionLogin {
  async fazerLogin(email, password) {
    console.log(`Tentando logar: ${email}`);

    // PASSO 1: Valida Email e Senha no sistema de Auth do Supabase
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

    if (authError) {
      return { sucesso: false, mensagem: "Email ou senha incorretos." };
    }

    // PASSO 2: Se a senha está certa, agora buscamos o "Crachá" (admin) na sua tabela
    // Supondo que sua tabela se chame 'users' ou 'perfis'
    const { data: userData, error: userError } = await supabase
      .from("users") // <--- Nome da sua tabela personalizada
      .select("admin") // Pega só a coluna admin
      .eq("email", email) // Busca pelo email do usuário logado
      .single(); // Espera apenas um resultado

    console.log("🔍 Debug Tabela:", { userData, userError });

    if (userError || !userData) {
      return {
        sucesso: false,
        mensagem: "Usuário não encontrado na tabela de dados.",
      };
    }

    // PASSO 3: Verifica se é Admin ou Cliente
    if (userData.admin === true) {
      console.log("👑 ADMIN DETECTADO");
      return {
        sucesso: true,
        role: "ADMIN",
        token: authData.session.access_token,
      };
    } else {
      console.log("👤 CLIENTE COMUM DETECTADO");
      return {
        sucesso: true,
        role: "CLIENTE",
        token: authData.session.access_token,
      };
    }
  }
}

module.exports = new SessionLogin();
