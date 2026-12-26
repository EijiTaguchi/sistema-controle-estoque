import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  atualizarFornecedor,
  obterFornecedorPorId,
} from "../../../api/fornecedores";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";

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

export default function EditarFornecedor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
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
        const fornecedor = await obterFornecedorPorId(fornecedorId);
        setNome(fornecedor.nome);
        setTelefone(formatarTelefone(fornecedor.telefone));
        setEmail(fornecedor.email);
      } catch {
        setError("Não foi possível carregar o fornecedor.");
      } finally {
        setLoading(false);
      }
    }

    carregarFornecedor();
  }, [id]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const fornecedorId = Number(id);
    if (!Number.isInteger(fornecedorId) || fornecedorId < 1) {
      setError("ID do fornecedor inválido.");
      return;
    }

    if (nome.trim().length < 3) {
      setError("O nome deve possuir pelo menos 3 caracteres.");
      return;
    }

    if (!/^\(\d{2}\)\s\d{4,5}-\d{4}$/.test(telefone)) {
      setError("Informe o telefone no formato (00) 00000-0000.");
      return;
    }

    try {
      setSalvando(true);
      await atualizarFornecedor({
        id: fornecedorId,
        nome: nome.trim(),
        telefone,
        email: email.trim(),
      });

      navigate(`/fornecedores/${fornecedorId}`);
    } catch {
      setError("Não foi possível atualizar o fornecedor.");
    } finally {
      setSalvando(false);
    }
  }

  if (loading) {
    return (
      <p className="text-sm text-muted-foreground">
        Carregando fornecedor...
      </p>
    );
  }

  if (error && !nome) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
        <Button variant="outline" onClick={() => navigate("/fornecedores")}>
          Voltar
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Editar Fornecedor</h1>
        <p className="text-sm text-muted-foreground">
          Atualize as informações do fornecedor.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informações do fornecedor</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <div className="space-y-2">
              <Label htmlFor="nome">Nome</Label>
              <Input
                id="nome"
                value={nome}
                onChange={(event) => setNome(event.target.value)}
                minLength={3}
                maxLength={100}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone">Telefone</Label>
              <Input
                id="telefone"
                type="tel"
                value={telefone}
                onChange={(event) => setTelefone(event.target.value)}
                placeholder="(00) 00000-0000"
                maxLength={15}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/fornecedores/${id}`)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar alterações"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}