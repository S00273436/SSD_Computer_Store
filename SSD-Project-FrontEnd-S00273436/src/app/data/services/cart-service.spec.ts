import { CartService } from './cart-service';
import { Computer } from '../interfaces/computer-interface';

describe('CartService', () => {
  let service: CartService;
  const mockComputer: Computer = {
    _id: '1',
    name: 'Test PC',
    description: '',
    category: '',
    price: 1000,
    stock: 1,
    imageUrl: [],
    rating: 0,
    cpu: '',
    gpu: '',
    ram: '',
    storage: '',
    os: '',
    weight: '',
    dimensions: ''
  };

  beforeEach(() => {
    localStorage.clear();
    service = new CartService();
  });

  it('should add a computer to the cart', () => {
    service.addToCart(mockComputer);
    const items = service.getCartItems();
    expect(items.length).toBe(1);
    expect(items[0]._id).toBe('1');
    expect(items[0].quantity).toBe(1);
  });

  it('should increment quantity if same computer is added again', () => {
    service.addToCart(mockComputer);
    service.addToCart(mockComputer);
    const items = service.getCartItems();
    expect(items.length).toBe(1);
    expect(items[0].quantity).toBe(2);
  });

  it('should remove a computer from the cart', () => {
    service.addToCart(mockComputer);
    service.removeFromCart('1');
    const items = service.getCartItems();
    expect(items.length).toBe(0);
  });

  it('should calculate total price correctly', () => {
    service.addToCart(mockComputer);
    service.addToCart({ ...mockComputer, _id: '2', price: 500 });
    expect(service.getTotalPrice()).toBe(1500);
  });
});