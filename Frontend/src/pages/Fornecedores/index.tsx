import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../../components/layouts/PageHeader";
import { Button } from "../../components/ui/button";
import { listarFornecedores, type Fornecedor } from "../../api/fornecedores";
import { Input } from "../../components/ui/input";

export default function Fornecedores() {
    const navigate = useNavigate();
    const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
    const [busca, setBusca] = useState("");
    const [pagina, setPagina] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function carregarFornecedores() {
            try {
                setLoading(true);
                setError("");

                const data = await listarFornecedores(
                    busca,
                    pagina,
                    10
                );
                setFornecedores(data.dados);
                setTotalPaginas(data.totalPaginas);
            } catch {
                setError("Não foi possível carregar os fornecedores.");
            } finally {
                setLoading(false);
            }
        }
        carregarFornecedores();
    }, [busca, pagina]);

    return(
        <div className="space-y-6">
      <PageHeader
        title="Fornecedores"
        description="Gerencie os fornecedores cadastrados."
      >
        <Button onClick={() => navigate("/fornecedores/novo")}>
          Adicionar Fornecedor
        </Button>
      </PageHeader>

      <Input
        placeholder="Buscar fornecedor..."
        className="max-w-sm"
        value={busca}
        onChange={(event) => {
          setBusca(event.target.value);
          setPagina(1);
        }}
      />

      {loading && (
        <p className="text-sm text-muted-foreground">
          Carregando fornecedores...
        </p>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}

      {!loading && !error && (
        <>
          <div className="rounded-md border">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left">Fornecedor</th>
                  <th className="px-4 py-3 text-left">CNPJ</th>
                  <th className="px-4 py-3 text-left">E-mail</th>
                  <th className="px-4 py-3 text-left">Telefone</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>

              <tbody>
                {fornecedores.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      Nenhum fornecedor encontrado.
                    </td>
                  </tr>
                ) : (
                  fornecedores.map((fornecedor) => (
                    <tr
                      key={fornecedor.id}
                      className="border-b last:border-0"
                    >
                      <td className="px-4 py-3 font-medium">
                        {fornecedor.nome}
                      </td>
                      <td className="px-4 py-3">{fornecedor.cnpj}</td>
                      <td className="px-4 py-3">{fornecedor.email}</td>
                      <td className="px-4 py-3">{fornecedor.telefone}</td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            navigate(`/fornecedores/${fornecedor.id}`)
                          }
                        >
                          Detalhes
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between pt-4">
            <p className="text-sm text-muted-foreground">
              Página {pagina} de {totalPaginas}
            </p>

            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={pagina === 1}
                onClick={() => setPagina((atual) => atual - 1)}
              >
                Anterior
              </Button>

              <Button
                variant="outline"
                disabled={pagina === totalPaginas}
                onClick={() => setPagina((atual) => atual + 1)}
              >
                Próxima
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
    )
}
