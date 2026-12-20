const store = globalThis.__ordersStore || (globalThis.__ordersStore = new Map());

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 200, body: 'ok' };

  const BOT_TOKEN = process.env.BOT_TOKEN || '9293834726:AAG7Dideb-peFmKEKKSXr-IY-nATvFMkWuk';

  try {
    const update = JSON.parse(event.body || '{}');
    const cb = update.callback_query;
    if (!cb || !cb.data) return { statusCode: 200, body: 'ok' };

    const [action, id] = cb.data.split(':');
    const status = action === 'approve' ? 'approved' : 'rejected';
    store.set(id, { ...(store.get(id) || { id }), status });

    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/answerCallbackQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        callback_query_id: cb.id,
        text: status === 'approved' ? 'تمت الموافقة' : 'تم الرفض'
      })
    });

    if (cb.message) {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/editMessageText`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: cb.message.chat.id,
          message_id: cb.message.message_id,
          text: `${cb.message.text}\n\n📌 القرار: ${status === 'approved' ? '✅ موافق' : '❌ غير موافق'}`
        })
      });
    }

    return { statusCode: 200, body: 'ok' };
  } catch (e) {
    return { statusCode: 500, body: e.message };
  }
};
