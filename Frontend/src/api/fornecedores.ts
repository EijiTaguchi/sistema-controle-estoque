import { api } from "./axios";

export type Fornecedor = {
    id: number;
    nome: string;
    cnpj: string;
    email: string;
    telefone: string;
}

export type FornecedorPaginado = {
    dados: Fornecedor[];
    pagina: number;
    tamanhoPagina: number;
    totalRegistros: number;
    totalPaginas: number;
}

export type AtualizarFornecedor = {
    id: number;
    nome: string;
    telefone: string;
    email: string;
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

export async function criarFornecedor(
    data :{
        nome: string;
        cnpj: string;
        email: string;
        telefone: string;
    }): Promise<Fornecedor>{
    const response = await api.post("/api/Fornecedor", data);

    return response.data;
}

export async function atualizarFornecedor(
    data: AtualizarFornecedor
): Promise<Fornecedor> {
    const response = await api.put(`/api/Fornecedor/${data.id}`, data);
    return response.data;
}

export async function desativarFornecedor(
    id: number
): Promise<Fornecedor> {
    const response = await api.patch(`/api/Fornecedor/${id}/desativar`);
    return response.data;
}