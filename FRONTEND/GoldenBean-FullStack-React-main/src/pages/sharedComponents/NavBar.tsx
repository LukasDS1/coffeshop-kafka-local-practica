import { useEffect, useState, type KeyboardEvent } from 'react';
import { Navbar, Nav, NavDropdown, Container, Form, Button } from 'react-bootstrap';
import { Link } from "react-router-dom";
import type { CartItem } from "../../interfaces/cart.interfaces";
import { CartModal } from "../cartComponent/cartModal";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { alertInfo } from "../../helpers/alerts";



interface Props {
  onQuery: (query: string) => void;
  cart: CartItem[];
  showCart?: boolean;
  increaseQty: (id: number) => void;
  decreaseQty: (id: number) => void;
  clearCart: () => void;
}

export const NavBar = ({ onQuery, cart, showCart = true, increaseQty, decreaseQty, clearCart }: Props) => {
  const [query, setQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    // amplifySignOut() redirige de inmediato a la página de logout de
    // Cognito (sale del SPA por completo), así que el navigate("/") de acá
    // en la práctica no llega a ejecutarse. Al volver, la app ya no tiene
    // sesión, así que el guard de AppRoutes manda de nuevo al Hosted UI.
    await logout();
    navigate("/");
  };



  useEffect(() => {
    const timeOutId = setTimeout(() => {
      onQuery(query);
    }, 2000);

    return () => clearTimeout(timeOutId);
  }, [query, onQuery]);

  const handleSearch = () => onQuery(query);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSearch();
    }
  };

  return (
    <>
      <Navbar expand="lg" bg="black" variant="dark" className="border-bottom border-secondary">
        <Container fluid>
          <Navbar.Brand as={Link} to="/" className="text-white fw-bold">
            <i className="fa-solid fa-mug-saucer me-2"></i>
            Golden Bean
          </Navbar.Brand>

          <Navbar.Toggle aria-controls="navbarSupportedContent" />
          <Navbar.Collapse id="navbarSupportedContent">
            <Nav className="me-auto">
              <Nav.Link as={Link} to="/catalogo" className="text-white">
                Catálogo
              </Nav.Link>

              <Nav.Link as={Link} to="/blogs" className="text-white">
                Blogs
              </Nav.Link>

               {user?.isAdmin && (
                <Nav.Link as={Link} to="/admin" className="text-warning fw-bold">
                  <i className="fa-solid fa-lock me-1"></i> Panel Admin
                </Nav.Link>
              )}

              <NavDropdown
                title={<span className="text-white"><i className="fa-solid fa-list me-1"></i>Más</span>}
                id="basic-nav-dropdown"
                menuVariant="dark"
              >

                {/* La app entera exige sesión (ver AppRoutes/RequireAuth),
                    así que si estamos renderizando esto, siempre hay user. */}
                <NavDropdown.Item className="text-white disabled">
                  Hola, {user?.username}
                </NavDropdown.Item>
                <NavDropdown.Divider className="bg-secondary" />
                <NavDropdown.Item onClick={handleLogout} className="text-white">
                  Cerrar sesión
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/about" className="text-white">
                 Acerca de...
                </NavDropdown.Item>

              </NavDropdown>

            </Nav>

            <Form className="d-flex">
              <Form.Control
                type="search"
                placeholder="Ingresa un valor"
                className="me-2 bg-dark text-white border-secondary"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
              />

              <Button onClick={handleSearch} variant="outline-light" className="border-secondary text-white">
                <i className="fa-solid fa-magnifying-glass me-1"></i>
                Buscar
              </Button>

              {/* BOTÓN CARRITO */}
              <Button
                onClick={() => {
                  if (!showCart) {
                    alertInfo("Carrito no disponible en esta vista");
                    return;
                  }
                  setShowModal(true)
                }
                }

                variant="outline-light"
                className="border-secondary text-white ms-2 position-relative"
              >
                <i className="fa-solid fa-cart-shopping me-1"></i>
                Carrito

                {totalItems > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {totalItems}
                  </span>
                )}
              </Button>
            </Form>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      <CartModal
        show={showModal}
        onClose={() => setShowModal(false)}
        cart={cart}
        increaseQty={increaseQty}
        decreaseQty={decreaseQty}
        clearCart={clearCart}
      />
    </>
  );
};