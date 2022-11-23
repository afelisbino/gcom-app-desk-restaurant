import { useEffect, useState } from "react";
import { Carrinho } from "./components/Carrinho";
import { Categorias } from "./components/Categorias";
import { Placeholders } from "./components/Loading/Placehoders";
import { Spiner } from "./components/Loading/Spiner";
import { Produtos } from "./components/Produtos";
import { ModalFinalizarPedido } from "./components/Pedido/ModalFinalizarPedido";
import libAxios from "./libraries/LibAxios";
import tokenSystem from "./libraries/TokenApp";

interface CategoriaProp {
  cat_id: number;
  cat_nome: string;
}

interface ProdutoProp {
  pro_id: number;
  pro_nome: string;
  pro_valor_venda: number;
}

interface CarrinhoProp {
  spr_qtd: number;
  pro_id: number;
  pro_nome: string;
  spr_sub_total: number;
}

function App() {
  const [categoria, adicionarCategoria] = useState<CategoriaProp[]>([]);
  const [carregandoCategorias, carregarCategorias] = useState(false);

  const [produto, adicionarProduto] = useState<ProdutoProp[]>([]);
  const [carregandoProduto, carregarProduto] = useState(false);

  const [filtroProdutoCategoria, adicionarFiltroProduto] = useState<
    ProdutoProp[]
  >([]);

  const [filtroCategoria, adicionarFiltroCategoria] = useState<CategoriaProp[]>(
    []
  );

  const [carrinho, adicionarCarrinho] = useState<CarrinhoProp[]>([]);
  const [totalVenda, adicionarTotalVenda] = useState<number>(0.0);

  useEffect(() => {
    listarCategorias();
  }, []);

  async function listarCategorias() {
    carregarCategorias(true);

    await libAxios
      .get<CategoriaProp[]>("categories/list", {
        params: {
          Token: tokenSystem,
        },
      })
      .then(({ data }) => {
        adicionarCategoria(data);
      })
      .finally(() => carregarCategorias(false));
  }

  function filtrarProduto(filtro: string) {
    if (filtro.length === 0) {
      adicionarFiltroProduto([]);
    } else {
      adicionarFiltroProduto(
        produto.filter((el: ProdutoProp) =>
          el["pro_nome"].toLowerCase().includes(filtro.toLowerCase())
        )
      );
    }
  }

  function filtrarCategoria(filtro: string) {
    if (filtro.length === 0) {
      adicionarFiltroCategoria([]);
    } else {
      adicionarFiltroCategoria(
        categoria.filter((el: CategoriaProp) =>
          el["cat_nome"].toLowerCase().includes(filtro.toLowerCase())
        )
      );
    }
  }

  function adicionarItemCarrinho(item: CarrinhoProp) {
    adicionarCarrinho([...carrinho, item]);
  }

  function excluirItemCarrinho(index: number) {
    if (index > -1) {
      carrinho.splice(index, 1);
    }
  }

  function recalcularTotal(subTotalItem: number) {
    let descontoSomaVenda = totalVenda - subTotalItem;

    adicionarTotalVenda(descontoSomaVenda);

    const labelTotalVenda = document.getElementById("ped_total");

    if (labelTotalVenda != null) {
      labelTotalVenda.innerHTML = "R$" + descontoSomaVenda.toFixed(2);
    }
  }

  function calcularTotal(subTotalItem: number) {
    let totalSomaVenda = totalVenda + subTotalItem;

    adicionarTotalVenda(totalSomaVenda);

    const labelTotalVenda = document.getElementById("ped_total");

    if (labelTotalVenda != null) {
      labelTotalVenda.innerHTML = "R$" + totalSomaVenda.toFixed(2);
    }
  }

  return (
    <>
      <div className="container-fluid overflow-hidden h-100">
        <div className="row">
          <div className="col-sm-3 mt-2 mr-2">
            <div className="row">
              <div className="form-floating mb-3">
                <input
                  type="text"
                  className="form-control shadow"
                  id="pesquisarCategoria"
                  placeholder="Filtrar categoria"
                  onChange={(event) => filtrarCategoria(event.target.value)}
                  disabled={categoria.length === 0}
                />
                <label htmlFor="pesquisarCategoria">Filtrar categoria</label>
              </div>
              <ul
                className="list-group list-group-flush overflow-auto"
                style={{ height: "10rem" }}
              >
                {carregandoCategorias ? (
                  <>
                    <Placeholders />
                    <Placeholders />
                    <Placeholders />
                    <Placeholders />
                  </>
                ) : filtroCategoria.length === 0 ? (
                  categoria.map((cat: CategoriaProp) => {
                    return (
                      <Categorias
                        key={cat.cat_id}
                        cat_nome={cat.cat_nome}
                        buscarProdutos={adicionarProduto}
                        carregarProdutos={carregarProduto}
                        cat_id={cat.cat_id}
                      />
                    );
                  })
                ) : (
                  filtroCategoria.map((cat: CategoriaProp) => {
                    return (
                      <Categorias
                        key={cat.cat_id}
                        cat_nome={cat.cat_nome}
                        buscarProdutos={adicionarProduto}
                        carregarProdutos={carregarProduto}
                        cat_id={cat.cat_id}
                      />
                    );
                  })
                )}
              </ul>
            </div>
            <div className="row p-3">
              <h4 className="text-center mb-3">Carrinho</h4>
              <ol
                className="list-group list-group-flush d-inline-block overflow-auto"
                style={{ height: "10rem" }}
              >
                {carrinho.length === 0 ? (
                  <>
                    <hr />
                    <h5 className="text-center">Nenhum item selecionado!</h5>
                  </>
                ) : (
                  carrinho.map((item: CarrinhoProp, index: number) => {
                    return (
                      <Carrinho
                        indexItem={index}
                        spr_qtd={item.spr_qtd}
                        spr_sub_total={item.spr_sub_total}
                        pro_nome={item.pro_nome}
                        excluirItem={excluirItemCarrinho}
                        descontarValor={recalcularTotal}
                      />
                    );
                  })
                )}
              </ol>
            </div>
            <hr />
            <div className="row">
              <div className="d-grid gap-2">
                <h1 id="ped_total" className="text-center">
                  R$ 0.00
                </h1>
              </div>
            </div>
            <hr />
            <div className="row">
              <div className="d-grid gap-2">
                <button
                  className="btn btn-primary shadow btn-block btn-lg"
                  data-bs-toggle="modal"
                  data-bs-target="#modalFinalizarPedido"
                  disabled={totalVenda === 0}
                >
                  Encerrar venda
                </button>
              </div>
            </div>
          </div>
          <div className="col-sm-9 mt-2">
            <div className="row">
              <div className="form-floating mb-3">
                <input
                  type="text"
                  className="form-control shadow"
                  id="pesquisarProduto"
                  placeholder="Filtrar produto"
                  onChange={(event) => filtrarProduto(event.target.value)}
                  disabled={produto.length === 0}
                />
                <label htmlFor="pesquisarProduto">Filtrar produto</label>
              </div>
            </div>
            {carregandoProduto ? (
              <div className="row">
                <Spiner />
              </div>
            ) : filtroProdutoCategoria.length === 0 ? (
              <div className="row overflow-auto" style={{ maxHeight: "38rem" }}>
                {produto.map((prod: ProdutoProp) => {
                  return (
                    <Produtos
                      key={prod.pro_id}
                      pro_nome={prod.pro_nome}
                      pro_id={prod.pro_id}
                      pro_valor={prod.pro_valor_venda}
                      adicionarProduto={adicionarItemCarrinho}
                      somarTotal={calcularTotal}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="row overflow-auto" style={{ maxHeight: "38rem" }}>
                {filtroProdutoCategoria.map((prod: ProdutoProp) => {
                  return (
                    <Produtos
                      key={prod.pro_id}
                      pro_nome={prod.pro_nome}
                      pro_id={prod.pro_id}
                      pro_valor={prod.pro_valor_venda}
                      adicionarProduto={adicionarItemCarrinho}
                      somarTotal={calcularTotal}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      <ModalFinalizarPedido
        valorCompra={totalVenda}
        carrinhoCompra={carrinho}
      />
    </>
  );
}

export default App;
