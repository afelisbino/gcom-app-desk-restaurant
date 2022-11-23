interface totalPedidoProps {
  valorCompra: number;
  valorTaxa: number;
  retornarTroco: (valorTroco: number) => void;
}

export function TrocoPedido({
  valorCompra,
  valorTaxa,
  retornarTroco,
}: totalPedidoProps) {
  function calcularTrocoVenda(valorPago: string) {
    console.log(valorPago);
    let valorDinheiro: number = parseFloat(valorPago.replace(",", "."));
    let labelTroco = document.getElementById("valorTroco");

    if (valorDinheiro > valorCompra + valorTaxa) {
      let valorTroco = valorDinheiro - (valorCompra + valorTaxa);

      if (labelTroco != undefined) {
        labelTroco.innerHTML = "R$ " + valorTroco.toFixed(2);
      }

      retornarTroco(valorTroco);
    } else {
      if (labelTroco != undefined) {
        labelTroco.innerHTML = "R$ 0,00";
      }
      retornarTroco(0);
    }
  }

  return (
    <>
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
            R$ 0,00
          </span>
        </h2>
      </div>
    </>
  );
}
