import React from 'react';

const Filtros = ({ filtros, setFiltros, onFiltrar }) => {
  const tipos = [
    { valor: '', label: 'Todos' },
    { valor: 'casa', label: 'Casas' },
    { valor: 'departamento', label: 'Departamentos' },
    { valor: 'terreno', label: 'Terrenos' }
  ];

  const handleCambio = (e) => {
    const { name, value } = e.target;
    setFiltros(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onFiltrar();
  };

  const limpiarFiltros = () => {
    setFiltros({ tipo: '', comuna: '', sector: '' });
    onFiltrar({});
  };

  return (
    <div className="card mb-4">
      <div className="card-body">
        <h5 className="card-title mb-3">
          <i className="bi bi-funnel me-2"></i>
          Filtros de Búsqueda
        </h5>
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Tipo de Propiedad</label>
              <div className="d-flex flex-wrap gap-2">
                {tipos.map(tipo => (
                  <button
                    key={tipo.valor}
                    type="button"
                    className={`btn btn-sm ${filtros.tipo === tipo.valor ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setFiltros(prev => ({ ...prev, tipo: tipo.valor }))}
                  >
                    {tipo.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="col-md-3">
              <label className="form-label">Comuna</label>
              <input
                type="text"
                className="form-control"
                name="comuna"
                value={filtros.comuna}
                onChange={handleCambio}
                placeholder="Ej: Santiago"
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Sector</label>
              <input
                type="text"
                className="form-control"
                name="sector"
                value={filtros.sector}
                onChange={handleCambio}
                placeholder="Ej: Centro"
              />
            </div>
            <div className="col-md-2 d-flex align-items-end gap-2">
              <button type="submit" className="btn btn-primary flex-grow-1">
                <i className="bi bi-search me-1"></i>
                Buscar
              </button>
              <button type="button" className="btn btn-secondary" onClick={limpiarFiltros}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Filtros;
