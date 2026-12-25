// Shape of the account fields needed for signup and delivery-address assertions.
export interface AccountData {
  name: string;
  email: string;
  password: string;
  title: 'Mr' | 'Mrs';
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  firstName: string;
  lastName: string;
  company: string;
  address: string;
  country: string;
  state: string;
  city: string;
  zipCode: string;
  mobileNumber: string;
}

// A catalog product is identified by its site ID and displayed name.
export interface Product {
  id: number;
  name: string;
}

// Each category scenario purchases exactly two products from one category page.
export interface CategoryOrder {
  name: string;
  categoryId: number;
  products: [Product, Product];
}

// Generate a fresh email each run to avoid the site's duplicate-email check.
const runId = `${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;

// Test-only identity and address details used to register the account.
export const account: AccountData = {
  name: 'Playwright Shopper',
  email: `playwright-shopper-${runId}@example.com`,
  password: 'TestPassword!234',
  title: 'Mr',
  birthDay: '15',
  birthMonth: '5',
  birthYear: '1995',
  firstName: 'Playwright',
  lastName: 'Shopper',
  company: 'Automation Tests',
  address: '123 Test Street',
  country: 'India',
  state: 'Karnataka',
  city: 'Bengaluru',
  zipCode: '560001',
  mobileNumber: '9876543210',
};

// A separate account is used by API CRUD tests so they do not modify the UI test user.
export const apiAccount: AccountData = {
  ...account,
  name: 'API Test Shopper',
  email: `api-shopper-${runId}@example.com`,
};

// Product and category IDs correspond to the practice site's catalog.
export const categoryOrders: CategoryOrder[] = [
  {
    name: 'Men',
    categoryId: 3,
    products: [
      { id: 2, name: 'Men Tshirt' },
      { id: 28, name: 'Pure Cotton V-Neck T-Shirt' },
    ],
  },
  {
    name: 'Women',
    categoryId: 1,
    products: [
      { id: 3, name: 'Sleeveless Dress' },
      { id: 4, name: 'Stylish Dress' },
    ],
  },
  {
    name: 'Kids',
    categoryId: 5,
    products: [
      { id: 11, name: 'Sleeves Printed Top - White' },
      { id: 13, name: 'Frozen Tops For Kids' },
    ],
  },
];

// Three men's jeans for the API-only order scenario.
export const pantsProducts: [Product, Product, Product] = [
  { id: 33, name: 'Soft Stretch Jeans' },
  { id: 35, name: 'Regular Fit Straight Jeans' },
  { id: 37, name: 'Grunt Blue Slim Fit Jeans' },
];

// Men's T-shirts priced below Rs. 1000 in the practice catalog.
export const mensTshirtsUnder1000: [Product, Product] = [
  { id: 2, name: 'Men Tshirt' },
  { id: 31, name: 'Pure Cotton Neon Green Tshirt' },
];

// Dummy card values accepted by this practice checkout, not real payment credentials.
export const paymentData = {
  nameOnCard: 'Playwright Shopper',
  cardNumber: '1234567890123456',
  cvc: '123',
  expiryMonth: '12',
  expiryYear: '2030',
};
