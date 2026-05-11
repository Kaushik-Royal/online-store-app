import React, { useState, useContext, createContext, useEffect } from 'react';
import axios from 'axios';
import './App.css';

// Create contexts for global state management
const AuthContext = createContext();
const CartContext = createContext();

function App() {
  // useState is a React Hook that lets you add a state variable to your functional components
  //In React, a component's "state" is a piece of data that can change over time and that, 
  // when it changes, should cause the component to re-render.
  //here is 'user' is state variable, setUser is function to update state variable and parameter in useState
  // is value of state variable which is null in this example
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [cart, setCart] = useState([]);
  const [currentView, setCurrentView] = useState('books');
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState(['All']);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // API base URL - would be configured based on environment
  const API_BASE_URL = 'http://localhost:8080/api';

// useEffect is a Hook that allows you to perform tasks that happen outside of the normal component rendering process. 
// Examples of such tasks include fetching data from an API. 
// this useEffect takes two arguments like useEffect()=>{here function that will be invoked}, [dependency array])
// if dependency array is empty, then useEffect will be invoked only once when component is mounted. 
// if dependency array is not empty, then useEffect will be invoked every time one of
// the dependency array values changes. In this example it is 'token' value. 
// Meaning if token changes, then useEffect will be invoked again.
// Set up axios defaults if token exists
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUserProfile();
    }
    fetchBooks();
    fetchCategories();
  }, [token]);

  // Fetching user profile from backend, making rest api call
  // Fetch user profile from backend
  const fetchUserProfile = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/users/profile`);
      // the below setUser function is called to update the user state variable, line no 15, basically below function
      // sets the response.data value to 'user' state variable (line no 15)
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      logout();
    }
  };

  // Fetch books from backend, making rest API call
  // In your main App component, update the fetchBooks function
const fetchBooks = async () => {
  try {
    setLoading(true);
    const response = await axios.get(`${API_BASE_URL}/books`);
    console.log("Fetched books:", response.data); // Debug log
    setBooks(response.data);
    setFilteredBooks(response.data);
    setLoading(false);
  } catch (error) {
    console.error('Error fetching books:', error);
    setLoading(false);
  }
};

  //  fetching caregories, making RestAPI call
  // Fetch categories from backend
  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/categories`);
      console.log("Fetched categpries:", response.data); // Debug log
      setCategories(['All', ...response.data.map(cat => cat.name)]);
      console.log(categories)
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // As discussed above this useEffect code gets invoked when there are any changes to variables(searchTerm, selectedCategory, books)
  // (line no 108)  in the dependency array.
  // Filter books based on search term and category
  useEffect(() => {
    let result = books;
    
    if (searchTerm) {
      result = result.filter(book => 
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedCategory !== 'All') {
      result = result.filter(book => book.categoryName === selectedCategory);
    }
    
    setFilteredBooks(result);
  }, [searchTerm, selectedCategory, books]);

  // Authentication functions that call backend APIs
  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
      const { user, token } = response.data;
      
      setUser(user);
      setToken(token);
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  //making a RestAPI call to send userData for registration
  const register = async (userData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/register`, userData);
      const { user, token } = response.data;
      
      setUser(user);
      setToken(token);
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setCart([]);
    setCurrentView('books');
  };


  // In the below code line no 195 explanation
  // cart.map(...)
  // cart is an array of objects, likely representing items in a shopping cart. 
  // Each object probably has properties like book and quantity.
  // map() is a standard JavaScript array method. It creates a new array by calling
  //  a provided function on every element in the original array. 
  // This is a key point: it doesn't modify the original cart array directly.

  // item => ...
  // This is the function that map() applies to each item in the cart array.

  // item.book.id === book.id
  // This is a conditional check. It's comparing the ID of the book in the current 
  // cart item with the ID of a book that was passed to the function (presumably the book the user wants to add to the cart).

  // This check determines if the current item in the array is the one we want to update.
  // ? { ...item, quantity: item.quantity + 1 }
  // This is the "true" part of the ternary operator. It's what happens if the book IDs match.

  // { ...item, ... }: This uses the spread syntax (...) to create a shallow copy of the current
  //  item object. This is a very important concept in React: you should always create a new object 
  // when updating state, rather than mutating the original one.

  // quantity: item.quantity + 1: After copying all the properties from the original item, this 
  // part overwrites the quantity property with a new value that is one greater than the old one.

  // : item
  // This is the "false" part of the ternary operator. It's what happens if the book IDs do not match.
  // It simply returns the item as is, without any changes.

  // Cart functions
  const addToCart = (book) => {
    const existingItem = cart.find(item => item.book.id === book.id);
    
    if (existingItem) {
      setCart(cart.map(item => 
        item.book.id === book.id 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
      ));
    } else {
      setCart([...cart, { book, quantity: 1 }]);
    }
  };

  // removeFromCart: This is the name of the function.
  // bookId: This is the parameter. It's the ID of the book that
  //cart: This refers to the current state of the shopping cart.
  //.filter(...): This is a built-in JavaScript array method. 
  // It creates a new array with all elements that pass the test implemented by the provided function. 
  //This immutability is a key principle in many modern JavaScript frameworks like React, as it helps 
  // prevent unexpected side effects and makes state management more predictable.
  //setCart(...): This is a state-updating function,
  //It updates the state of the cart to this new array. This will typically trigger a re-render of the 
  //component that displays the cart, showing the user that the item has been removed.
  const removeFromCart = (bookId) => {
    setCart(cart.filter(item => item.book.id !== bookId));
  };


  //
  const updateQuantity = (bookId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(bookId);
      return;
    }
    
    setCart(cart.map(item => 
      item.book.id === bookId 
        ? { ...item, quantity: newQuantity } 
        : item
    ));
  };



  // cart: This is the array of items in the shopping cart. It's the array on which the reduce method is called.
  // .reduce(...): This is a powerful built-in JavaScript array method. Its purpose is to "reduce" an array to a 
  // single value. It iterates through each element of the array and accumulates a single result based on the logic 
  // you provide.

  // The reduce method takes two arguments:
  // A reducer function (the arrow function (total, item) => ...).
  // An initial value for the accumulator (the 0 at the end).
  // The Reducer Function: (total, item) => total + (item.book.price * item.quantity)
  //    This function is executed for each item in the cart array.
  //    total: This is the accumulator. It holds the value that is being "reduced" or accumulated over each iteration. 
  //    In this case, it represents the running total price of the items processed so far.

  // item: This is the current element being processed from the cart array. It represents a single item in the cart.
  // =>: The arrow function syntax.
  // total + (item.book.price * item.quantity): This is the core logic of the reducer. In each iteration, it calculates
  // the price for the current item and adds it to the total.

  // item.book.price: This accesses the price of the book associated with the current cart item.
  // item.quantity: This accesses the quantity of that book in the cart.
  // item.book.price * item.quantity: This calculates the subtotal for the current item (price per book multiplied by the number of books).

  // total + ...: The subtotal is then added to the total accumulator. The result of this addition becomes the new value of total for the next iteration.

  // The Initial Value: 0

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.book.price * item.quantity), 0);
  };

  const getCartItemCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  // Checkout function that calls backend API
  const checkout = async () => {
    try {
      const orderItems = cart.map(item => ({
        bookId: item.book.id,
        quantity: item.quantity,
        price: item.book.price
      }));
      
      const response = await axios.post(`${API_BASE_URL}/orders`, { items: orderItems });
      const newOrder = response.data;
      

        // what below statement "setOrders([...orders, newOrder]);" means-"
        // A new array is created: The square brackets [...] create a brand new array.

        // Existing items are copied: The spread syntax ...orders copies all the elements from the old 
        // orders array into this new array. This is a crucial step because it ensures immutability. 
        // React and other libraries prefer working with immutable data. Instead of modifying the original 
        // array in place, we create a fresh one.

        // The new item is appended: newOrder is added as a new element at the end of the newly created array.

        // The state is updated: The setOrders function is called with this new array as its argument. This tells 
        // React to update the orders state to this new value and re-render the component to reflect the change.

        // Why not use orders.push(newOrder);?
        // React's State Management: React relies on a change in the object's memory address to 
        // detect a state update and trigger a re-render. If you mutate the original array, its 
        // memory address doesn't change, so React might not detect the update, leading to the 
        // component not re-rendering.
      setOrders([...orders, newOrder]);

      setCart([]);
      setCurrentView('order-confirmation');
      
      return { success: true, order: newOrder };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Checkout failed' 
      };
    }
  };


  // This code is the return statement of a top-level React component (likely App.js). It defines the entire structure of the application's
  // user interface and handles the logic for rendering different "pages" or "views" based on the application's state.
  // AuthContext and CartContext are React Context Providers. They make the state and functions related to AuthContext (user authentication) and 
  // CartContext (shopping cart)   available to all nested components. This is a crucial architectural pattern for 
  // avoiding prop drilling and centralizing global state. All components inside these providers can access the user, 
  // cart, login, addToCart, etc., using the useContext hook.
  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      <CartContext.Provider value={{ 
        cart, 
        addToCart, 
        removeFromCart, 
        updateQuantity, 
        getCartTotal, 
        getCartItemCount 
      }}>
        <div className="App">
          <Header 
            currentView={currentView} 
            setCurrentView={setCurrentView} 
            cartItemCount={getCartItemCount()}
          />
          
          {/* Below uses a pattern called conditional rendering to show only one component at a time, creating a single-page application (SPA) feel.
          The code uses the logical AND operator (&&). In JSX, if the condition on the left side is true, the expression on the right side will 
          be rendered. If the condition is false, nothing is rendered.
          The currentView state variable acts as the "page" manager. Depending on its value ('books', 'cart', etc.), a different 
          component is rendered.
          This pattern is a simple way to implement routing without using a dedicated routing library like React Router. */}
          <main className="main-content">
            {currentView === 'books' && (
              <BookList 
                books={filteredBooks}
                loading={loading}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                categories={categories}
                addToCart={addToCart}
              />
            )}
            
            {currentView === 'cart' && (
              <ShoppingCart 
                cart={cart} 
                updateQuantity={updateQuantity} 
                removeFromCart={removeFromCart}
                getCartTotal={getCartTotal}
                checkout={checkout}
                setCurrentView={setCurrentView}
              />
            )}
            
            {currentView === 'order-confirmation' && orders.length > 0 && (
              <OrderConfirmation order={orders[orders.length - 1]} />
            )}
            
            {currentView === 'login' && (
              <LoginForm login={login} setCurrentView={setCurrentView} />
            )}
            
            {currentView === 'register' && (
              <RegisterForm register={register} setCurrentView={setCurrentView} />
            )}
          </main>
        </div>
      </CartContext.Provider>
    </AuthContext.Provider>
  );
}

// Header component
function Header({ currentView, setCurrentView, cartItemCount }) {
  const { user, logout } = useContext(AuthContext);
  
  return (
    <header className="header">
      <div className="header-content">
        <h1 className="logo" onClick={() => setCurrentView('books')}>Online Bookstore</h1>
        
        <nav className="nav">
          <button 
            className={currentView === 'books' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setCurrentView('books')}
          >
            Books
          </button>
          
          {user ? (
            <>
              <button 
                className={currentView === 'cart' ? 'nav-btn active' : 'nav-btn'}
                onClick={() => setCurrentView('cart')}
              >
                Cart ({cartItemCount})
              </button>
              
              <div className="user-menu">
                <span>Hello, {user.name}</span>
                {user.role === 'admin' && (
                  <button className="nav-btn" onClick={() => setCurrentView('admin')}>
                    Admin Dashboard
                  </button>
                )}
                <button className="nav-btn" onClick={logout}>Logout</button>
              </div>
            </>
          ) : (
            <div className="auth-buttons">
              <button 
                className="nav-btn"
                onClick={() => setCurrentView('login')}
              >
                Login
              </button>
              <button 
                className="nav-btn"
                onClick={() => setCurrentView('register')}
              >
                Register
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

// BookList component
function BookList({ books, loading, searchTerm, setSearchTerm, selectedCategory, setSelectedCategory, categories, addToCart }) {
  console.log("books");
  console.log(books);
  console.log(selectedCategory);
  if (loading) {
    return <div className="loading">Loading books...</div>;
  }

  return (
    <div className="book-list-container">
      <div className="filters">
        <input
          type="text"
          placeholder="Search books or authors..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="category-filter"
        >
          {categories.map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>
      
      <div className="book-grid">
        {books.length === 0 ? (
          <div className="no-books">No books found matching your criteria.</div>
        ) : (
          books.map(book => (
            <BookCard key={book.id} book={book} addToCart={addToCart} />
          ))
        )}
      </div>
    </div>
  );
}

// BookCard component
function BookCard({ book, addToCart }) {
  return (
    <div className="book-card">
      <div className="book-image">
        <div className="book-placeholder">{book.title.charAt(0)}</div>
      </div>
      <div className="book-details">
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">by {book.author}</p>
        <p className="book-category">{book.category}</p>
        <div className="book-footer">
          <span className="book-price">${book.price.toFixed(2)}</span>
          <button 
            className="add-to-cart-btn"
            onClick={() => addToCart(book)}
            disabled={book.stock === 0}
          >
            {book.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ShoppingCart component
function ShoppingCart({ cart, updateQuantity, removeFromCart, getCartTotal, checkout, setCurrentView }) {
  const { user } = useContext(AuthContext);
  
  if (cart.length === 0) {
    return (
      <div className="empty-cart">
        <h2>Your cart is empty</h2>
        <button 
          className="continue-shopping-btn"
          onClick={() => setCurrentView('books')}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="shopping-cart">
      <h2>Shopping Cart</h2>
      
      <div className="cart-items">
        {cart.map(item => (
          <CartItem 
            key={item.book.id} 
            item={item} 
            updateQuantity={updateQuantity} 
            removeFromCart={removeFromCart} 
          />
        ))}
      </div>
      
      <div className="cart-total">
        <h3>Total: ${getCartTotal().toFixed(2)}</h3>
      </div>
      
      <div className="cart-actions">
        <button 
          className="continue-shopping-btn"
          onClick={() => setCurrentView('books')}
        >
          Continue Shopping
        </button>
        
        {user ? (
          <button 
            className="checkout-btn"
            onClick={checkout}
          >
            Proceed to Checkout
          </button>
        ) : (
          <button 
            className="checkout-btn"
            onClick={() => setCurrentView('login')}
          >
            Login to Checkout
          </button>
        )}
      </div>
    </div>
  );
}

// CartItem component
function CartItem({ item, updateQuantity, removeFromCart }) {
  return (
    <div className="cart-item">
      <div className="item-details">
        <h4 className="item-title">{item.book.title}</h4>
        <p className="item-author">by {item.book.author}</p>
        <p className="item-price">${item.book.price.toFixed(2)} each</p>
      </div>
      
      <div className="item-controls">
        <div className="quantity-controls">
          <button 
            onClick={() => updateQuantity(item.book.id, item.quantity - 1)}
            className="quantity-btn"
          >
            -
          </button>
          <span className="quantity">{item.quantity}</span>
          <button 
            onClick={() => updateQuantity(item.book.id, item.quantity + 1)}
            className="quantity-btn"
            disabled={item.quantity >= item.book.stock}
          >
            +
          </button>
        </div>
        
        <div className="item-total">
          ${(item.book.price * item.quantity).toFixed(2)}
        </div>
        
        <button 
          onClick={() => removeFromCart(item.book.id)}
          className="remove-btn"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

// LoginForm component
function LoginForm({ login, setCurrentView }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const result = await login(email, password);
    
    if (result.success) {
      setCurrentView('books');
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-form">
      <h2>Login</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        
        <button 
          type="submit" 
          className="auth-btn"
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      
      <p className="auth-switch">
        Don't have an account?{' '}
        <span onClick={() => setCurrentView('register')}>Register here</span>
      </p>
    </div>
  );
}

// RegisterForm component
function RegisterForm({ register, setCurrentView }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setLoading(true);
    setError('');
    
    const result = await register({ name, email, password });
    
    if (result.success) {
      setCurrentView('books');
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-form">
      <h2>Register</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Full Name</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            type="password"
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
        
        <button 
          type="submit" 
          className="auth-btn"
          disabled={loading}
        >
          {loading ? 'Creating account...' : 'Register'}
        </button>
      </form>
      
      <p className="auth-switch">
        Already have an account?{' '}
        <span onClick={() => setCurrentView('login')}>Login here</span>
      </p>
    </div>
  );
}

// OrderConfirmation component
function OrderConfirmation({ order }) {
  return (
    <div className="order-confirmation">
      <h2>Order Confirmation</h2>
      <div className="order-details">
        <p>Thank you for your order!</p>
        <p>Order #: {order.id}</p>
        <p>Order Date: {new Date(order.date).toLocaleDateString()}</p>
        <p>Total: ${order.total.toFixed(2)}</p>
      </div>
      
      <h3>Items Ordered:</h3>
      <div className="order-items">
        {order.items.map(item => (
          <div key={item.book.id} className="order-item">
            <span className="item-name">{item.book.title}</span>
            <span className="item-quantity">Qty: {item.quantity}</span>
            <span className="item-price">${(item.book.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>
      
      <button className="download-invoice-btn">
        Download Invoice
      </button>
    </div>
  );
}

export default App;