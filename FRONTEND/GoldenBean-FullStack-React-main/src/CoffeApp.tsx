import 'bootstrap/dist/css/bootstrap.min.css'
import { useCallback, useEffect , useState } from 'react';

import { NavBar , CardComponent } from './pages/coffesComponents/index.ts';

import { getCoffebyActions , getCoffeeByName } from './actions/index.ts';
         
import type { coffeeProps } from './interfaces/coffe.interfaces.ts';

import { useCart } from './hooks/useCarts.ts';
import fondoImg from './assets/img/fondo.png';

export const CoffeApp = () => {
  
  // Estados
  const [ coffes , setCoffe ] = useState<coffeeProps[]>([]);  
  const [ allCoffes , setAllCoffes ] = useState<coffeeProps[]>([]);

  // Hook personalizados
  const { cart, addToCart, increaseQty, decreaseQty,clearCart } = useCart();

  // useEffect para cargar los cafés
  useEffect(()=> {

    const fetchData = async() => {
      try{
        const data = await getCoffebyActions();

        setCoffe(data);
        setAllCoffes(data);
      }catch(error){
        console.log(`Error en fetchin data: ${ error }`);
      }
    }

    fetchData();
  },[]);


  // Lógica de búsqueda
  const handleSearch = useCallback(async(query:string) => {
    query = query.trim().toLowerCase()

    if(query.length === 0){
      setCoffe(allCoffes);
      return
    }

    try {
    const results = await getCoffeeByName(query);
    console.log(results)
    if (results.length > 0) {
      setCoffe(results);
    } else {
      setCoffe([]);
    }
  } catch(error) {
    console.log(`Error en: ${error}`);
    setCoffe([]);
  }
}, [allCoffes]);
  
  // Render
  return (
    <div 
      className="container-fluid min-vh-100"
      style={{
        backgroundImage: `url(${fondoImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        backgroundRepeat: 'no-repeat'
      }}
    >      
      <div className="row">
        
    <NavBar 
  onQuery={handleSearch}
  cart={cart}
  increaseQty={increaseQty}
  decreaseQty={decreaseQty}
  clearCart={clearCart}
/>
    
        <CardComponent coffe={coffes} addToCart={addToCart} />

      </div>
    </div>
  )
}
