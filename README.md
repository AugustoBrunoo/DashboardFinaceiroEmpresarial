<div align="center">
  <img src="./public/logo/rota-bg.png" alt="Rota do Frango Logo" width="150" height="150" />
  <h1>Controle Financeiro | Rota do Frango 🍗</h1>
  <p><strong>Gestão de alto padrão, inteligência de dados e segurança de ponta.</strong></p>
  
  <p>
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Supabase-181818?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  </p>
</div>

---

## 📖 Sobre o Projeto

O **Controle Financeiro da Rota do Frango** é uma Single Page Application (SPA) moderna, desenhada sob medida para proporcionar o gerenciamento ágil e preciso de Entradas, Saídas, Metas Departamentais e Balanços Financeiros.

Saindo do tradicional, a aplicação foi arquitetada com uma estética **Premium Dark Theme (Glassmorphism)**, oferecendo não apenas segurança rigorosa nos dados corporativos, mas também uma interface que valoriza a usabilidade, as micro-interações fluidas e a legibilidade de dados vitais.

---

## ✨ Principais Funcionalidades

- 🔒 **Sistema de Autenticação Robusto**: Segurança em nível corporativo gerenciada pelo Supabase Auth. Rotas rigorosamente protegidas que impedem acessos não autorizados e gerenciamento seguro para troca de senhas.
- 📊 **Dashboard Interativo e Dashboards Analíticos**: Motor de gráficos avançados operando sob `Chart.js`, desenhando curvas matemáticas perfeitas (`tension`) comparando Entradas, Saídas e Balanço Geral em tempo real.
- 💰 **Gestão de Fluxo de Caixa**: 
  - Cadastro modal *Glassmorphic* e gerenciamento CRUD completo de todas as Entradas (Pix, Cartão, Dinheiro) e Saídas da empresa.
  - Tracking dinâmico de atingimento de "Meta Semanal".
- 📄 **Exportação de Relatórios Oficiais**: Gerador nativo e instantâneo de faturamentos em Excel (CSV) ou Arquivo Documental PDF (`jsPDF`) sem necessidade de backend, separados dinamicamente por competência da semana.

---

## 🛠 Tecnologias Utilizadas

Este ecossistema foi construído sobre uma base altamente performática utilizando:

| Categoria | Tecnologias Principais |
| --- | --- |
| **Arquitetura Base** | [React](https://reactjs.org/) + [Vite](https://vitejs.dev/) (Roteamento SPA rápido com `react-router-dom`) |
| **Estilo & UI** | [Tailwind CSS](https://tailwindcss.com/) (Motor de estilo / Blur / Animate-in) + [Lucide React](https://lucide.dev/) (Vetores UI) |
| **Database & Auth** | [Supabase](https://supabase.com/) (PostgreSQL real-time e Autenticação JWT Seguro) |
| **Processamento de Dados**| [Chart.js](https://www.chartjs.org/) + [react-chartjs-2](https://react-chartjs-2.js.org/) (Visão Analítica)|
| **Exportações** | [jsPDF](https://parall.ax/products/jspdf) + [jsPDF-AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) (Motor de Geração PDF) |

---

## 🚀 Como Executar o Projeto Localmente

1. **Clone o repositório** para a sua máquina:
```bash
git clone https://github.com/augustobruno/rotadofrango.git
```

2. **Acesse a pasta do projeto**:
```bash
cd rotadofrango
```

3. **Instale as dependências essenciais**:
```bash
npm install
```

4. **Configuração de Ambiente (Supabase)**:
Crie um arquivo `.env` na raiz do seu projeto contendo as chaves de conexão do seu banco de dados:
```env
VITE_SUPABASE_URL=sua_url_aqui
VITE_SUPABASE_ANON_KEY=sua_chave_aqui
```

5. **Inicie o servidor de desenvolvimento**:
```bash
npm run dev
```
6. O projeto ficará disponível em `http://localhost:5173/`.

---
<div align="center">
  <p>Construído com extrema dedicação à Usabilidade (UX/UI) e Performance. <br>
  Desenvolvido por <strong>Augusto Bruno</strong>.</p>
</div>
