import { FormEvent, useState } from "react";
import libAxios from "../../../libraries/LibAxios";
import tokenSystem from "../../../libraries/TokenApp";
import { Spiner } from "../../Loading/Spiner";
import { TrocoPedido } from "../TrocoPedido";

interface CarrinhoProp {
  spr_qtd: number;
  pro_id: number;
  pro_nome: string;
  spr_sub_total: number;
}

interface PedidoBalcaoProp {
  valorCompra: number;
  carrinhoCompra: CarrinhoProp[];
  alertar: (msg: string | null) => void;
}

export function Balcao({
  valorCompra,
  carrinhoCompra,
  alertar,
}: PedidoBalcaoProp) {
  const [nomeCliente, informarNome] = useState<string | null>(null);

  const [totalCompra, informarTotalCompra] = useState<number>(0);
  const [totalTroco, informarTroco] = useState<number>(0);

  const [processandoPedido, processarPedido] = useState(false);

  function limparFormulario() {
    informarNome(null);

    Array.from(document.querySelectorAll("input")).forEach(
      (input) => (input.value = "")
    );

    informarTotalCompra(0);
  }

  async function processarVendaBalcao(event: FormEvent) {
    event.preventDefault();
    processarPedido(true);

    const dadosVenda = {
      totalVenda: valorCompra,
      itens: carrinhoCompra,
      trocoCompra: totalTroco,
    };

    const dadosCliente = {
      pes_nome: nomeCliente,
    };

    await libAxios
      .post("pedido/gerar/local", {
        dadosVenda,
        dadosCliente,
        Token: tokenSystem,
      })
      .then((response) => {
        if (response.data.status || response.status) {
          limparFormulario();

          window.location.reload();
        } else {
          alertar(response.data.msg);
        }
      })
      .catch((error) => {
        if (error.response) {
          console.error(error.response);
          alertar(error.response.data.msg);
        } else if (error.request) {
          console.error(error.request);
          alertar("Erro ao processar venda!");
        } else {
          console.error("Error", error.message);
          alertar("Erro ao processar venda!");
        }
      })
      .finally(() => {
        processarPedido(false);
      });
  }

  return (
    <>
      <form onSubmit={processarVendaBalcao}>
        <div className="row mb-2">
          <div className="col-sm-12 col-md-12">
            <div className="form-floating">
              <input
                type="text"
                name="pes_nome"
                id="pes_nome"
                className="form-control shadow"
                placeholder="Nome cliente"
                value={nomeCliente ?? ""}
                required
                onChange={(event) => {
                  informarNome(event.target.value);
                }}
                onPaste={(event) => {
                  informarNome(event.clipboardData.getData("text"));
                }}
              />
              <label htmlFor="pes_nome">Nome cliente</label>
            </div>
          </div>
        </div>

        <hr />
        <div className="row mb-2">
          <div className="col-sm-12 col-md-12 mb-2">
            <h3 className="text-center" id="totalPedido">
              Total: R${" "}
              {totalCompra === 0
                ? valorCompra.toFixed(2)
                : totalCompra.toFixed(2)}
            </h3>
          </div>
        </div>
        <div className="row">
          <div className="modal-footer">
            {!processandoPedido ? (
              <button
                type="button"
                className="btn btn-danger"
                data-bs-dismiss="modal"
                disabled={processandoPedido}
                onClick={limparFormulario}
              >
                Voltar
              </button>
            ) : (
              <></>
            )}
            {processandoPedido ? (
              <Spiner />
            ) : (
              <button
                type="submit"
                className="btn btn-success"
                disabled={processandoPedido}
              >
                Finalizar
              </button>
            )}
          </div>
        </div>
      </form>
    </>
  );
}
