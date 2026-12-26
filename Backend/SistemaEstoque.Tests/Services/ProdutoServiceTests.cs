using System.Reflection;
using backend_sistema_controle_estoque.Dtos.Produtos;
using backend_sistema_controle_estoque.Models;
using backend_sistema_controle_estoque.Repositories.Interfaces;
using backend_sistema_controle_estoque.Services.Implementations;
using Moq;

public class ProdutoServiceTests
{
    private readonly Mock<IProdutoRepository> _produtoRepository = new();
    private readonly ProdutoService _produtoService;

    public ProdutoServiceTests()
    {
        _produtoService = new ProdutoService(_produtoRepository.Object);
    }

    [Fact]
    public async Task CriarProduto_DadosValidos_CriaProdutoERetornaDto()
    {
        var dto = new CriarProdutoDto(" Teclado Mecânico ", " PER-TEC-01 ", 249.90m, 7);
        var fornecedor = CriarFornecedor(7, "Fornecedor de periféricos");
        Produto? produtoAdicionado = null;

        _produtoRepository
            .Setup(repository => repository.BuscarPorSkuAsync(dto.Sku))
            .ReturnsAsync((Produto?)null);
        _produtoRepository
            .Setup(repository => repository.AdicionarAsync(It.IsAny<Produto>()))
            .Callback<Produto>(produto =>
            {
                produtoAdicionado = produto;
                DefinirPropriedade(produto, nameof(Produto.Fornecedor), fornecedor);
            })
            .Returns<Produto>(produto => Task.FromResult(produto));

        var resultado = await _produtoService.CriarProdutoAsync(dto);

        Assert.NotNull(produtoAdicionado);
        Assert.Equal("Teclado Mecânico", produtoAdicionado.Nome);
        Assert.Equal("PER-TEC-01", produtoAdicionado.Sku);
        Assert.Equal(dto.Preco, produtoAdicionado.Preco);
        Assert.Equal(dto.FornecedorId, produtoAdicionado.FornecedorId);
        Assert.Equal(produtoAdicionado.Nome, resultado.Nome);
        Assert.Equal(produtoAdicionado.Sku, resultado.Sku);
        Assert.Equal(dto.Preco, resultado.Preco);
        Assert.Equal(dto.FornecedorId, resultado.FornecedorId);
        Assert.Equal(fornecedor.Nome, resultado.FornecedorNome);
        Assert.Equal(0, resultado.QuantidadeEstoque);
        Assert.True(resultado.Ativo);
        _produtoRepository.Verify(repository => repository.BuscarPorSkuAsync(dto.Sku), Times.Once);
        _produtoRepository.Verify(repository => repository.AdicionarAsync(It.IsAny<Produto>()), Times.Once);
    }

    [Fact]
    public async Task CriarProduto_SkuJaExistente_LancaExcecaoENaoAdiciona()
    {
        const string sku = "PER-TEC-01";
        var dto = new CriarProdutoDto("Teclado", sku, 249.90m, 7);
        _produtoRepository
            .Setup(repository => repository.BuscarPorSkuAsync(sku))
            .ReturnsAsync(CriarProdutoPersistido(1, CriarFornecedor(7, "Fornecedor")));

        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => _produtoService.CriarProdutoAsync(dto));

