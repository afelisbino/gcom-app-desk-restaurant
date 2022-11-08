interface ClienteProps {
  pes_id: string | undefined;
  pes_nome: string | undefined;
  end_logradouro: string | undefined;
  end_bairro: string | undefined;
  end_numero: string | undefined;
  end_complemento: string | undefined;
  tel_numero: string | undefined;
}

export function DadosCliente({
  pes_id,
  pes_nome,
  end_logradouro,
  end_bairro,
  end_numero,
  end_complemento,
  tel_numero,
}: ClienteProps) {
  return (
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
              disabled
              value={pes_nome}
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
              disabled
              value={tel_numero}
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
              placeholder="Logradouro"
              disabled
              value={end_logradouro}
            />
            <label htmlFor="end_logradouro">Logradouro</label>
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
              disabled
              value={end_bairro}
            />
            <label htmlFor="end_bairro">Bairro</label>
          </div>
        </div>
        <div className="col-sm-6 col-md-4">
          <div className="form-floating">
            <input
              type="text"
              name="end_numero"
              id="end_numero"
              className="form-control shadow"
              placeholder="Número"
              disabled
              value={end_numero}
            />
            <label htmlFor="end_numero">Número</label>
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
              disabled
              value={end_complemento}
            />
            <label htmlFor="end_complemento">Complemento</label>
          </div>
        </div>
      </div>
    </>
  );
}
