import { api } from "./axios";
import type { Produto } from "./produtos";

export type Fornecedor = {
    id: number;
    nome: string;
    cnpj: string;
    email: string;
    telefone: string;
    ativo: boolean;
    Produtos: Produto[];
}

export type FornecedorPaginado = {
    dados: Fornecedor[];
    pagina: number;
    tamanhoPagina: number;
    totalRegistros: number;
    totalPaginas: number;
}

export async function listarFornecedores(
    busca = "",
    pagina = 1,
    tamanhoPagina = 10
): Promise<FornecedorPaginado>{
    const response = await api.get("/api/Fornecedor", {
        params: {
            busca,
            pagina,
            tamanhoPagina
        },
    });

    return response.data;
}

export async function obterFornecedorPorId(
    id: number
): Promise<Fornecedor>{
    const response = await api.get(`/api/Fornecedor/${id}`, {
        params:{
            id
        },
    });
    

    return response.data;

}