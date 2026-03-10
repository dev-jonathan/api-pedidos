const orderService = require('../orderService');
const orderRepository = require('../../repositories/orderRepository');

jest.mock('../../repositories/orderRepository');

describe('Order Service Business Rules', () => {
  const validDto = {
    numeroPedido: 'valid-1',
    valorTotal: 300,
    dataCriacao: '2023-01-01T10:00:00Z',
    items: [
      { idItem: 1, quantidadeItem: 2, valorItem: 100 },
      { idItem: 2, quantidadeItem: 1, valorItem: 100 }
    ]
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('fails if items have duplicate idItem', async () => {
    const invalidDto = {
      ...validDto,
      items: [
        { idItem: 10, quantidadeItem: 1, valorItem: 50 },
        { idItem: 10, quantidadeItem: 2, valorItem: 50 }
      ],
      valorTotal: 150
    };

    const result = await orderService.createOrder(invalidDto);
    expect(result.isFailure).toBe(true);
    expect(result.error).toContain('itens duplicados');
    expect(orderRepository.create).not.toHaveBeenCalled();
  });

  it('fails if valorTotal does not match items sum', async () => {
    const invalidDto = {
      ...validDto,
      valorTotal: 1000 // Wrong total
    };

    const result = await orderService.createOrder(invalidDto);
    expect(result.isFailure).toBe(true);
    expect(result.error).toContain('não coincide com a soma');
    expect(orderRepository.create).not.toHaveBeenCalled();
  });

  it('success if data is consistent', async () => {
    orderRepository.db = { transaction: jest.fn(callback => callback('mockTrx')) };
    orderRepository.create.mockResolvedValue({});
    orderRepository.createItems.mockResolvedValue({});
    orderRepository.findByIdWithTrx.mockResolvedValue({
      orderId: 'valid-1',
      value: 300,
      creationDate: new Date('2023-01-01T10:00:00Z'),
      items: [
        { productId: 1, quantity: 2, price: 100 },
        { productId: 2, quantity: 1, price: 100 }
      ]
    });

    const result = await orderService.createOrder(validDto);
    expect(result.isSuccess).toBe(true);
    expect(orderRepository.create).toHaveBeenCalled();
  });
});
