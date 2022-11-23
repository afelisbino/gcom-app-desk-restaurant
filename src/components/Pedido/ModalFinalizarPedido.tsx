import { useState } from "react";
import { Balcao } from "./TipoPedido/Balcao";
import { Entrega } from "./TipoPedido/Entrega";

interface CarrinhoProp {
  spr_qtd: number;
  pro_id: number;
  pro_nome: string;
  spr_sub_total: number;
}

interface FinalizarPedidoProp {
  valorCompra: number;
  carrinhoCompra: CarrinhoProp[];
}

export function ModalFinalizarPedido({
  valorCompra,
  carrinhoCompra,
}: FinalizarPedidoProp) {
  const [msgAlerta, dispararAlerta] = useState<string | null>(null);

  return (
    <div id="modalFinalizarPedido" className="modal">
      <div className="modal-dialog modal-xl">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Finalizar Pedido</h5>
          </div>
          <div className="modal-body">
            {msgAlerta != null ? (
              <div
                className="alert alert-warning alert-dismissible fade show"
                role="alert"
              >
                <strong>Ops! </strong>
                {msgAlerta}
                <button
                  type="button"
                  className="btn-close"
                  data-bs-dismiss="alert"
                  aria-label="Close"
                  onClick={() => dispararAlerta(null)}
                ></button>
              </div>
            ) : (
              <></>
            )}

            <ul className="nav nav-pills mb-3" id="pills-tab" role="tablist">
              <li className="nav-item" role="presentation">
                <button
                  className="nav-link active"
                  id="pedido-delivery-tab"
                  data-bs-toggle="pill"
                  data-bs-target="#pedido-delivery"
                  type="button"
                  role="tab"
                  aria-controls="pedido-delivery"
                  aria-selected="true"
                >
                  Delivery
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  className="nav-link"
                  id="pedido-local-tab"
                  data-bs-toggle="pill"
                  data-bs-target="#pedido-local"
                  type="button"
                  role="tab"
                  aria-controls="pedido-local"
                  aria-selected="false"
                >
                  Retirada/Mesa
                </button>
              </li>
            </ul>
            <hr />
            <div className="tab-content" id="pills-tabContent">
              <div
                className="tab-pane fade show active"
                id="pedido-delivery"
                role="tabpanel"
                aria-labelledby="pedido-delivery-tab"
                tabIndex={0}
              >
                <Entrega
                  valorCompra={valorCompra}
                  carrinhoCompra={carrinhoCompra}
                  alertar={dispararAlerta}
                />
              </div>
              <div
                className="tab-pane fade"
                id="pedido-local"
                role="tabpanel"
                aria-labelledby="pedido-local-tab"
                tabIndex={0}
              >
                <Balcao
                  valorCompra={valorCompra}
                  carrinhoCompra={carrinhoCompra}
                  alertar={dispararAlerta}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
