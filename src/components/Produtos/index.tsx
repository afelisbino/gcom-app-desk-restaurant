import { useId, useRef, useState } from "react";

interface CarrinhoProp {
  spr_qtd: number;
  spr_sub_total: number;
  pro_nome: string;
  pro_id: number;
}

interface ProdutoProps {
  pro_id: number;
  pro_nome: string;
  pro_valor: number;
  adicionarProduto: (data: CarrinhoProp) => void;
  somarTotal: (total: number) => void;
}

export function Produtos({
  pro_id,
  pro_nome,
  pro_valor,
  adicionarProduto,
  somarTotal,
}: ProdutoProps) {
  const [qtdItem, adicionaQuatidade] = useState<number>(1);

  function adicionarItemCarrinho(
    nomeProduto: string,
    valorProduto: number,
    codProduto: number
  ) {
    adicionarProduto({
      spr_qtd: qtdItem,
      spr_sub_total: parseFloat((valorProduto * qtdItem).toFixed(2)),
      pro_id: codProduto,
      pro_nome: nomeProduto,
    });

    somarTotal(valorProduto * qtdItem);

    adicionaQuatidade(1);
  }

  return (
    <div className="col-sm-3 my-2">
      <div className="card" style={{ width: "15rem", height: "18rem" }}>
        <div className="card-body">
          <h5 className="card-title text-center">{pro_nome}</h5>
          <h6 className="card-subtitle mb-2 text-muted text-center">
            {"R$" + pro_valor}
          </h6>
          <div className="row">
            <div className="col-12 my-2">
              <label htmlFor="spr_qtd">Quantidade</label>

              <input
                id={"input" + pro_id}
                type="number"
                name="spr_qtd"
                className="form-control inputQtdProduto"
                value={qtdItem}
                defaultValue={1}
                onChange={(event) =>
                  adicionaQuatidade(parseInt(event.target.value))
                }
              />
            </div>
          </div>
        </div>
        <div className="card-body">
          <div className="d-grid gap-2">
            <button
              key={useId()}
              type="button"
              onClick={() => adicionarItemCarrinho(pro_nome, pro_valor, pro_id)}
              className="btn btn-success btn-block shadow"
            >
              Adicionar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
