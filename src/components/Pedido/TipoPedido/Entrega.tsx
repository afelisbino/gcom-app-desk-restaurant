import { FormEvent, useState } from "react";
import libAxios from "../../../libraries/LibAxios";
import tokenSystem from "../../../libraries/TokenApp";
import { Placeholders } from "../../Loading/Placehoders";
import { Spiner } from "../../Loading/Spiner";
import { TrocoPedido } from "../TrocoPedido";

interface ClienteProps {
  pes_id: number | null;
  pes_nome: string | null;
  end_logradouro: string | null;
  end_bairro: string | null;
  end_numero: string | null;
  end_complemento: string | null;
  end_taxa_pagamento: number;
  tel_numero: string | null;
}

interface CarrinhoProp {
  spr_qtd: number;
  pro_id: number;
  pro_nome: string;
  spr_sub_total: number;
}

interface PedidoDeliveryProp {
  valorCompra: number;
  carrinhoCompra: CarrinhoProp[];
  alertar: (msg: string | null) => void;
}

export function Entrega({
  valorCompra,
  carrinhoCompra,
  alertar,
}: PedidoDeliveryProp) {
  const [carregandoCLiente, buscandoCliente] = useState(false);

  const [telefone, informarTelefone] = useState<string>("");

  const [codigoPessoa, informarCodigoPessoa] = useState<number | null>(null);
  const [nomeCliente, informarNome] = useState<string | null>(null);
  const [telefoneCliente, informarTelefoneCliente] = useState<string | null>(
    null
  );
  const [enderecoCliente, informarEndereco] = useState<string | null>(null);
  const [bairroCliente, informarBairro] = useState<string | null>(null);
  const [numeroEndereco, informarNumeroEnd] = useState<string | null>(null);
  const [complementoEndereco, informarComplementoEnd] = useState<string | null>(
    null
  );
  const [taxaEntregaEndereco, informarTaxaEndereco] = useState<number>(0);
  const [tipoPagamento, informarTipoPagamento] = useState<string>("");

  const [totalCompra, informarTotalCompra] = useState<number>(0);
  const [totalTroco, informarTroco] = useState<number>(0);

  const [processandoPedido, processarPedido] = useState(false);
  const [clienteEncontrado, informarClienteEncontrado] = useState(false);

  function calcularTaxaEnd(valorTaxa: string) {
    if (valorTaxa.length > 0) {
      let valorDinheiro: number = parseFloat(valorTaxa.replace(",", "."));

      if (valorDinheiro > 0) {
        let totalPedidoEntrega = valorCompra + valorDinheiro;
        informarTotalCompra(totalPedidoEntrega);
      } else {
        informarTotalCompra(valorCompra);
      }

      informarTaxaEndereco(valorDinheiro);
    } else {
      informarTaxaEndereco(0);
      informarTotalCompra(valorCompra);
    }
  }

  function calcularTrocoVenda(valorPago: string) {
    let valorDinheiro: number = parseFloat(valorPago.replace(",", "."));

    if (valorDinheiro > valorCompra + taxaEntregaEndereco) {
      let valorTroco = valorDinheiro - (valorCompra + taxaEntregaEndereco);

      informarTroco(valorTroco);
    } else {
      informarTroco(0);
    }
  }

  function limparFormulario() {
    informarCodigoPessoa(null);
    informarNome(null);
    informarEndereco(null);
    informarTelefone("");
    informarTelefoneCliente(null);
    informarBairro(null), informarNumeroEnd(null);
    informarComplementoEnd(null);
    informarTaxaEndereco(0);

    Array.from(document.querySelectorAll("input")).forEach(
      (input) => (input.value = "")
    );

    informarTotalCompra(0);
  }

  async function getCliente(event: FormEvent) {
    event.preventDefault();

    buscandoCliente(true);

    await libAxios
      .get<ClienteProps>("cliente/buscar", {
        params: {
          Token: tokenSystem,
          tel_numero: telefone,
        },
      })
      .then(({ data }) => {
        if (data) {
          informarCodigoPessoa(data.pes_id);
          informarNome(data.pes_nome);
          informarTelefoneCliente(data.tel_numero);
          informarEndereco(data.end_logradouro);
          informarBairro(data.end_bairro);
          informarNumeroEnd(data.end_numero);
          informarComplementoEnd(data.end_complemento);
          informarTaxaEndereco(data.end_taxa_pagamento);
          calcularTaxaEnd(data.end_taxa_pagamento.toString());

          informarClienteEncontrado(true);
        } else {
          informarClienteEncontrado(false);
        }
      })
      .finally(() => buscandoCliente(false));
  }

  async function processarVendaDelivery(event: FormEvent) {
    event.preventDefault();
    processarPedido(true);

    if (!tipoPagamento) {
      alertar("Tipo do pagamento não informado!");
      processarPedido(false);
    } else {
      const dadosVenda = {
        totalVenda: valorCompra + (taxaEntregaEndereco ?? 0),
        itens: carrinhoCompra,
        trocoCompra: totalTroco,
        tipoPagamento: tipoPagamento,
      };

      const dadosCliente = {
        pes_id: codigoPessoa,
        pes_nome: nomeCliente,
        tel_numero: telefoneCliente,
        end_logradouro: enderecoCliente,
        end_bairro: bairroCliente,
        end_numero: numeroEndereco,
        end_complemento: complementoEndereco,
        end_taxa_pagamento: taxaEntregaEndereco,
      };

      await libAxios
        .post("pedido/gerar/entrega", {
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
  }

  return (
    <>
      <form onSubmit={getCliente}>
        <div className="row">
          <div className="col-sm-12 col-md">
            <div className="form-floating mb-3">
              <input
                type="text"
                className="form-control shadow"
                id="pesquisarCliente"
                placeholder="Informar Telefone"
                required
                onChange={(event) => {
                  informarTelefone(event.target.value);
                }}
              />
              <label htmlFor="pesquisarCliente">Informar telefone</label>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-2 col-md-2">
            <div className="d-grid gap-2">
              <button
                type="submit"
                className="btn btn-block btn-secondary btn-lg shadow"
                disabled={carregandoCLiente}
              >
                Pesquisar
              </button>
            </div>
          </div>
          <div className="col-sm-4 col-md-4">
            <div className="d-grid gap-2">
              <button
                type="button"
                className="btn btn-block btn-warning btn-lg shadow"
                onClick={limparFormulario}
              >
                Limpar campos
              </button>
            </div>
          </div>
        </div>
      </form>
      <hr />
      {carregandoCLiente ? (
        <>
          <Placeholders />
          <Placeholders />
          <Placeholders />
          <Placeholders />
        </>
      ) : (
        <>
          <form onSubmit={processarVendaDelivery}>
            <div className="row mb-2">
              <div className="col-sm-12 col-md-6">
                <div className="form-floating">
                  <input
                    type="text"
                    name="pes_nome"
                    id="pes_nome"
                    className="form-control shadow"
                    placeholder="Nome cliente"
                    value={nomeCliente ?? ""}
                    required
                    disabled={clienteEncontrado}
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
              <div className="col-sm-12 col-md-6">
                <div className="form-floating">
                  <input
                    type="text"
                    name="tel_numero"
                    id="tel_numero"
                    className="form-control shadow"
                    placeholder="Telefone"
                    required
                    disabled={clienteEncontrado}
                    onChange={(event) => {
                      informarTelefoneCliente(event.target.value);
                    }}
                    onPaste={(event) => {
                      informarTelefoneCliente(
                        event.clipboardData.getData("text")
                      );
                    }}
                  />
                  <label htmlFor="tel_numero">Telefone</label>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-sm-12 col-md-4">
                <div className="form-floating">
                  <input
                    type="text"
                    name="end_logradouro"
                    id="end_logradouro"
                    className="form-control shadow"
                    placeholder="Endereço"
                    value={enderecoCliente ?? ""}
                    required
                    disabled={clienteEncontrado}
                    onChange={(event) => {
                      informarEndereco(event.target.value);
                    }}
                    onPaste={(event) => {
                      informarEndereco(event.clipboardData.getData("text"));
                    }}
                  />
                  <label htmlFor="end_logradouro">Endereço</label>
                </div>
              </div>
              <div className="col-sm-6 col-md-2">
                <div className="form-floating">
                  <input
                    type="text"
                    name="end_numero"
                    id="end_numero"
                    className="form-control shadow"
                    placeholder="Número"
                    value={numeroEndereco ?? ""}
                    required
                    disabled={clienteEncontrado}
                    onPaste={(event) => {
                      informarNumeroEnd(event.clipboardData.getData("text"));
                    }}
                    onChange={(event) => {
                      informarNumeroEnd(event.target.value);
                    }}
                  />
                  <label htmlFor="end_numero">Número</label>
                </div>
              </div>
              <div className="col-sm-6 col-md-4">
                <div className="form-floating">
                  <input
                    type="text"
                    name="end_bairro"
                    id="end_bairro"
                    className="form-control shadow"
                    placeholder="Bairro"
                    value={bairroCliente ?? ""}
                    required
                    disabled={clienteEncontrado}
                    onPaste={(event) => {
                      informarBairro(event.clipboardData.getData("text"));
                    }}
                    onChange={(event) => {
                      informarBairro(event.target.value);
                    }}
                  />
                  <label htmlFor="end_bairro">Bairro</label>
                </div>
              </div>
              <div className="col-sm-6 col-md-2">
                <div className="form-floating">
                  <input
                    type="text"
                    name="end_taxa"
                    id="end_taxa"
                    className="form-control shadow"
                    placeholder="Taxa entrega"
                    required
                    disabled={clienteEncontrado}
                    onChange={(event) => {
                      calcularTaxaEnd(event.target.value);
                    }}
                  />
                  <label htmlFor="end_taxa">Taxa Entrega</label>
                </div>
              </div>

              <div className="col-sm-12 col-md-12">
                <div className="form-floating mt-2">
                  <input
                    type="text"
                    name="end_complemento"
                    id="end_complemento"
                    className="form-control shadow"
                    placeholder="Complemento"
                    value={complementoEndereco ?? ""}
                    disabled={clienteEncontrado}
                    onChange={(event) => {
                      informarComplementoEnd(event.target.value);
                    }}
                    onPaste={(event) => {
                      informarComplementoEnd(
                        event.clipboardData.getData("text")
                      );
                    }}
                  />
                  <label htmlFor="end_complemento">Complemento</label>
                </div>
              </div>
            </div>
            <div className="row mt-2">
              <div className="col-sm-12 col-md-12">
                <div className="form-floating">
                  <select
                    className="form-select"
                    id="tipoPagamento"
                    required
                    defaultValue={""}
                    aria-label="Floating label select example"
                    onChange={(event) => {
                      informarTipoPagamento(event.target.value);
                    }}
                  >
                    <option value={""} disabled selected>
                      Selecione
                    </option>
                    <option value={"cartao"}>Cartão</option>
                    <option value={"dinheiro"}>Dinheiro</option>
                  </select>
                  <label htmlFor="tipoPagamento">Tipo Pagamento</label>
                </div>
              </div>
            </div>
            <hr />
            <div className="row">
              <div className="col-sm-12 col-md-6">
                <h3 className="text-center" id="totalPedido">
                  Total: R${" "}
                  {totalCompra === 0
                    ? valorCompra.toFixed(2)
                    : totalCompra.toFixed(2)}
                </h3>
              </div>
              {taxaEntregaEndereco ? (
                <div className="col-12 col-md-6">
                  <h4 className="text-center" id="taxaEntrega">
                    Taxa Entrega: R$ {taxaEntregaEndereco.toFixed(2) ?? "0,00"}
                  </h4>
                </div>
              ) : (
                <div className="col-12 col-md-6">
                  <h4 className="text-center" id="taxaEntrega">
                    Taxa Entrega: R$ 0,00
                  </h4>
                </div>
              )}
            </div>
            <hr />
            <div className="row mb-3">
              <div className="col-sm-12 col-md-6">
                <div className="form-floating">
                  <input
                    type="text"
                    name="valorPago"
                    id="valorPago"
                    className="form-control shadow"
                    placeholder="Valor pago"
                    onChange={(event) => {
                      calcularTrocoVenda(event.target.value);
                    }}
                  />
                  <label htmlFor="valorPago">Valor Pago</label>
                </div>
              </div>
              <div className="col-sm-12 col-md-6">
                <h2 className="text-center text-danger">
                  {"Troco: "}
                  <span id="valorTroco" className="h2">
                    {"R$ " + totalTroco.toFixed(2)}
                  </span>
                </h2>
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
      )}
    </>
  );
}
