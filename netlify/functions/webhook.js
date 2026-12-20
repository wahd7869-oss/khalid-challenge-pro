const store = globalThis.__ordersStore || (globalThis.__ordersStore = new Map());

exports.handler = async (event) => {
  const id = event.queryStringParameters?.id || '';
  const order = store.get(id);
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status: order ? order.status : 'pending' })
  };
};
