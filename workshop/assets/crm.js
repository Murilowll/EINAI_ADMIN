/* Envio da inscrição para o CRM ADM da EINAI (Firebase, projeto einia-21bc1).
   Grava na coleção "workshop_inscricoes", que a aba Operações > Workshop do painel lê.
   O formulário chama window.EINAI_CRM.enviar({ nome, whatsapp }). */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// Mesma configuração pública usada em ser.html e introducao-pnl.html.
const app = initializeApp({
  apiKey: "AIzaSyCWughEoZ0eUB6298L9kpe-u1mzBuV3p3k",
  authDomain: "einia-21bc1.firebaseapp.com",
  projectId: "einia-21bc1",
  storageBucket: "einia-21bc1.firebasestorage.app",
  messagingSenderId: "803375582521",
  appId: "1:803375582521:web:284b60e3b2960e0b7c6ce8"
}, "workshop");
const db = getFirestore(app);

const COLECAO = "workshop_inscricoes";
const EVENTO = "workshop-2026-11-18";

window.EINAI_CRM = {
  enviar: function (d) {
    const nome = String(d.nome || "").trim().slice(0, 120);
    const telefone = String(d.whatsapp || "").replace(/\D/g, "").slice(0, 11);
    if (nome.length < 2 || telefone.length < 10) return Promise.reject(new Error("dados inválidos"));
    return addDoc(collection(db, COLECAO), {
      nome: nome,
      telefone: telefone,
      evento: EVENTO,
      origem: "landing-page",
      createdAt: new Date().toISOString()
    });
  }
};