        Assert.Equal($"Já existe um produto com o SKU '{sku}'.", exception.Message);
        _produtoRepository.Verify(repository => repository.AdicionarAsync(It.IsAny<Produto>()), Times.Never);
    }

    [Theory]
    [MemberData(nameof(DadosInvalidosParaCriacao))]
    public async Task CriarProduto_DadosInvalidos_LancaExcecaoENaoAdiciona(
        string nome,
        string sku,
        decimal preco,
        int fornecedorId)
    {
        var dto = new CriarProdutoDto(nome, sku, preco, fornecedorId);
        _produtoRepository
            .Setup(repository => repository.BuscarPorSkuAsync(sku))
            .ReturnsAsync((Produto?)null);

        await Assert.ThrowsAsync<ArgumentException>(() => _produtoService.CriarProdutoAsync(dto));

        _produtoRepository.Verify(repository => repository.AdicionarAsync(It.IsAny<Produto>()), Times.Never);
    }

    public static IEnumerable<object[]> DadosInvalidosParaCriacao =>
    [
        [" ", "SKU-OK", 10m, 1],
        ["Produto válido", " ", 10m, 1],
        ["Produto válido", "SKU-OK", 0m, 1],
        ["Produto válido", "SKU-OK", -1m, 1],
        ["Produto válido", "SKU-OK", 10m, 0]
    ];

    [Fact]
    public async Task AtualizarProduto_ProdutoExistenteAtualizaCamposERetornaDto()
    {
        var fornecedorAtual = CriarFornecedor(7, "Fornecedor atual");
        var produto = CriarProdutoPersistido(12, fornecedorAtual);
        var dto = new AtualizarProdutoDto(12, "  Mouse Gamer  ", 89.99m, 8);
        _produtoRepository
            .Setup(repository => repository.BuscarPorIdAsync(dto.Id))
            .ReturnsAsync(produto);
        _produtoRepository
            .Setup(repository => repository.AtualizarAsync(produto))
            .ReturnsAsync(produto);

        var resultado = await _produtoService.AtualizarProdutoAsync(dto);

        Assert.Equal("Mouse Gamer", produto.Nome);
        Assert.Equal(dto.Preco, produto.Preco);
        Assert.Equal(dto.FornecedorId, produto.FornecedorId);
        Assert.Equal(produto.Id, resultado.Id);
        Assert.Equal(produto.Nome, resultado.Nome);
        Assert.Equal(produto.Sku, resultado.Sku);
        Assert.Equal(dto.Preco, resultado.Preco);
        Assert.Equal(dto.FornecedorId, resultado.FornecedorId);
        _produtoRepository.Verify(repository => repository.AtualizarAsync(produto), Times.Once);
    }

    [Fact]
    public async Task AtualizarProduto_ProdutoNaoEncontrado_LancaExcecaoENaoAtualiza()
    {
        const int produtoId = 99;
        _produtoRepository
            .Setup(repository => repository.BuscarPorIdAsync(produtoId))
            .ReturnsAsync((Produto?)null);

        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => _produtoService.AtualizarProdutoAsync(
                new AtualizarProdutoDto(produtoId, "Produto válido", 10m, 1)));

        Assert.Equal($"Produto com ID '{produtoId}' não encontrado.", exception.Message);
        _produtoRepository.Verify(repository => repository.AtualizarAsync(It.IsAny<Produto>()), Times.Never);
    }

    [Theory]
    [MemberData(nameof(DadosInvalidosParaAtualizacao))]
    public async Task AtualizarProduto_DadosInvalidos_LancaExcecaoSemPersistir(
        string nome,
        decimal preco,
        int fornecedorId)
    {
        var produto = CriarProdutoPersistido(12, CriarFornecedor(7, "Fornecedor"));
        _produtoRepository
            .Setup(repository => repository.BuscarPorIdAsync(produto.Id))
            .ReturnsAsync(produto);
        var dto = new AtualizarProdutoDto(produto.Id, nome, preco, fornecedorId);

        await Assert.ThrowsAsync<ArgumentException>(() => _produtoService.AtualizarProdutoAsync(dto));

        Assert.Equal("Produto original", produto.Nome);
        Assert.Equal(25m, produto.Preco);
        Assert.Equal(7, produto.FornecedorId);
        _produtoRepository.Verify(repository => repository.AtualizarAsync(It.IsAny<Produto>()), Times.Never);
    }

    public static IEnumerable<object[]> DadosInvalidosParaAtualizacao =>
    [
        [" ", 10m, 1],
        ["Nome válido", 0m, 1],
        ["Nome válido", 10m, 0]
    ];

    [Fact]
    public async Task DesativarProduto_ProdutoAtivo_DesativaEPersiste()
    {
        var produto = CriarProdutoPersistido(12, CriarFornecedor(7, "Fornecedor"));
        _produtoRepository
            .Setup(repository => repository.BuscarPorIdAsync(produto.Id))
            .ReturnsAsync(produto);
        _produtoRepository
            .Setup(repository => repository.DesativarAsync(produto))
            .ReturnsAsync(produto);

        var resultado = await _produtoService.DesativarProdutoAsync(produto.Id);

        Assert.False(produto.Ativo);
        Assert.False(resultado.Ativo);
        Assert.Equal(produto.Id, resultado.Id);
        Assert.Equal(produto.Nome, resultado.Nome);
        _produtoRepository.Verify(repository => repository.DesativarAsync(produto), Times.Once);
    }

    [Fact]
    public async Task DesativarProduto_ProdutoNaoEncontrado_LancaExcecaoENaoPersiste()
    {
        const int produtoId = 99;
        _produtoRepository
            .Setup(repository => repository.BuscarPorIdAsync(produtoId))
            .ReturnsAsync((Produto?)null);

        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => _produtoService.DesativarProdutoAsync(produtoId));

        Assert.Equal($"Produto com ID '{produtoId}' não encontrado.", exception.Message);
        _produtoRepository.Verify(repository => repository.DesativarAsync(It.IsAny<Produto>()), Times.Never);
    }

    [Fact]
    public async Task DesativarProduto_ProdutoJaDesativado_LancaExcecaoENaoPersisteNovamente()
    {
        var produto = CriarProdutoPersistido(12, CriarFornecedor(7, "Fornecedor"));
        produto.Desativar();
        _produtoRepository
            .Setup(repository => repository.BuscarPorIdAsync(produto.Id))
            .ReturnsAsync(produto);

        await Assert.ThrowsAsync<ArgumentException>(() => _produtoService.DesativarProdutoAsync(produto.Id));

        _produtoRepository.Verify(repository => repository.DesativarAsync(It.IsAny<Produto>()), Times.Never);
    }

    [Fact]
    public async Task ListarProdutos_PaginaValida_RetornaRegistrosMapeadosECalculaPaginas()
    {
        var fornecedor = CriarFornecedor(7, "Fornecedor de periféricos");
        var produto1 = CriarProdutoPersistido(1, fornecedor);
        var produto2 = CriarProdutoPersistido(2, fornecedor, "Webcam", "CAM-02", 199m);
        produto1.EntradaEstoque(5);
        produto2.Desativar();
        const string busca = "periférico";
        _produtoRepository
            .Setup(repository => repository.ListarPaginadoAsync(busca, 2, 2))
            .ReturnsAsync(((IReadOnlyCollection<Produto>)[produto1, produto2], 5));

        var resultado = await _produtoService.ListarProdutosAsync(busca, 2, 2);

        var produtos = resultado.Dados.ToArray();
        Assert.Equal(2, produtos.Length);
        Assert.Equal(2, resultado.Pagina);
        Assert.Equal(2, resultado.TamanhoPagina);
        Assert.Equal(5, resultado.TotalRegistros);
        Assert.Equal(3, resultado.TotalPaginas);
        Assert.Equal(5, produtos[0].QuantidadeEstoque);
        Assert.True(produtos[0].Ativo);
        Assert.False(produtos[1].Ativo);
        Assert.All(produtos, item => Assert.Equal(fornecedor.Nome, item.FornecedorNome));
        _produtoRepository.Verify(repository => repository.ListarPaginadoAsync(busca, 2, 2), Times.Once);
    }

    [Theory]
    [InlineData(0, 0, 1, 10)]
    [InlineData(-5, -2, 1, 10)]
    [InlineData(4, 0, 4, 10)]
    [InlineData(4, 150, 4, 100)]
    public async Task ListarProdutos_PaginacaoInvalidaNormalizaParametros(
        int paginaSolicitada,
        int tamanhoSolicitado,
        int paginaEsperada,
        int tamanhoEsperado)
    {
        _produtoRepository
            .Setup(repository => repository.ListarPaginadoAsync(null, paginaEsperada, tamanhoEsperado))
            .ReturnsAsync(((IReadOnlyCollection<Produto>)Array.Empty<Produto>(), 0));

        var resultado = await _produtoService.ListarProdutosAsync(null, paginaSolicitada, tamanhoSolicitado);

        Assert.Equal(paginaEsperada, resultado.Pagina);
        Assert.Equal(tamanhoEsperado, resultado.TamanhoPagina);
        Assert.Empty(resultado.Dados);
        Assert.Equal(0, resultado.TotalRegistros);
        Assert.Equal(0, resultado.TotalPaginas);
        _produtoRepository.Verify(
            repository => repository.ListarPaginadoAsync(null, paginaEsperada, tamanhoEsperado),
            Times.Once);
    }

    [Fact]
    public async Task ObterProdutoPorId_ProdutoExistente_RetornaDtoCompleto()
    {
        var fornecedor = CriarFornecedor(7, "Fornecedor de periféricos");
        var produto = CriarProdutoPersistido(12, fornecedor);
        produto.EntradaEstoque(3);
        _produtoRepository
            .Setup(repository => repository.BuscarPorIdAsync(produto.Id))
            .ReturnsAsync(produto);

        var resultado = await _produtoService.ObterProdutoPorIdAsync(produto.Id);

        Assert.Equal(produto.Id, resultado.Id);
        Assert.Equal(produto.Nome, resultado.Nome);
        Assert.Equal(produto.Sku, resultado.Sku);
        Assert.Equal(produto.Preco, resultado.Preco);
        Assert.Equal(3, resultado.QuantidadeEstoque);
        Assert.True(resultado.Ativo);
        Assert.Equal(produto.FornecedorId, resultado.FornecedorId);
        Assert.Equal(fornecedor.Nome, resultado.FornecedorNome);
        _produtoRepository.Verify(repository => repository.BuscarPorIdAsync(produto.Id), Times.Once);
    }

    [Fact]
    public async Task ObterProdutoPorId_ProdutoNaoEncontrado_LancaExcecao()
    {
        const int produtoId = 99;
        _produtoRepository
            .Setup(repository => repository.BuscarPorIdAsync(produtoId))
            .ReturnsAsync((Produto?)null);

        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => _produtoService.ObterProdutoPorIdAsync(produtoId));

        Assert.Equal($"Produto com ID '{produtoId}' não encontrado.", exception.Message);
    }

    private static Produto CriarProdutoPersistido(
        int id,
        Fornecedor fornecedor,
        string nome = "Produto original",
        string sku = "SKU-ORIGINAL",
        decimal preco = 25m)
    {
        var produto = new Produto(nome, sku, preco, fornecedor.Id);
        DefinirPropriedade(produto, nameof(Produto.Id), id);
        DefinirPropriedade(produto, nameof(Produto.Fornecedor), fornecedor);
        return produto;
    }

    private static Fornecedor CriarFornecedor(int id, string nome)
    {
        var fornecedor = new Fornecedor(nome, "12.345.678/0001-90", "11999999999", "fornecedor@teste.com");
        DefinirPropriedade(fornecedor, nameof(Fornecedor.Id), id);
        return fornecedor;
    }

    private static void DefinirPropriedade<T>(object entidade, string propriedade, T valor)
    {
        var propertyInfo = entidade.GetType().GetProperty(propriedade)
            ?? throw new InvalidOperationException($"A propriedade '{propriedade}' não foi encontrada.");
        propertyInfo.SetValue(entidade, valor);
    }
}
