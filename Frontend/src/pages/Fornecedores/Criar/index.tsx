import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { criarFornecedor } from "../../../api/fornecedores";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";

export default function CriarFornecedor() {
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (nome.trim().length < 3) {
      setError("O nome deve possuir pelo menos 3 caracteres.");
      return;
    }

    if (!/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/.test(cnpj)) {
      setError("Informe o CNPJ no formato 00.000.000/0000-00.");
      return;
    }

    if (!/^\(\d{2}\)\s\d{4,5}-\d{4}$/.test(telefone)) {
      setError("Informe o telefone no formato (00) 00000-0000.");
      return;
    }

    try {
      setSalvando(true);
      const fornecedor = await criarFornecedor({
        nome: nome.trim(),
        cnpj,
        email: email.trim(),
        telefone,
      });

      navigate(`/fornecedores/${fornecedor.id}`);
    } catch {
      setError("Não foi possível criar o fornecedor.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Novo Fornecedor</h1>
        <p className="text-sm text-muted-foreground">
          Cadastre um novo fornecedor.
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
              <Label htmlFor="cnpj">CNPJ</Label>
              <Input
                id="cnpj"
                value={cnpj}
                onChange={(event) => setCnpj(event.target.value)}
                placeholder="00.000.000/0000-00"
                maxLength={18}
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

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/fornecedores")}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={salvando}>
                {salvando ? "Salvando..." : "Criar fornecedor"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}