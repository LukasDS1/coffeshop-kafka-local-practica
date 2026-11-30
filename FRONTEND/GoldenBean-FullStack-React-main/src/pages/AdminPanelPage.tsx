import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Form, Button, Table, Modal, Spinner } from 'react-bootstrap';
import { NavBar } from './sharedComponents/NavBar';
import type { coffeeProps } from '../interfaces/coffe.interfaces';
import { createCoffee, deleteCoffee, updateCoffee } from '../actions/admin.actions';
import './AdminPanelPage.css';
import { normalized } from '../helpers';
import { API_URL } from '../config/api';
import { alertConfirm, alertError, alertSuccess, alertWarning } from '../helpers/alerts';

const API = `${API_URL}/api-v1/coffee`;

export const AdminPanel: React.FC = () => {
  const [list, setList] = useState<coffeeProps[]>([]);
  const [nombre, setNombre] = useState('');
  const [imagen, setImagen] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState<number | ''>('');

  // Estados de UI: bloquean botones mientras se procesa una petición
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Modal de edición
  const [editing, setEditing] = useState<coffeeProps | null>(null);
  const [eNombre, setENombre] = useState('');
  const [eImagen, setEImagen] = useState('');
  const [eDescripcion, setEDescripcion] = useState('');
  const [ePrecio, setEPrecio] = useState<number | ''>('');

  const load = async () => {
    const res = await fetch(`${API}`);
    const json = await res.json();
    setList(json.data);
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (adding) return;
    if (!nombre || !precio) { await alertWarning('Nombre y precio obligatorios'); return; }
    const newCoffee: Omit<coffeeProps, 'id'> = {
      nombre,
      nombreNormalizado : normalized(nombre),
      imagen: imagen || '/img/default.jpg',
      descripcion,
      precioCLP: Number(precio),
    };
    setAdding(true);
    try {
      const res = await createCoffee(newCoffee);
      if (!res.ok) { await alertError(res.message); return; }
      await load();
      setNombre(''); setImagen(''); setDescripcion(''); setPrecio('');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    if (!(await alertConfirm('¿Eliminar café?', 'Esta acción no se puede deshacer.'))) return;
    setDeletingId(id);
    try {
      const res = await deleteCoffee(id);
      if (!res.ok) { await alertError(res.message); return; }
      await load();
    } finally {
      setDeletingId(null);
    }
  };

  const openEdit = (c: coffeeProps) => {
    setEditing(c);
    setENombre(c.nombre);
    setEImagen(c.imagen);
    setEDescripcion(c.descripcion);
    setEPrecio(c.precioCLP);
  };

  const closeEdit = () => { if (!saving) setEditing(null); };

  const handleUpdate = async () => {
    if (!editing || saving) return;
    if (!eNombre || !ePrecio) { await alertWarning('Nombre y precio obligatorios'); return; }
    const updated: Omit<coffeeProps, 'id'> = {
      nombre: eNombre,
      nombreNormalizado: normalized(eNombre),
      imagen: eImagen || '/img/default.jpg',
      descripcion: eDescripcion,
      precioCLP: Number(ePrecio),
    };
    setSaving(true);
    try {
      const res = await updateCoffee(editing.id, updated);
      if (!res.ok) { await alertError(res.message); return; }
      await load();
      setEditing(null);
      await alertSuccess('Café actualizado');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <NavBar
        onQuery={() => {}}
        cart={[]}
        increaseQty={() => {}}
        decreaseQty={() => {}}
        clearCart={() => {}}
        showCart={false}
      />

      <main className="admin-page">
        <Container className="admin-shell">
          <header className="admin-header">
            <div>
              <h1 className="admin-title">Panel de Administración</h1>
              <p className="admin-subtitle">Gestiona los cafés que se muestran en el catálogo.</p>
            </div>
            <span className="admin-count">
              <i className="fa-solid fa-mug-hot"></i> {list.length} {list.length === 1 ? 'café' : 'cafés'}
            </span>
          </header>

          <section className="admin-card">
            <h2 className="admin-card-title">
              <i className="fa-solid fa-plus"></i> Agregar nuevo café
            </h2>
            <Form className="admin-form">
              <Row className="g-3 align-items-end">
                <Col lg={3} md={6}>
                  <Form.Label>Nombre</Form.Label>
                  <Form.Control
                    placeholder="Ej: Espresso doble"
                    value={nombre}
                    onChange={e => setNombre(e.target.value)}
                  />
                </Col>
                <Col lg={3} md={6}>
                  <Form.Label>Imagen (url)</Form.Label>
                  <Form.Control
                    placeholder="https://..."
                    value={imagen}
                    onChange={e => setImagen(e.target.value)}
                  />
                </Col>
                <Col lg={2} md={4}>
                  <Form.Label>Precio (CLP)</Form.Label>
                  <Form.Control
                    placeholder="0"
                    type="number"
                    value={precio}
                    onChange={e => setPrecio(e.target.value === '' ? '' : Number(e.target.value))}
                  />
                </Col>
                <Col lg={4} md={8}>
                  <Form.Label>Descripción</Form.Label>
                  <Form.Control
                    placeholder="Breve descripción del café"
                    value={descripcion}
                    onChange={e => setDescripcion(e.target.value)}
                  />
                </Col>
                <Col xs={12}>
                  <Button variant="success" onClick={handleAdd} disabled={adding} className="admin-add-btn">
                    {adding ? (
                      <><Spinner as="span" animation="border" size="sm" className="me-2" />Agregando...</>
                    ) : (
                      <><i className="fa-solid fa-plus me-2"></i>Agregar café</>
                    )}
                  </Button>
                </Col>
              </Row>
            </Form>
          </section>

          <section className="admin-card">
            <h2 className="admin-card-title">
              <i className="fa-solid fa-list"></i> Lista de cafés
            </h2>
            <div className="admin-table-wrap">
              <Table hover responsive variant="dark" className="admin-table">
                <thead>
                  <tr>
                    <th>Imagen</th>
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th>Precio (CLP)</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <img src={c.imagen} alt={c.nombre} className="coffee-img" />
                      </td>
                      <td className="admin-name">{c.nombre}</td>
                      <td className="admin-desc">{c.descripcion}</td>
                      <td className="admin-price">$ {Number(c.precioCLP).toLocaleString('es-CL')}</td>
                      <td className="text-end">
                        <div className="admin-actions">
                          <Button
                            variant="warning"
                            size="sm"
                            onClick={() => openEdit(c)}
                            disabled={deletingId !== null}
                          >
                            <i className="fa-solid fa-pen-to-square me-1"></i>Editar
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(c.id)}
                            disabled={deletingId !== null}
                          >
                            {deletingId === c.id ? (
                              <><Spinner as="span" animation="border" size="sm" className="me-1" />Eliminando...</>
                            ) : (
                              <><i className="fa-solid fa-trash-can me-1"></i>Eliminar</>
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {list.length === 0 && (
                    <tr>
                      <td colSpan={5} className="admin-empty">
                        Aún no hay cafés. Agrega el primero con el formulario de arriba.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>
          </section>
        </Container>
      </main>

      <Modal show={editing !== null} onHide={closeEdit} centered backdrop="static" className="admin-modal">
        <Modal.Header closeButton={!saving}>
          <Modal.Title>Editar café</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form className="admin-form">
            <Form.Label>Nombre</Form.Label>
            <Form.Control className="mb-3" value={eNombre} onChange={e => setENombre(e.target.value)} disabled={saving} />
            <Form.Label>Imagen (url)</Form.Label>
            <Form.Control className="mb-3" value={eImagen} onChange={e => setEImagen(e.target.value)} disabled={saving} />
            <Form.Label>Precio (CLP)</Form.Label>
            <Form.Control
              className="mb-3"
              type="number"
              value={ePrecio}
              onChange={e => setEPrecio(e.target.value === '' ? '' : Number(e.target.value))}
              disabled={saving}
            />
            <Form.Label>Descripción</Form.Label>
            <Form.Control as="textarea" rows={3} value={eDescripcion} onChange={e => setEDescripcion(e.target.value)} disabled={saving} />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeEdit} disabled={saving}>Cancelar</Button>
          <Button variant="warning" onClick={handleUpdate} disabled={saving}>
            {saving ? (
              <><Spinner as="span" animation="border" size="sm" className="me-2" />Guardando...</>
            ) : (
              <><i className="fa-solid fa-floppy-disk me-2"></i>Guardar cambios</>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};
