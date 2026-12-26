import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  desativarFornecedor,
  obterFornecedorPorId,
  type Fornecedor,
} from "../../../api/fornecedores";
import { PageHeader } from "../../../components/layouts/PageHeader";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";

function formatarCnpj(cnpj: string) {
  const digitos = cnpj.replace(/\D/g, "");
  if (digitos.length !== 14) return cnpj;

  return digitos.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5"
  );
}

function formatarTelefone(telefone: string) {
  const digitos = telefone.replace(/\D/g, "");
  const ddd = digitos.slice(0, 2);
  const numero = digitos.slice(2);

  if (numero.length === 9) {
    return `(${ddd}) ${numero.slice(0, 5)}-${numero.slice(5)}`;
  }

  if (numero.length === 8) {
    return `(${ddd}) ${numero.slice(0, 4)}-${numero.slice(4)}`;
  }

  return telefone;
}

export default function DetalhesFornecedor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [fornecedor, setFornecedor] = useState<Fornecedor | null>(null);
  const [loading, setLoading] = useState(true);
  const [desativando, setDesativando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function carregarFornecedor() {
      const fornecedorId = Number(id);

      if (!id || !Number.isInteger(fornecedorId) || fornecedorId < 1) {
        setError("ID do fornecedor inválido.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        const data = await obterFornecedorPorId(fornecedorId);
        setFornecedor(data);
      } catch {
        setError("Não foi possível carregar o fornecedor.");
      } finally {
        setLoading(false);
      }
    }

    carregarFornecedor();
  }, [id]);

  async function handleDesativar() {
    if (!fornecedor) return;

    const confirmar = window.confirm(
      `Deseja realmente desativar o fornecedor "${fornecedor.nome}"?`
    );
    if (!confirmar) return;

    try {
      setDesativando(true);
      setError("");
      await desativarFornecedor(fornecedor.id);
      navigate("/fornecedores");
    } catch {
      setError("Não foi possível desativar o fornecedor.");
    } finally {
      setDesativando(false);
    }
  }

  if (loading) {
    return (
      <p className="text-sm text-muted-foreground">
        Carregando fornecedor...
      </p>
    );
  }

  if (!fornecedor) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-destructive" role="alert">
          {error || "Fornecedor não encontrado."}
        </p>
        <Button variant="outline" onClick={() => navigate("/fornecedores")}>
          Voltar para fornecedores
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Fornecedor #${fornecedor.id}`}
        description="Visualize as informações do fornecedor."
      >
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(`/fornecedores/${fornecedor.id}/editar`)}
          >
            Editar
          </Button>
          <Button
            variant="destructive"
            onClick={handleDesativar}
            disabled={desativando}
          >
            {desativando ? "Desativando..." : "Desativar"}
          </Button>
          <Button variant="outline" onClick={() => navigate("/fornecedores")}>
            Voltar
          </Button>
        </div>
      </PageHeader>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{fornecedor.nome}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Nome</p>
              <p className="font-medium">{fornecedor.nome}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">CNPJ</p>
              <p className="font-medium">{formatarCnpj(fornecedor.cnpj)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">E-mail</p>
              <p className="font-medium">{fornecedor.email || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Telefone</p>
              <p className="font-medium">
                {formatarTelefone(fornecedor.telefone)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}