import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../components/layouts/AppLayout";
import Dashboard from "../pages/Dashboard";
import Fornecedores from "../pages/Fornecedores";
import Login from "../pages/Login";
import Movimentacoes from "../pages/Movimentacoes";
import Perfil from "../pages/Perfil";
import Produtos from "../pages/Produtos";
import Register from "../pages/Register";
import { ProtectedRoute } from "../components/auth/ProtectedRoute";
import DetalhesProduto from "../pages/Produtos/Detalhes";
import EditarProduto from "../pages/Produtos/Editar";
import CriarProduto from "../pages/Produtos/Criar";
import DetalhesFornecedor from "../pages/Fornecedores/Detalhes";
import EditarFornecedor from "../pages/Fornecedores/Editar";
import CriarFornecedor from "../pages/Fornecedores/Criar";


export default function App() {
  return (
    <Routes>

      {/* Rotas públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/registrar" element={<Register />} />

      {/* Rotas protegidas */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/produtos"
            element={<Produtos />}
          />

          <Route
            path="/produtos/:id"
            element={<DetalhesProduto />}
          />

          <Route
            path="/produtos/:id/editar"
            element={<EditarProduto />}
          />

          <Route
            path="/produtos/novo"
            element={<CriarProduto />}
          />
          
          <Route
            path="/fornecedores"
            element={<Fornecedores />}
          />
          <Route
            path="/fornecedores/novo"
            element={<CriarFornecedor />}
          />

          <Route
            path="/fornecedores/:id"
            element={<DetalhesFornecedor />}
          />

          <Route
            path="/fornecedores/:id/editar"
            element={<EditarFornecedor />}
          />

          <Route
            path="/movimentacoes"
            element={<Movimentacoes />}
          />

          <Route
            path="/perfil"
            element={<Perfil />}
          />

        </Route>
      </Route>

      {/* Rota inicial */}
      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />

    </Routes>
  );
}