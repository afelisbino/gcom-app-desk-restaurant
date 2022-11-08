
interface CarrinhoVendaProps {
  indexItem: number;
  spr_qtd: number;
  spr_sub_total: number;
  pro_nome: string;
  excluirItem: (index: number) => void;
  descontarValor: (valorItem: number) => void;
}

export function Carrinho({
  indexItem,
  spr_qtd,
  spr_sub_total,
  pro_nome,
  excluirItem,
  descontarValor
}: CarrinhoVendaProps) {

  function removerItemCarrinho(index: number, valorItem: number){
    excluirItem(index);

    descontarValor(valorItem);
  }

  return (
    <>
      <li
        key={indexItem}
        className="list-group-item d-flex justify-content-between align-items-start"
      >
        <div className="ms-2 me-auto">
          <div className="fw-bold">
            {pro_nome + " - R$" + spr_sub_total.toFixed(2)}
          </div>
          <button
            type="button"
            className="btn btn-danger shadow mt-2"
            onClick={() => removerItemCarrinho(indexItem, spr_sub_total)}
          >
            Excluir
          </button>
        </div>
        <span className="badge bg-success rounded-pill">{spr_qtd}</span>
      </li>
    </>
  );
}
