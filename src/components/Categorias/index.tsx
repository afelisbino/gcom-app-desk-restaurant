import libAxios from "../../libraries/LibAxios";
import tokenSystem from "../../libraries/TokenApp";

interface ProdutoProp {
  pro_id: number;
  pro_nome: string;
  pro_valor_venda: number;
}

interface CategoriaProp {
  cat_id: number;
  cat_nome: string | null;
  buscarProdutos: (data: ProdutoProp[]) => void;
  carregarProdutos: (carregandoProduto: boolean) => void;
}

export function Categorias({
  cat_id,
  cat_nome,
  buscarProdutos,
  carregarProdutos,
}: CategoriaProp) {
  async function pesquisarProdutoCategoria(cat_id: number) {
    carregarProdutos(true);

    await libAxios
      .get<ProdutoProp[]>("product/list", {
        params: {
          cat_id: cat_id,
          Token: tokenSystem,
        },
      })
      .then(({ data }) => {
        buscarProdutos(data);
      })
      .finally(() => carregarProdutos(false));
  }

  return (
    <>
      <button
        type="button"
        className="list-group-item list-group-item-action"
        aria-current="true"
        onClick={() => pesquisarProdutoCategoria(cat_id)}
      >
        {cat_nome}
      </button>
    </>
  );
}
