import { FormEvent, useState } from "react";
import libAxios from "../../libraries/LibAxios";
import tokenSystem from "../../libraries/TokenApp";
import { DadosCliente } from "../DadosCliente";
import { Placeholders } from "../Loading/Placehoders";
import { Spiner } from "../Loading/Spiner";

interface ClienteProps {
  pes_id: string | undefined;
  pes_nome: string;
  end_logradouro: string;
  end_bairro: string;
  end_numero: string;
  end_complemento: string;
  end_taxa_pagamento: number;
  tel_numero: string;
}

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

export function FinalizarPedido({
  valorCompra,
  carrinhoCompra,
}: FinalizarPedidoProp) {
  const [cliente, selecionarCliente] = useState<ClienteProps>({
    pes_id: "",
    pes_nome: "",
    end_logradouro: "",
    end_bairro: "",
    end_numero: "",
    end_complemento: "",
    end_taxa_pagamento: 0,
    tel_numero: "",
  });
  const [carregandoCLiente, buscandoCliente] = useState(false);

  const [telefone, informarTelefone] = useState<string>("");

  const [nomeCliente, informarNome] = useState<string>();
  const [telefoneCliente, informarTelefoneCliente] = useState<string>();
  const [enderecoCliente, informarEndereco] = useState<string>();
  const [bairroCliente, informarBairro] = useState<string>();
  const [numeroEndereco, informarNumeroEnd] = useState<string>();
  const [complementoEndereco, informarComplementoEnd] = useState<string>();
  const [taxaEntregaEndereco, informarTaxaEndereco] = useState<number>();

  const [processandoPedido, processarPedido] = useState(false);
  const [totalCompra, informarTotalCompra] = useState<number>(0);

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
        selecionarCliente(data);

        calcularTaxaEnd(data.end_taxa_pagamento.toString());
      })
      .finally(() => buscandoCliente(false));
  }

  function calcularTrocoVenda(valorPago: string) {
    let valorDinheiro: number = parseFloat(valorPago.replace(",", "."));

    let labelTroco = document.getElementById("valorTroco");

    if (totalCompra === 0) {
      informarTotalCompra(valorCompra);
    }

    if (valorDinheiro > totalCompra) {
      if (labelTroco != undefined) {
        let valorTroco = valorDinheiro - totalCompra;
        labelTroco.innerHTML = "R$ " + valorTroco.toFixed(2);
      }
    } else {
      if (labelTroco != undefined) {
        labelTroco.innerHTML = "R$ 0,00";
      }
    }
  }

  async function enviarInformacoesVenda() {
    processarPedido(true);

    const dadosVenda = {
      totalVenda: totalCompra === 0 ? valorCompra : totalCompra,
      itens: carrinhoCompra,
    };

    const dadosCliente = cliente
      ? cliente
      : {
          pes_nome: nomeCliente,
          tel_numero: telefoneCliente,
          end_logradouro: enderecoCliente,
          end_bairro: bairroCliente,
          end_numero: numeroEndereco,
          end_complemento: complementoEndereco,
          end_taxa_pagamento: taxaEntregaEndereco,
        };

    await libAxios
      .post("pedido/gerar", {
        dadosVenda,
        dadosCliente,
        Token: tokenSystem,
      })
      .then((data) => {
        if (data.status) {
          informarNome("");
          informarEndereco("");
          informarTelefone("");
          informarTelefoneCliente("");
          informarBairro(""), informarNumeroEnd("");
          informarComplementoEnd("");
          informarTaxaEndereco(0);

          selecionarCliente({
            pes_id: "",
            pes_nome: "",
            end_logradouro: "",
            end_bairro: "",
            end_numero: "",
            end_complemento: "",
            end_taxa_pagamento: 0,
            tel_numero: "",
          });

          //window.location.reload();
        }
      })
      .finally(() => {
        processarPedido(false);
      });
  }

  function calcularTaxaEnd(valorTaxa: string) {
    console.log(valorTaxa);
    let valorDinheiro: number = parseFloat(valorTaxa.replace(",", "."));

    if (taxaEntregaEndereco == 0) {
      informarTaxaEndereco(valorDinheiro);
    }

    if (valorDinheiro > 0) {
      let totalPedidoEntrega = valorCompra + valorDinheiro;
      informarTotalCompra(totalPedidoEntrega);
    } else {
      informarTotalCompra(valorCompra);
    }
  }

  function limparFormulario() {
    selecionarCliente({
      pes_id: "",
      pes_nome: "",
      end_logradouro: "",
      end_bairro: "",
      end_numero: "",
      end_complemento: "",
      end_taxa_pagamento: 0,
      tel_numero: "",
    });

    informarNome("");
    informarEndereco("");
    informarTelefone("");
    informarTelefoneCliente("");
    informarBairro(""), informarNumeroEnd("");
    informarComplementoEnd("");
    informarTaxaEndereco(0);

    Array.from(document.querySelectorAll("input")).forEach(
      (input) => (input.value = "")
    );

    informarTotalCompra(0);
  }

  return (
    <div id="modalFinalizarPedido" className="modal">
      <div className="modal-dialog modal-xl">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Finalizar Pedido</h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
              onClick={limparFormulario}
              disabled={processandoPedido}
            ></button>
          </div>
          <div className="modal-body">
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
              </>
            ) : cliente ? (
              <DadosCliente
                pes_id={cliente?.pes_id}
                pes_nome={cliente?.pes_nome}
                end_logradouro={cliente?.end_logradouro}
                end_bairro={cliente?.end_bairro}
                end_numero={cliente?.end_numero}
                end_complemento={cliente?.end_complemento}
                tel_numero={cliente?.tel_numero}
              />
            ) : (
              <>
                <div className="row mb-2">
                  <div className="col-sm-12 col-md-6">
                    <div className="form-floating">
                      <input
                        type="text"
                        name="pes_nome"
                        id="pes_nome"
                        className="form-control shadow"
                        placeholder="Nome cliente"
                        onChange={(event) => {
                          informarNome(event.target.value);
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
                        onChange={(event) => {
                          informarTelefoneCliente(event.target.value);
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
                        onChange={(event) => {
                          informarEndereco(event.target.value);
                        }}
                      />
                      <label htmlFor="end_logradouro">Endereço</label>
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
                        name="end_numero"
                        id="end_numero"
                        className="form-control shadow"
                        placeholder="Número"
                        onChange={(event) => {
                          informarNumeroEnd(event.target.value);
                        }}
                      />
                      <label htmlFor="end_numero">Número</label>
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
                        onChange={(event) => {
                          informarComplementoEnd(event.target.value);
                        }}
                      />
                      <label htmlFor="end_complemento">Complemento</label>
                    </div>
                  </div>
                </div>
              </>
            )}
            <hr />
            <div className="row">
              <div className="col-sm-12 col-md-6">
                <h4 className="text-center" id="totalPedido">
                  Total: R${" "}
                  {totalCompra === 0
                    ? valorCompra.toFixed(2)
                    : totalCompra.toFixed(2)}
                </h4>
              </div>
              {cliente ? (
                <div className="col-12 col-md-6">
                  <h4 className="text-center" id="taxaEntrega">
                    Taxa Entrega: R${" "}
                    {cliente.end_taxa_pagamento === 0
                      ? "0,00"
                      : cliente.end_taxa_pagamento}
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
            <div className="row">
              <div className="col-sm-12 col-md-6">
                <div className="form-floating mt-2">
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
                    R$ 0,00
                  </span>
                </h2>
              </div>
            </div>
          </div>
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
                type="button"
                className="btn btn-success"
                onClick={enviarInformacoesVenda}
                disabled={processandoPedido}
              >
                Finalizar
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
